#version 450
// One picture is a rectangle with a part of its texture. The push constants are those of ui.android's text.
layout(push_constant) uniform Pc { vec2 viewport_dp; float scale; uint flags; } pc;

layout(location = 0) in vec4 in_rect;
layout(location = 1) in vec4 in_uv;
layout(location = 2) in vec4 in_tint;
layout(location = 3) in vec4 in_clip;
layout(location = 4) in vec4 in_clip_radii;

layout(location = 0) out vec2 v_pt;
layout(location = 1) out vec2 v_uv;
layout(location = 2) flat out vec4 v_tint;
layout(location = 3) flat out vec4 v_clip;
layout(location = 4) flat out vec4 v_clip_radii;

const vec2 corners[6] = vec2[6](vec2(0, 0), vec2(1, 0), vec2(0, 1), vec2(1, 0), vec2(1, 1), vec2(0, 1));

void main() {
    vec2 at = corners[gl_VertexIndex];
    v_pt = in_rect.xy + in_rect.zw * at;
    v_uv = mix(in_uv.xy, in_uv.zw, at);
    v_tint = in_tint;
    v_clip = in_clip;
    v_clip_radii = in_clip_radii;
    vec2 ndc = v_pt / max(pc.viewport_dp, vec2(1.0)) * 2.0 - 1.0;
    // How the screen is turned against its panel.
    uint turn = pc.flags & 3u;
    if (turn == 1u) ndc = vec2(-ndc.y, ndc.x);
    else if (turn == 2u) ndc = -ndc;
    else if (turn == 3u) ndc = vec2(ndc.y, -ndc.x);
    gl_Position = vec4(ndc, 0.0, 1.0);
}
