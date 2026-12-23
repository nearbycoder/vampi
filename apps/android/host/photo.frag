#version 450
layout(push_constant) uniform Pc { vec2 viewport_dp; float scale; uint flags; } pc;

layout(location = 0) in vec2 v_pt;
layout(location = 1) in vec2 v_uv;
layout(location = 2) flat in vec4 v_tint;
layout(location = 3) flat in vec4 v_clip;
layout(location = 4) flat in vec4 v_clip_radii;

layout(set = 0, binding = 0) uniform sampler2D picture;

layout(location = 0) out vec4 ink;

// How much of this pixel is inside a rectangle with round corners. One of nothing but zeros has no edge.
float inside(vec4 c, vec4 radii, vec2 p, float soft) {
    if (all(equal(c, vec4(0.0)))) return 1.0;
    if (!(c.z > 0.0 && c.w > 0.0)) return 0.0;
    vec2 half_size = c.zw * 0.5;
    vec2 q = p - (c.xy + half_size);
    float r = q.x < 0.0 ? (q.y < 0.0 ? radii.x : radii.w) : (q.y < 0.0 ? radii.y : radii.z);
    if (r <= 0.01) return all(lessThanEqual(abs(q), half_size)) ? 1.0 : 0.0;
    vec2 d = abs(q) - half_size + r;
    float away = length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
    return clamp(0.5 - away / (2.0 * soft), 0.0, 1.0);
}

void main() {
    // The texture is read before anything is left out, so that its size on the screen is known everywhere.
    vec4 c = texture(picture, v_uv);
    float part = inside(v_clip, v_clip_radii, v_pt, 0.5 / max(pc.scale, 1.0));
    if (part <= 0.0005) discard;
    ink = vec4(c.rgb * c.a, c.a) * v_tint * part;
}
