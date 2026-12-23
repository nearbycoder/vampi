// The pictures of pages. Each is one texture with smaller copies of itself, so that a large one shown small stays
// smooth. A thread that decoded one copies it in here, and the next frame hands it to the GPU.
#include "photos.h"

#include <math.h>
#include <pthread.h>
#include <stdlib.h>
#include <string.h>

#include "ui/ui_clips.h"

static const uint32_t vert_spv[] =
#include "photo_vert.spv.inc"
    ;
static const uint32_t frag_spv[] =
#include "photo_frag.spv.inc"
    ;

#define LEVELS 12u
#define PER_FRAME 1024u // pictures drawn at once
#define SEEN (VK_SHADER_STAGE_VERTEX_BIT | VK_SHADER_STAGE_FRAGMENT_BIT)

typedef struct {
    float rect[4], uv[4], tint[4], clip[4], radii[4];
} Inst;

typedef struct Photo {
    struct Photo *next;
    uint32_t number, w, h, levels;
    VkImage image;
    VkDeviceMemory memory, staged_memory;
    VkImageView view;
    VkBuffer staged;
    VkDescriptorPool pool;
    VkDescriptorSet set;
    bool ready, sent;  // the GPU has it; the frame that is being recorded gives it to it
    uint32_t let_go;   // frames until the memory it came in may go, or with `gone` all of it
    bool gone;
} Photo;

typedef struct {
    VkBuffer buffer;
    VkDeviceMemory memory;
    Inst *at;
    VkDescriptorSet sets[PER_FRAME];
} Slot;

typedef struct {
    BloodVkTextVk vk;
    VkSampler sampler;
    VkDescriptorSetLayout set_layout;
    VkPipelineLayout layout;
    VkPipeline pipeline;
    Slot slots[BLOOD_VK_TEXT_FRAMES];
    Photo *photos;
    uint32_t busy; // threads that make a picture now
} Pass;

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t rest = PTHREAD_COND_INITIALIZER;
static Pass *pass; // written on the UI thread only, under the lock

static bool memory_for(const BloodVkTextVk *vk, VkMemoryRequirements need, VkMemoryPropertyFlags want, VkDeviceMemory *out) {
    for (uint32_t i = 0; i < vk->mem_props.memoryTypeCount; i++) {
        if (!(need.memoryTypeBits & (1u << i)) || (vk->mem_props.memoryTypes[i].propertyFlags & want) != want) continue;
        const VkMemoryAllocateInfo info = {VK_STRUCTURE_TYPE_MEMORY_ALLOCATE_INFO, NULL, need.size, i};
        return vk->AllocateMemory(vk->device, &info, NULL, out) == VK_SUCCESS;
    }
    return false;
}

static bool shared_buffer(const BloodVkTextVk *vk, VkDeviceSize size, VkBufferUsageFlags usage, VkBuffer *buffer,
    VkDeviceMemory *memory, void **at) {
    const VkBufferCreateInfo info = {.sType = VK_STRUCTURE_TYPE_BUFFER_CREATE_INFO, .size = size, .usage = usage};
    if (vk->CreateBuffer(vk->device, &info, NULL, buffer) != VK_SUCCESS) return false;
    VkMemoryRequirements need;
    vk->GetBufferMemoryRequirements(vk->device, *buffer, &need);
    return memory_for(vk, need, VK_MEMORY_PROPERTY_HOST_VISIBLE_BIT | VK_MEMORY_PROPERTY_HOST_COHERENT_BIT, memory) &&
        vk->BindBufferMemory(vk->device, *buffer, *memory, 0) == VK_SUCCESS &&
        vk->MapMemory(vk->device, *memory, 0, VK_WHOLE_SIZE, 0, at) == VK_SUCCESS;
}

static void free_staged(const BloodVkTextVk *vk, Photo *p) {
    vk->DestroyBuffer(vk->device, p->staged, NULL);
    vk->FreeMemory(vk->device, p->staged_memory, NULL);
    p->staged = VK_NULL_HANDLE;
    p->staged_memory = VK_NULL_HANDLE;
}

