/* 磨砂玻璃。物体站在玻璃后面，离玻璃越近越清楚，贴上来的那一刻才看得见细节。
   第一遍：把所有形状按“透光率”相乘，画进离屏纹理（相乘与先后次序无关，不用排序）。
   第二遍：玻璃本身，包括背后的灯光、颗粒、分格和框料。 */
(function () {
  "use strict";
  const RL = window.RL = window.RL || {};

  const VS = `#version 300 es
layout(location=0) in vec2 q;
layout(location=1) in vec4 a;  // x y w h
layout(location=2) in vec4 b;  // 旋转 距离 浓度 类型
layout(location=3) in vec4 c;  // 透光色 弯曲
uniform vec2 u_size; uniform float u_soft, u_px;
out vec2 p; flat out vec4 A, B, C;
void main() {
  float m = b.y * u_soft + 3. * u_px;
  vec2 h = (b.w == 2. ? vec2(a.z + a.w) : a.zw) * .5 + m + vec2(abs(c.w) * a.w, 0.);   // 圆环的第二个数是粗细，不是高
  p = q * h;
  float s = sin(b.x), k = cos(b.x);
  vec2 w = a.xy + vec2(p.x * k - p.y * s, p.x * s + p.y * k);
  gl_Position = vec4(w / u_size * 2. - 1., 0., 1.);
  A = a; B = b; C = c;
}`;

  const FS = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 A, B, C; out vec4 o;
uniform float u_soft, u_px;
const float PI = 3.14159265;
float leafW(float k) { return A.z * .5 * pow(max(sin(PI * pow(k, .74)), 0.), .92); }
float sd(vec2 q, int t) {
  vec2 s = A.zw;
  if (t == 0) { float u = q.y / s.y + .5, k = clamp(u, 0., 1.), e = abs(q.x) - leafW(k); float f = length(vec2(max(e, 0.), (u - k) * s.y)); return e < 0. && u == k ? e : f; }
  if (t == 1) { vec2 r = s * .5; float l = length(q / r); return (l - 1.) * min(r.x, r.y); }
  if (t == 2) return abs(length(q) - s.x * .5) - s.y * .5;
  if (t == 3) { vec2 d = abs(q) - s * .5; return length(max(d, 0.)) + min(max(d.x, d.y), 0.); }
  if (t == 4) { float r = s.x * .5, l = max(s.y * .5 - r, 0.); q.y -= clamp(q.y, -l, l); return length(q) - r; }
  if (t == 5) { q = abs(q); float r = s.x * .5; q -= 2. * min(dot(vec2(-.866025, .5), q), 0.) * vec2(-.866025, .5); q -= vec2(clamp(q.x, -.57735 * r, .57735 * r), r); return length(q) * sign(q.y); }
  vec2 r = s * .5; return (abs(q.x) / r.x + abs(q.y) / r.y - 1.) * r.x * r.y / length(r); // 6 晶体
}
void main() {
  int t = int(B.w + .5);
  vec2 q = p; float u = clamp(q.y / A.w + .5, 0., 1.);
  q.x -= C.w * A.w * u * u;
  float d = sd(q, t), r = B.y * u_soft * .5 + u_px * .8;
  float thin = t == 2 ? A.w : min(A.z, A.w);
  float cov = smoothstep(r, -r, d) * min(1., thin / (r * 1.5));
  vec3 col = C.rgb;
  float near = 1. - smoothstep(.02, .3, B.y);
  if (t == 0 && near > 0.) { // 叶脉只有贴近时才看得见
    float x = abs(q.x), w = max(leafW(u), .001);
    float mid = smoothstep(A.z * .035, 0., x);
    float v = abs(fract(u * 7.5 - x / A.z * 2.1) - .5) * 2.;
    float side = smoothstep(.17, 0., v) * smoothstep(1., .2, x / w) * .55;
    col = mix(col, col * 1.5 + .05, max(mid, side) * near);
    col *= 1. - .16 * near * smoothstep(-A.z * .2, 0., d);
  }
  o = vec4(mix(vec3(1.), col, clamp(cov * B.z, 0., 1.)), 1.);
}`;

  const VS2 = `#version 300 es
layout(location=0) in vec2 q; out vec2 v; void main() { v = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`;
  const FS2 = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D u_tex; uniform vec2 u_res; uniform float u_dpr, u_cols, u_head, u_grain, u_merge;
uniform vec3 u_hi, u_lo, u_frame; uniform vec2 u_lamp;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  vec2 px = v * u_res / u_dpr, size = u_res / u_dpr;     // CSS 像素，y 向上
  float pw = size.x / u_cols, id = floor(px.x / pw), fx = px.x - id * pw;
  float top = size.y - px.y, row = u_head > 0. && top < u_head ? 1. : 0.;
  if (row < .5 && id < u_merge) { id = 0.; fx = px.x; pw *= u_merge; }                 // 文字所在的几格是一整块玻璃
  float ex = min(fx, pw - fx);
  float ey = u_head > 0. ? abs(top - u_head) : 1e3;
  // 每一格玻璃折射略有不同，形状跨过框料时会错开一点
  vec2 k = vec2(hash(vec2(id, 7. + row)), hash(vec2(id + 19., 3. + row))) - .5;
  vec2 off = k * vec2(14., 18.) * step(1.5, u_cols + row);
  off.x += (fx < pw * .5 ? 1. : -1.) * 9. * exp(-ex / 7.);
  vec2 g = vec2(hash(floor(px * u_dpr)), hash(floor(px * u_dpr) + 71.)) - .5;
  vec2 uv = v + (off + g * u_grain * texture(u_tex, v).a) / size;
  vec3 c = texture(u_tex, clamp(uv, .001, .999)).rgb;
  c = mix(c, vec3(1.), .62 * row);                         // 最上面一排玻璃更厚，导航文字才读得清
  float l = distance(vec2(v.x * size.x / size.y, v.y), vec2(u_lamp.x * size.x / size.y, u_lamp.y));
  vec3 light = mix(u_hi, u_lo, smoothstep(.05, 1.25, l)) * (1. - .018 * k.x) * mix(1., .985, row);
  vec3 col = light * c;
  col += (g.x) * .018;                                    // 颗粒，也用来消除色带
  // 框料：左侧受光，右侧背光
  float half_ = 2.; float bar = 1. - smoothstep(half_ - .5, half_ + .5, u_cols > 1. ? min(ex, ey) : 1e3);
  float side = ex < ey ? (fx < pw * .5 ? .0 : 1.) : step(u_head, top);
  col = mix(col, mix(u_frame, u_frame * 1.35 + .06, side), bar);
  col *= 1. - .10 * exp(-max(min(u_cols > 1. ? ex : 1e3, ey) - half_, 0.) / 5.) * (1. - bar);
  o = vec4(col, 1.);
}`;

  /* 画好的图。远景离玻璃远，整张化开，中间一块看得出是什么。前面的东西可以有好几件，各有各的位置、角度和远近，
     离玻璃越近越清楚，光标经过的地方贴实。图是透过玻璃看到的光，所以先提亮，再交给第二遍打灯和加颗粒。
     u_p 落点、图上的支点；u_q 从窗格到图的旋转和缩放；u_k 取图的哪一块；u_d 哪张图、支点离玻璃多远、末端离玻璃多远、光标能不能贴实；u_s 浓淡、弯曲、高度、发白 */
  const PICS = 8, IMG = 2 / 3;
  const FS3 = `#version 300 es
precision highp float; precision highp sampler2DArray;
in vec2 v; out vec4 o;
uniform sampler2D u_far; uniform sampler2DArray u_near;
uniform int u_n; uniform float u_A, u_in, u_px;
uniform vec4 u_fit, u_mid; uniform vec3 u_ptr, u_tone, u_back; uniform vec2 u_rest;
uniform vec4 u_p[${PICS}], u_q[${PICS}], u_k[${PICS}], u_d[${PICS}], u_s[${PICS}];
uniform vec4 u_cast[${PICS}]; // 直立图层投到地面的方向、脚底连线斜率、浓度
const float IMG = 2. / 3.;
#define SPREAD(i, at) float k = (float(i) + .5) / 20., a = float(i) * 2.399963, w = exp(-2.2 * k); vec2 at = uv + sqrt(k) * r * vec2(cos(a), sin(a)) * e;
vec3 far(vec2 uv, vec2 e, float r) {
  float size = float(textureSize(u_far, 0).y), lod = max(log2(max(r * .32, u_px) * e.y * size), 0.), n = 0.; vec3 c = vec3(0.);
  for (int i = 0; i < 20; i++) { SPREAD(i, q) c += textureLod(u_far, q, lod).rgb * w; n += w; }
  return c / n;
}
vec4 near(vec2 uv, vec4 K, float L, vec2 e, float r) {
  float size = float(textureSize(u_near, 0).y), lod = max(log2(max(r * .32, u_px) * e.y * size), 0.), n = 0.; vec4 c = vec4(0.);
  if (r * e.y * size < .75) { vec2 m = step(K.xy, uv) * step(uv, K.zw); return textureLod(u_near, vec3(uv, L), lod) * m.x * m.y; }
  for (int i = 0; i < 20; i++) { SPREAD(i, q) vec2 m = step(K.xy, q) * step(q, K.zw); c += textureLod(u_near, vec3(q, L), lod) * w * m.x * m.y; n += w; }
  return c / n;
}
vec3 grey(vec3 c) { return vec3(dot(c, vec3(.3, .59, .11))); }
void main() {
  vec2 p = vec2(v.x * u_A, v.y), at = p * u_fit.xy + u_fit.zw;
  float mid = smoothstep(u_mid.y, u_mid.y - .16, at.x) * smoothstep(u_mid.x - .16, u_mid.x, at.x) * smoothstep(u_mid.z - .11, u_mid.z, at.y) * smoothstep(u_mid.w + .18, u_mid.w, at.y);
  vec3 c = far(at, u_fit.xy, mix(u_back.x, u_back.x * .27, mid)) * u_back.z, y = grey(c);
  c = min(mix(y, c, u_tone.z * smoothstep(1.02, .72, y.r)), 1.);                         // 越亮越没有颜色，提亮后窗框才不会发粉
  c = mix(c, vec3(1.), u_back.y * mix(1., .45, mid));
  float touch = max(u_ptr.z * smoothstep(.25, .08, distance(p, u_ptr.xy)), .8 * (1. - u_ptr.z) * smoothstep(.17, .03, distance(p, u_rest))), press = 0.;
  for (int i = 0; i < u_n; i++) {
    vec4 K = u_k[i], D = u_d[i], T = u_s[i]; vec2 q = p - u_p[i].xy, e = 1. / vec2(T.z * IMG, T.z);
    vec4 projection = u_cast[i];
    if (projection.w > 0.) {
      // 从地面反推轮廓上的高度。越远离脚，半影越宽，地面纹理仍然透出来。
      float depth = projection.y - projection.x * projection.z;
      float height = (q.y - q.x * projection.z) / (T.z * depth);
      if (height > -.11 && height < 1.1) {
        vec2 src = u_p[i].zw + vec2((q.x / T.z - projection.x * height) / IMG, height);
        float d = clamp(height, 0., 1.);
        float blur = T.z * (.018 + .091 * d);
        float a = near(src, K, D.x, e * vec2(1.3, 1. / abs(depth)), blur).a;
        c *= 1. - vec3(1., .97, .90) * projection.w * a * (1. - .68 * d);
      }
    }
    float up = clamp(q.y / T.z, 0., 1.); q.x -= T.y * up * up;
    vec2 uv = u_p[i].zw + vec2(dot(u_q[i].xy, q), dot(u_q[i].zw, q));
    float z = mix(D.y, D.z, clamp((uv.y - u_p[i].w) / (K.w - u_p[i].w), 0., 1.)), t = touch * D.w, r = z * .06 * (1. - t) + (1. - u_in) * .05;
    vec2 m = e * (r * 3. + .015);
    if (uv.x < K.x - m.x || uv.x > K.z + m.x || uv.y < K.y - m.y || uv.y > K.w + m.y) continue;
    float close = max(t, smoothstep(.14, .02, z));                                       // 贴得多实
    vec4 s = near(uv, K, D.x, e, r), wide = near(uv, K, D.x, e, max(r * 3. + .012 * (1. - close), .007)); s = mix(s, wide, .3 * (1. - close));   // 玻璃会把光再散开一层
    s.rgb = mix(mix(grey(s.rgb), s.rgb, mix(u_tone.x, u_tone.y, close)), vec3(s.a), clamp(.08 + z * T.w, 0., .8) * (1. - .7 * t));
    s *= T.x; c = s.rgb + c * (1. - s.a); press = mix(press, close, smoothstep(0., .22, wide.a));
  }
  o = vec4(mix(vec3(1.), c, u_in), 1. - .9 * press);                                     // 透明通道记下贴得多实，第二遍用它减轻颗粒
}`;

  /* 每科的图压成 WebP 写在一个脚本里，点到这一科再装。双击打开网页时，浏览器不许把图片文件交给 WebGL，写在脚本里就没有这个限制 */
  RL.artPath = "assets/observations/";
  const got = {}, waiting = {};
  RL.art = (name, a) => { got[name] = a; (waiting[name] || []).forEach(f => f(a)); };
  const art = (src, name) => got[name] ? Promise.resolve(got[name]) : new Promise(f => {
    if (waiting[name]) return void waiting[name].push(f);
    waiting[name] = [f]; const s = document.createElement("script"); s.src = src; document.head.append(s);
  });

  function program(gl, vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  RL.program = program;

  const LEAF = 0, OVAL = 1, RING = 2, BOX = 3, ROD = 4, HEX = 5, SHARD = 6;
  const MAX = 420, N = 12;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  RL.frost = function (canvas, opt) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) { canvas.classList.add("no-gl"); return null; }
    const wide = !!gl.getExtension("EXT_color_buffer_float") || !!gl.getExtension("EXT_color_buffer_half_float");
    const A = program(gl, VS, FS), B = program(gl, VS2, FS2); let C = null;
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const data = new Float32Array(MAX * N), inst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
    const point = from => { for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, N * 4, from * N * 4 + i * 16); };
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribDivisor(i + 1, 1); }
    point(0);
    const tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

    let w = 0, h = 0, dpr = 1, count = 0, pn = 0, cut = -1, last = 0, seen = true, raf = 0, scene = null, fade = 1, next = null;
    const ptr = { x: 0, y: 0, on: 0, live: false };
    const layers = ["u_p", "u_q", "u_k", "u_d", "u_s", "u_cast"];
    const pp = layers.map(() => new Float32Array(PICS * 4));
    /* 场景里的数字都是图上的像素，图是 1024 × 1536，x 向右、y 向下。S.X、S.Y 换成窗格里的位置，S.Z 是整张图在窗格里有多高 */
    const S = { t: 0, dt: 0, A: 1, W: 1, X: x => (x / 1024 - fit[2]) / fit[0], Y: y => (1 - y / 1536 - fit[3]) / fit[1], Z: 1, ptr, split() { cut = count; },
      pic(layer, o) {
        if (pn >= PICS) return; const i = pn++ * 4, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0), fx = (o.flip || 1) / (o.h * IMG), fy = (o.turn || 1) / o.h, k = o.crop || [0, 0, 1024, 1536];
        pp[0].set([o.x, o.y, o.root[0] / 1024, 1 - o.root[1] / 1536], i); pp[1].set([fx * c, fx * s, -fy * s, fy * c], i); pp[2].set([k[0] / 1024, 1 - k[3] / 1536, k[2] / 1024, 1 - k[1] / 1536], i);
        pp[3].set([layer, o.z, o.end ?? o.z, o.touch ?? 0], i); pp[4].set([o.alpha ?? 1, o.bend || 0, o.h, o.veil ?? 1.15], i);
        if (o.cast) pp[5].set(o.cast, i); else pp[5][i + 3] = 0;
      },
      add(type, x, y, sw, sh, rot = 0, depth = .5, dens = .6, col = INK, bend = 0) {
      if (count >= MAX) return;
      const i = count++ * N;
      data[i] = x; data[i + 1] = y; data[i + 2] = sw; data[i + 3] = sh;
      data[i + 4] = rot; data[i + 5] = Math.max(0, depth + (1 - fade) * .8); data[i + 6] = dens * fade; data[i + 7] = type;
      data[i + 8] = col[0]; data[i + 9] = col[1]; data[i + 10] = col[2]; data[i + 11] = bend;
    } };
    const fit = [1.5, 1, 0, 0];
    function frame() {   // 远景铺满窗格，裁掉多余的边；at 决定留哪一边
      const P = scene.paint; count = pn = 0; cut = -1; if (!P) return; const z = Math.max(1, S.A / IMG) * (P.zoom || 1.02), [ax, ay] = P.at || [.5, .5];
      fit[0] = 1 / (z * IMG); fit[1] = 1 / z; fit[2] = ax - ax * S.A * fit[0]; fit[3] = ay - ay * fit[1]; S.Z = z; S.W = Math.min(1, S.A * fit[0]);
    }
    const INK = opt.ink || [.36, .33, .3];
    const look = Object.assign({ cols: 1, head: 0, grain: 7, soft: .2, hi: [.975, .962, .945], lo: [.86, .825, .785], frame: [.56, .5, .43], lamp: [.62, .8] }, opt.look);

    function size() {
      const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, opt.maxDpr || 1.5);
      const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
      if (W === w && H === h) return;
      w = canvas.width = W; h = canvas.height = H; S.A = w / h;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      if (wide) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (scene && scene.size) scene.size(S);
    }
    const pics = {};
    const picture = P => pics[P.art] || (pics[P.art] = (() => {
      const t = { ok: false }, load = src => { const im = new Image(); im.src = src; return im.decode().then(() => im); };   // 先在后台解好码，换科室时不卡
      const upload = (kind, put) => {
        const x = gl.createTexture(); gl.bindTexture(kind, x); put(); gl.generateMipmap(kind);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(kind, k, v);
        gl.bindTexture(kind, null); return x;
      };
      art(RL.artPath + P.art + ".js", P.art).then(a => Promise.all(Object.values(a).map(load))).then(([far, ...near]) => {   // 第一张是远景，其余依次是第 0、1、2… 张
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); t.far = upload(gl.TEXTURE_2D, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, far));
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); const [W, H] = near.length ? [near[0].naturalWidth, near[0].naturalHeight] : [1, 1];
        t.near = upload(gl.TEXTURE_2D_ARRAY, () => { gl.texStorage3D(gl.TEXTURE_2D_ARRAY, near.length ? 1 + Math.floor(Math.log2(H)) : 1, gl.RGBA8, W, H, near.length || 1); near.forEach((im, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, im)); });
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, tex); t.ok = true; wake();
      });
      return t;
    })());
    function paint(P) {
      const t = picture(P); clear(); if (!t.ok) return;
      scene.draw(S); C = C || program(gl, VS2, FS3); const u = C.u; gl.useProgram(C.p);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t.far); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t.near); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(u.u_far, 1); gl.uniform1i(u.u_near, 2);
      gl.uniform1i(u.u_n, pn); gl.uniform1f(u.u_A, S.A); gl.uniform1f(u.u_in, fade); gl.uniform1f(u.u_px, 1 / h); gl.uniform4fv(u.u_fit, fit);
      gl.uniform3fv(u.u_tone, P.tone); gl.uniform3fv(u.u_back, P.back); gl.uniform4fv(u.u_mid, P.mid); gl.uniform3f(u.u_ptr, ptr.x, ptr.y, ptr.on); gl.uniform2fv(u.u_rest, P.rest ? P.rest(S) : [-9, -9]);
      layers.forEach((n, i) => gl.uniform4fv(u[n + "[0]"], pp[i]));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); gl.bindTexture(gl.TEXTURE_2D, tex);
      if (count) shapes();
    }
    function clear() { gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w, h); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    function draw() {
      frame(); if (scene.paint) paint(scene.paint); else { clear(); scene.draw(S); shapes(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h);
      gl.useProgram(B.p); gl.uniform2f(B.u.u_res, w, h); gl.uniform1f(B.u.u_dpr, dpr); gl.uniform1f(B.u.u_cols, look.cols); gl.uniform1f(B.u.u_head, look.head); gl.uniform1f(B.u.u_grain, look.grain); gl.uniform1f(B.u.u_merge, look.merge || 0);
      gl.uniform3fv(B.u.u_hi, look.hi); gl.uniform3fv(B.u.u_lo, look.lo); gl.uniform3fv(B.u.u_frame, look.frame); gl.uniform2fv(B.u.u_lamp, look.lamp);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    }
    function shapes() {
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, count * N);
      gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.blendEquation(scene.solid ? gl.MIN : gl.FUNC_ADD);
      gl.useProgram(A.p); gl.uniform2f(A.u.u_size, S.A, 1); gl.uniform1f(A.u.u_soft, look.soft); gl.uniform1f(A.u.u_px, 1 / h);
      const n = cut < 0 ? count : cut;
      if (n) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
      if (cut >= 0 && count > cut) { gl.blendEquation(gl.FUNC_ADD); point(cut); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count - cut); point(0); }
      gl.blendEquation(gl.FUNC_ADD);
      gl.disable(gl.BLEND);
    }
    function tick(now) {
      raf = 0; if (!seen || document.hidden || !scene) return;
      S.dt = Math.min(.05, (now - last) / 1000 || .016); last = now; S.t += S.dt;
      ptr.on += ((ptr.live ? 1 : 0) - ptr.on) * (1 - Math.exp(-S.dt * 3));
      if (next) { fade -= S.dt * 5; if (fade <= 0) { scene = next; next = null; fade = 0; if (scene.size) scene.size(S); } }
      else if (scene.paint && !picture(scene.paint).ok) fade = 0;                                   // 图还没装好，先空着玻璃等
      else if (fade < 1) fade = Math.min(1, fade + S.dt * 2.6);
      size(); draw();
      if (!still.matches || fade < 1 || next) wake();
    }
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const area = opt.area || canvas;
    area.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); ptr.x = (document.documentElement.dir === "rtl" ? r.right - e.clientX : e.clientX - r.left) / r.height; ptr.y = 1 - (e.clientY - r.top) / r.height; ptr.live = true; if (still.matches) wake(); });
    area.addEventListener("pointerleave", () => { ptr.live = false; });
    new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) { last = performance.now(); wake(); } }).observe(canvas);
    new ResizeObserver(() => { size(); if (scene) { draw(); wake(); } }).observe(canvas);
    document.addEventListener("visibilitychange", () => { last = performance.now(); wake(); });

    const api = { look, S, show(name, instant) {
      const s = RL.scenes[name](RL.rng(name)); size();
      if (!scene || instant) { scene = s; if (s.size) s.size(S); fade = instant || !scene ? 1 : fade; } else next = s;
      wake();
    }, wake, frame(t) { S.dt = .016; for (let i = 0; i < t * 60; i++) { S.t += .016; frame(); scene.draw(S); } draw(); } };
    return api;
  };

  RL.shape = { LEAF, OVAL, RING, BOX, ROD, HEX, SHARD };
  RL.scenes = RL.scenes || {};
})();
