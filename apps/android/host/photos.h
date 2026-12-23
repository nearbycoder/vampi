// The pictures of pages, which ui.android's Vulkan renderer leaves out. photos.patch calls these from it.
#pragma once

#include "ui/android/host/vulkan_text_android.h"

typedef struct VampiPhotosFrame {
    uint32_t total;
    uint32_t bands[BLOOD_VK_TEXT_BUCKETS];
} VampiPhotosFrame;

// A renderer comes and goes. There is one at a time, and pictures go with it.
void vampi_photos_open(const BloodVkTextVk *vk);
void vampi_photos_close(bool safe);

// Copies one straight-alpha RGBA picture into memory of the GPU. Any thread. False when it cannot.
bool vampi_photos_put(uint32_t number, uint32_t w, uint32_t h, uint32_t stride, const uint8_t *px);
// Lets go of a picture once no frame reads it. UI thread, as all below.
void vampi_photos_drop(uint32_t number);

// A frame, in this order. The renderer has waited for the frame before in this slot.
void vampi_photos_prepare(uint32_t slot, VkRenderPass into, const ImageInst *images, uint32_t n,
    const ClipRect *clips, uint32_t clips_n, VampiPhotosFrame *out);
void vampi_photos_upload(VkCommandBuffer cmd);
void vampi_photos_draw(VkCommandBuffer cmd, uint32_t slot, const BloodVkTextPush *pc, PFN_vkCmdDraw draw,
    uint32_t first, uint32_t count);
void vampi_photos_submitted(void);
// The render pass is gone, and what was made for it.
void vampi_photos_new_pass(void);