static void free_photo(const BloodVkTextVk *vk, Photo *p) {
    free_staged(vk, p);
    vk->DestroyDescriptorPool(vk->device, p->pool, NULL);
    vk->DestroyImageView(vk->device, p->view, NULL);
    vk->DestroyImage(vk->device, p->image, NULL);
    vk->FreeMemory(vk->device, p->memory, NULL);
    free(p);
}

static uint32_t half_of(uint32_t n) { return n > 1 ? n / 2 : 1; }

// Half the size: every pixel is four, by how much each of them is there.
static void shrink(const uint8_t *from, uint32_t w, uint32_t h, uint8_t *to) {
    uint32_t tw = half_of(w), th = half_of(h);
    for (uint32_t y = 0; y < th; y++) {
        const uint8_t *a = from + (size_t)(y * 2) * w * 4, *b = h > 1 ? a + (size_t)w * 4 : a;
        for (uint32_t x = 0; x < tw; x++, to += 4) {
            size_t l = (size_t)x * 8, r = w > 1 ? l + 4 : l;
            const uint8_t *px[4] = {a + l, a + r, b + l, b + r};
            uint32_t all = px[0][3] + px[1][3] + px[2][3] + px[3][3];
            for (int c = 0; c < 3; c++) {
                uint32_t sum = 0;
                if (all == 1020) {
                    sum = (px[0][c] + px[1][c] + px[2][c] + px[3][c] + 2u) / 4u;
                } else if (all > 0) {
                    for (int k = 0; k < 4; k++) sum += (uint32_t)px[k][c] * px[k][3];
                    sum /= all;
                }
                to[c] = (uint8_t)sum;
            }
            to[3] = (uint8_t)((all + 2u) / 4u);
        }
    }
}

static bool make(const Pass *s, Photo *p, uint32_t stride, const uint8_t *px) {
    const BloodVkTextVk *vk = &s->vk;
    VkDeviceSize size = 0;
    p->levels = 0;
    for (uint32_t w = p->w, h = p->h; p->levels < LEVELS; w = half_of(w), h = half_of(h)) {
        size += (VkDeviceSize)w * h * 4;
        p->levels++;
        if (w == 1 && h == 1) break;
    }
    void *mapped = NULL;
    if (!shared_buffer(vk, size, VK_BUFFER_USAGE_TRANSFER_SRC_BIT, &p->staged, &p->staged_memory, &mapped)) return false;
    // The smaller copies are made in ordinary memory: reading what the GPU shares can be slow.
    uint8_t *to = mapped;
    for (uint32_t y = 0; y < p->h; y++) memcpy(to + (size_t)y * p->w * 4, px + (size_t)y * stride, (size_t)p->w * 4);
    if (p->levels > 1) {
        size_t first = (size_t)half_of(p->w) * half_of(p->h) * 4;
        uint8_t *big = NULL, *small = malloc(first), *spare = malloc(first);
        uint8_t *tight = NULL;
        if (stride != p->w * 4) {
            tight = malloc((size_t)p->w * p->h * 4);
            for (uint32_t y = 0; tight != NULL && y < p->h; y++) memcpy(tight + (size_t)y * p->w * 4, px + (size_t)y * stride, (size_t)p->w * 4);
        }
        const uint8_t *from = stride == p->w * 4 ? px : tight;
        bool fine = small != NULL && spare != NULL && from != NULL;
        to += (size_t)p->w * p->h * 4;
        uint32_t w = p->w, h = p->h;
        for (uint32_t i = 1; fine && i < p->levels; i++) {
            shrink(from, w, h, small);
            w = half_of(w);
            h = half_of(h);
            memcpy(to, small, (size_t)w * h * 4);
            to += (size_t)w * h * 4;
            from = big = small;
            small = spare;
            spare = big;
        }
        free(small);
        free(spare);
        free(tight);
        if (!fine) return false;
    }
    vk->UnmapMemory(vk->device, p->staged_memory);

    const VkImageCreateInfo info = {
        .sType = VK_STRUCTURE_TYPE_IMAGE_CREATE_INFO, .imageType = VK_IMAGE_TYPE_2D, .format = VK_FORMAT_R8G8B8A8_SRGB,
        .extent = {p->w, p->h, 1}, .mipLevels = p->levels, .arrayLayers = 1, .samples = VK_SAMPLE_COUNT_1_BIT,
        .usage = VK_IMAGE_USAGE_SAMPLED_BIT | VK_IMAGE_USAGE_TRANSFER_DST_BIT,
    };
    if (vk->CreateImage(vk->device, &info, NULL, &p->image) != VK_SUCCESS) return false;
    VkMemoryRequirements need;
    vk->GetImageMemoryRequirements(vk->device, p->image, &need);
    if (!memory_for(vk, need, VK_MEMORY_PROPERTY_DEVICE_LOCAL_BIT, &p->memory) && !memory_for(vk, need, 0, &p->memory)) return false;
    if (vk->BindImageMemory(vk->device, p->image, p->memory, 0) != VK_SUCCESS) return false;
    const VkImageViewCreateInfo view = {
        .sType = VK_STRUCTURE_TYPE_IMAGE_VIEW_CREATE_INFO, .image = p->image, .viewType = VK_IMAGE_VIEW_TYPE_2D,
        .format = info.format, .subresourceRange = {VK_IMAGE_ASPECT_COLOR_BIT, 0, p->levels, 0, 1},
    };
    if (vk->CreateImageView(vk->device, &view, NULL, &p->view) != VK_SUCCESS) return false;

    const VkDescriptorPoolSize one = {VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, 1};
    const VkDescriptorPoolCreateInfo pool = {
        .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_POOL_CREATE_INFO, .maxSets = 1, .poolSizeCount = 1, .pPoolSizes = &one,
    };
    if (vk->CreateDescriptorPool(vk->device, &pool, NULL, &p->pool) != VK_SUCCESS) return false;
    const VkDescriptorSetAllocateInfo set = {
        .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_SET_ALLOCATE_INFO, .descriptorPool = p->pool, .descriptorSetCount = 1,
        .pSetLayouts = &s->set_layout,
    };
    if (vk->AllocateDescriptorSets(vk->device, &set, &p->set) != VK_SUCCESS) return false;
    const VkDescriptorImageInfo what = {s->sampler, p->view, VK_IMAGE_LAYOUT_SHADER_READ_ONLY_OPTIMAL};
    const VkWriteDescriptorSet write = {
        .sType = VK_STRUCTURE_TYPE_WRITE_DESCRIPTOR_SET, .dstSet = p->set, .descriptorCount = 1,
        .descriptorType = VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, .pImageInfo = &what,
    };
    vk->UpdateDescriptorSets(vk->device, 1, &write, 0, NULL);
    return true;
}

bool vampi_photos_put(uint32_t number, uint32_t w, uint32_t h, uint32_t stride, const uint8_t *px) {
    if (number == 0 || w == 0 || h == 0 || stride < w * 4 || px == NULL) return false;
    Photo *p = calloc(1, sizeof *p);
    if (p == NULL) return false;
    p->number = number;
    p->w = w;
    p->h = h;
    pthread_mutex_lock(&lock);
    Pass *s = pass;
    if (s != NULL) s->busy++;
    pthread_mutex_unlock(&lock);
    if (s == NULL) {
        free(p);
        return false;
    }
    bool made = make(s, p, stride, px);
    if (!made) free_photo(&s->vk, p);
    pthread_mutex_lock(&lock);
    if (made) {
        p->next = s->photos;
        s->photos = p;
    }
    s->busy--;
    pthread_cond_broadcast(&rest);
    pthread_mutex_unlock(&lock);
    return made;
}

void vampi_photos_drop(uint32_t number) {
    pthread_mutex_lock(&lock);
    for (Photo *p = pass != NULL ? pass->photos : NULL; p != NULL; p = p->next) {
        if (p->number != number || p->gone) continue;
        p->gone = true;
        p->let_go = BLOOD_VK_TEXT_FRAMES + 1;
    }
    pthread_mutex_unlock(&lock);
}

static void free_pass(Pass *s, bool safe) {
    const BloodVkTextVk *vk = &s->vk;
    if (safe) {
        while (s->photos != NULL) {
            Photo *p = s->photos;
            s->photos = p->next;
            free_photo(vk, p);
        }
        for (uint32_t i = 0; i < BLOOD_VK_TEXT_FRAMES; i++) {
            vk->DestroyBuffer(vk->device, s->slots[i].buffer, NULL);
            vk->FreeMemory(vk->device, s->slots[i].memory, NULL);
        }
        vk->DestroyPipeline(vk->device, s->pipeline, NULL);
        vk->DestroyPipelineLayout(vk->device, s->layout, NULL);
        vk->DestroyDescriptorSetLayout(vk->device, s->set_layout, NULL);
        vk->DestroySampler(vk->device, s->sampler, NULL);
    }
    free(s);
}

void vampi_photos_open(const BloodVkTextVk *vk) {
    vampi_photos_close(true);
    Pass *s = calloc(1, sizeof *s);
    if (s == NULL) return;
    s->vk = *vk;
    const VkSamplerCreateInfo sampler = {
        .sType = VK_STRUCTURE_TYPE_SAMPLER_CREATE_INFO, .magFilter = VK_FILTER_LINEAR, .minFilter = VK_FILTER_LINEAR,
        .mipmapMode = VK_SAMPLER_MIPMAP_MODE_LINEAR, .maxLod = LEVELS,
        .addressModeU = VK_SAMPLER_ADDRESS_MODE_CLAMP_TO_EDGE, .addressModeV = VK_SAMPLER_ADDRESS_MODE_CLAMP_TO_EDGE,
        .addressModeW = VK_SAMPLER_ADDRESS_MODE_CLAMP_TO_EDGE,
    };
    const VkDescriptorSetLayoutBinding binding = {
        .descriptorType = VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, .descriptorCount = 1, .stageFlags = VK_SHADER_STAGE_FRAGMENT_BIT,
    };
    const VkDescriptorSetLayoutCreateInfo sets = {
        .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_SET_LAYOUT_CREATE_INFO, .bindingCount = 1, .pBindings = &binding,
    };
    bool fine = vk->CreateSampler(vk->device, &sampler, NULL, &s->sampler) == VK_SUCCESS &&
        vk->CreateDescriptorSetLayout(vk->device, &sets, NULL, &s->set_layout) == VK_SUCCESS;
    const VkPushConstantRange push = {SEEN, 0, sizeof(BloodVkTextPush)};
    const VkPipelineLayoutCreateInfo layout = {
        .sType = VK_STRUCTURE_TYPE_PIPELINE_LAYOUT_CREATE_INFO, .setLayoutCount = 1, .pSetLayouts = &s->set_layout,
        .pushConstantRangeCount = 1, .pPushConstantRanges = &push,
    };
    fine = fine && vk->CreatePipelineLayout(vk->device, &layout, NULL, &s->layout) == VK_SUCCESS;
    if (!fine) {
        free_pass(s, true);
        return;
    }
    pthread_mutex_lock(&lock);
    pass = s;
    pthread_mutex_unlock(&lock);
}

void vampi_photos_close(bool safe) {
    pthread_mutex_lock(&lock);
    Pass *s = pass;
    pass = NULL;
    while (s != NULL && s->busy > 0) pthread_cond_wait(&rest, &lock);
    pthread_mutex_unlock(&lock);
    if (s != NULL) free_pass(s, safe);
}

void vampi_photos_new_pass(void) {
    if (pass == NULL) return;
    pass->vk.DestroyPipeline(pass->vk.device, pass->pipeline, NULL);
    pass->pipeline = VK_NULL_HANDLE;
}

static bool make_pipeline(Pass *s, VkRenderPass into) {
    const BloodVkTextVk *vk = &s->vk;
    const VkShaderModuleCreateInfo code[2] = {
        {.sType = VK_STRUCTURE_TYPE_SHADER_MODULE_CREATE_INFO, .codeSize = sizeof vert_spv, .pCode = vert_spv},
        {.sType = VK_STRUCTURE_TYPE_SHADER_MODULE_CREATE_INFO, .codeSize = sizeof frag_spv, .pCode = frag_spv},
    };
    VkShaderModule made[2] = {VK_NULL_HANDLE, VK_NULL_HANDLE};
    bool fine = vk->CreateShaderModule(vk->device, &code[0], NULL, &made[0]) == VK_SUCCESS &&
        vk->CreateShaderModule(vk->device, &code[1], NULL, &made[1]) == VK_SUCCESS;
    const VkPipelineShaderStageCreateInfo stages[2] = {
        {.sType = VK_STRUCTURE_TYPE_PIPELINE_SHADER_STAGE_CREATE_INFO, .stage = VK_SHADER_STAGE_VERTEX_BIT, .module = made[0], .pName = "main"},
        {.sType = VK_STRUCTURE_TYPE_PIPELINE_SHADER_STAGE_CREATE_INFO, .stage = VK_SHADER_STAGE_FRAGMENT_BIT, .module = made[1], .pName = "main"},
    };
    const VkVertexInputBindingDescription binding = {0, sizeof(Inst), VK_VERTEX_INPUT_RATE_INSTANCE};
    VkVertexInputAttributeDescription attrs[5];
    for (uint32_t i = 0; i < 5; i++) attrs[i] = (VkVertexInputAttributeDescription){i, 0, VK_FORMAT_R32G32B32A32_SFLOAT, i * 16};
    const VkPipelineVertexInputStateCreateInfo in = {
        .sType = VK_STRUCTURE_TYPE_PIPELINE_VERTEX_INPUT_STATE_CREATE_INFO, .vertexBindingDescriptionCount = 1,
        .pVertexBindingDescriptions = &binding, .vertexAttributeDescriptionCount = 5, .pVertexAttributeDescriptions = attrs,
    };
    const VkPipelineInputAssemblyStateCreateInfo shape = {.sType = VK_STRUCTURE_TYPE_PIPELINE_INPUT_ASSEMBLY_STATE_CREATE_INFO, .topology = VK_PRIMITIVE_TOPOLOGY_TRIANGLE_LIST};
    const VkPipelineViewportStateCreateInfo port = {.sType = VK_STRUCTURE_TYPE_PIPELINE_VIEWPORT_STATE_CREATE_INFO, .viewportCount = 1, .scissorCount = 1};
    const VkDynamicState later[2] = {VK_DYNAMIC_STATE_VIEWPORT, VK_DYNAMIC_STATE_SCISSOR};
    const VkPipelineDynamicStateCreateInfo dynamic = {.sType = VK_STRUCTURE_TYPE_PIPELINE_DYNAMIC_STATE_CREATE_INFO, .dynamicStateCount = 2, .pDynamicStates = later};
    const VkPipelineRasterizationStateCreateInfo fill = {.sType = VK_STRUCTURE_TYPE_PIPELINE_RASTERIZATION_STATE_CREATE_INFO, .lineWidth = 1.0f};
    const VkPipelineMultisampleStateCreateInfo samples = {.sType = VK_STRUCTURE_TYPE_PIPELINE_MULTISAMPLE_STATE_CREATE_INFO, .rasterizationSamples = VK_SAMPLE_COUNT_1_BIT};
    const VkPipelineColorBlendAttachmentState over = {
        .blendEnable = VK_TRUE, .srcColorBlendFactor = VK_BLEND_FACTOR_ONE, .dstColorBlendFactor = VK_BLEND_FACTOR_ONE_MINUS_SRC_ALPHA,
        .srcAlphaBlendFactor = VK_BLEND_FACTOR_ONE, .dstAlphaBlendFactor = VK_BLEND_FACTOR_ONE_MINUS_SRC_ALPHA, .colorWriteMask = 0xF,
    };
    const VkPipelineColorBlendStateCreateInfo blend = {.sType = VK_STRUCTURE_TYPE_PIPELINE_COLOR_BLEND_STATE_CREATE_INFO, .attachmentCount = 1, .pAttachments = &over};
    const VkGraphicsPipelineCreateInfo info = {
        .sType = VK_STRUCTURE_TYPE_GRAPHICS_PIPELINE_CREATE_INFO, .stageCount = 2, .pStages = stages, .pVertexInputState = &in,
        .pInputAssemblyState = &shape, .pViewportState = &port, .pRasterizationState = &fill, .pMultisampleState = &samples,
        .pColorBlendState = &blend, .pDynamicState = &dynamic, .layout = s->layout, .renderPass = into,
    };
    fine = fine && vk->CreateGraphicsPipelines(vk->device, VK_NULL_HANDLE, 1, &info, NULL, &s->pipeline) == VK_SUCCESS;
    vk->DestroyShaderModule(vk->device, made[0], NULL);
    vk->DestroyShaderModule(vk->device, made[1], NULL);
    return fine;
}

static float half_float(uint16_t v) {
    __fp16 h;
    memcpy(&h, &v, sizeof h);
    return (float)h;
}

// The edge a picture is cut at, as the renderer reads it for its rectangles. False when nothing is left of it.
static bool clip_of(Inst *to, const ImageInst *i, const ClipRect *clips, uint32_t n) {
    if ((i->flags & UI_FLAG_CLIP_INDEX) == 0) {
        memcpy(to->clip, &i->clip, sizeof to->clip);
    } else {
        uint32_t at = i->flags >> 16;
        if (clips == NULL || at >= n) return false;
        memcpy(to->clip, &clips[at].rect, sizeof to->clip);
        memcpy(to->radii, &clips[at].radii, sizeof to->radii);
    }
    bool none = to->clip[0] == 0 && to->clip[1] == 0 && to->clip[2] == 0 && to->clip[3] == 0;
    return none || (to->clip[2] > 0 && to->clip[3] > 0);
}

void vampi_photos_prepare(uint32_t slot, VkRenderPass into, const ImageInst *images, uint32_t n,
    const ClipRect *clips, uint32_t clips_n, VampiPhotosFrame *out) {
    memset(out, 0, sizeof *out);
    Pass *s = pass;
    if (s == NULL) return;
    const BloodVkTextVk *vk = &s->vk;
    // What no frame reads any more goes.
    pthread_mutex_lock(&lock);
    for (Photo **at = &s->photos; *at != NULL;) {
        Photo *p = *at;
        p->sent = false;
        if (p->let_go > 0 && --p->let_go == 0) {
            if (p->gone) {
                *at = p->next;
                free_photo(vk, p);
                continue;
            }
            free_staged(vk, p);
        }
        at = &p->next;
    }
    pthread_mutex_unlock(&lock);
    if (n == 0 || images == NULL || into == VK_NULL_HANDLE) return;
    Slot *to = &s->slots[slot];
    if (to->at == NULL) {
        void *mapped = NULL;
        if (!shared_buffer(vk, sizeof(Inst) * PER_FRAME, VK_BUFFER_USAGE_VERTEX_BUFFER_BIT, &to->buffer, &to->memory, &mapped)) return;
        to->at = mapped;
    }
    if (s->pipeline == VK_NULL_HANDLE && !make_pipeline(s, into)) return;

    static ImageInst sorted[PER_FRAME];
    uint32_t base = 0, over = 0;
    if (n > PER_FRAME) n = PER_FRAME;
    ui_partition_images_banded(images, n, clips_n, sorted, PER_FRAME, &base, NULL, NULL, &over, NULL, NULL);
    for (uint32_t i = 0; i < base + over; i++) {
        const ImageInst *from = &sorted[i];
        Photo *p = NULL;
        pthread_mutex_lock(&lock);
        for (Photo *q = s->photos; q != NULL && p == NULL; q = q->next) if (q->number == from->image && !q->gone) p = q;
        pthread_mutex_unlock(&lock);
        Inst one = {0};
        memcpy(one.rect, &from->rect, sizeof one.rect);
        memcpy(one.uv, &from->uv, sizeof one.uv);
        if (p == NULL || !(one.rect[2] > 0 && one.rect[3] > 0) || !clip_of(&one, from, clips, clips_n)) continue;
        uint16_t tint[4];
        memcpy(tint, &from->tint, sizeof tint);
        for (int c = 0; c < 4; c++) one.tint[c] = half_float(tint[c]);
        if (!p->ready) p->sent = true;
        to->at[out->total] = one;
        to->sets[out->total] = p->set;
        out->total++;
        out->bands[((from->flags & UI_FLAG_OVERLAY) != 0 ? 256u : 0u) | ui_draw_band(from->flags)]++;
    }
}

void vampi_photos_upload(VkCommandBuffer cmd) {
    Pass *s = pass;
    if (s == NULL) return;
    const BloodVkTextVk *vk = &s->vk;
    pthread_mutex_lock(&lock);
    for (Photo *p = s->photos; p != NULL; p = p->next) {
        if (!p->sent) continue;
        VkImageMemoryBarrier bar = {
            .sType = VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER, .dstAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT,
            .oldLayout = VK_IMAGE_LAYOUT_UNDEFINED, .newLayout = VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL,
            .srcQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED, .dstQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED,
            .image = p->image, .subresourceRange = {VK_IMAGE_ASPECT_COLOR_BIT, 0, p->levels, 0, 1},
        };
        vk->CmdPipelineBarrier(cmd, VK_PIPELINE_STAGE_TOP_OF_PIPE_BIT, VK_PIPELINE_STAGE_TRANSFER_BIT, 0, 0, NULL, 0, NULL, 1, &bar);
        VkBufferImageCopy parts[LEVELS];
        VkDeviceSize off = 0;
        uint32_t w = p->w, h = p->h;
        for (uint32_t i = 0; i < p->levels; i++) {
            parts[i] = (VkBufferImageCopy){.bufferOffset = off, .imageSubresource = {VK_IMAGE_ASPECT_COLOR_BIT, i, 0, 1}, .imageExtent = {w, h, 1}};
            off += (VkDeviceSize)w * h * 4;
            w = half_of(w);
            h = half_of(h);
        }
        vk->CmdCopyBufferToImage(cmd, p->staged, p->image, VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL, p->levels, parts);
        bar.srcAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT;
        bar.dstAccessMask = VK_ACCESS_SHADER_READ_BIT;
        bar.oldLayout = VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL;
        bar.newLayout = VK_IMAGE_LAYOUT_SHADER_READ_ONLY_OPTIMAL;
        vk->CmdPipelineBarrier(cmd, VK_PIPELINE_STAGE_TRANSFER_BIT, VK_PIPELINE_STAGE_FRAGMENT_SHADER_BIT, 0, 0, NULL, 0, NULL, 1, &bar);
    }
    pthread_mutex_unlock(&lock);
}

void vampi_photos_draw(VkCommandBuffer cmd, uint32_t slot, const BloodVkTextPush *pc, PFN_vkCmdDraw draw, uint32_t first, uint32_t count) {
    Pass *s = pass;
    if (s == NULL || count == 0) return;
    const BloodVkTextVk *vk = &s->vk;
    const Slot *from = &s->slots[slot];
    const VkDeviceSize start = 0;
    vk->CmdBindPipeline(cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, s->pipeline);
    vk->CmdPushConstants(cmd, s->layout, SEEN, 0, sizeof *pc, pc);
    vk->CmdBindVertexBuffers(cmd, 0, 1, &from->buffer, &start);
    for (uint32_t i = first; i < first + count; i++) {
        vk->CmdBindDescriptorSets(cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, s->layout, 0, 1, &from->sets[i], 0, NULL);
        draw(cmd, 6, 1, 0, i);
    }
}

void vampi_photos_submitted(void) {
    Pass *s = pass;
    if (s == NULL) return;
    pthread_mutex_lock(&lock);
    for (Photo *p = s->photos; p != NULL; p = p->next) {
        if (!p->sent) continue;
        p->sent = false;
        p->ready = true;
        if (!p->gone) p->let_go = BLOOD_VK_TEXT_FRAMES + 1;
    }
    pthread_mutex_unlock(&lock);
}
