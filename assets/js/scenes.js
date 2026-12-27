/* 玻璃后面的东西。坐标：高为 1，宽为 S.A，原点在左下；depth 0 是贴在玻璃上，1 是最远。
   首页的温室和结构科的细胞用形状画，其余九科是画好的图，动的部分和灯光仍用形状画在图上。颜色小于 1 是遮住光，大于 1 是发光。 */
(function () {
  "use strict";
  const RL = window.RL, X = RL.scenes, { LEAF, OVAL, RING, BOX, ROD, HEX, SHARD } = RL.shape;
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), TAU = Math.PI * 2;
  const ease = (dt, tau) => 1 - Math.exp(-dt / tau), wrap = a => a - TAU * Math.round(a / TAU);

  /* ---------------------------------------------------------------- 植物 */
  function plant(R, spec, opt) {
    let stems = [], leaves = [], A = 1;
    function size(S) {
      A = S.A; stems = []; leaves = [];
      for (const [fx, y, len, rot, bend, depth, n, leaf] of spec) {
        const s = { x: fx * A, y, len, rot, bend, depth, ph: R() * TAU, lean: 0 };
        stems.push(s);
        for (let i = 0; i < n; i++) {
          const t = mix(.16, 1, i / (n - 1)), side = i === n - 1 ? 0 : i % 2 ? 1 : -1;
          leaves.push({ s, t, side, a: side * mix(1.05, .62, t) + (R() - .5) * .3, h: leaf * mix(1.05, .62, t) * mix(.85, 1.15, R()), w: mix(.3, .37, R()),
            z0: clamp(depth + (R() - .5) * .3, .06, 1), z: 1, r: 0, ph: R() * TAU, sp: mix(.5, .9, R()), b: (R() - .5) * .16 });
        }
      }
    }
    return { size, draw(S) {
      const T = S.t, p = S.ptr;
      /* 没有人在的时候，它自己沿着玻璃慢慢找 */
      const wx = A * (opt.wx + opt.wr * Math.sin(T * .13 + 1.2)), wy = .46 + .28 * Math.sin(T * .19 + .6);
      const gx = mix(wx, p.x, p.on), gy = mix(wy, p.y, p.on);
      for (const s of stems) {
        const want = clamp((gx - s.x) * .22, -.13, .13) * (s.y < .5 ? -1 : 1) * (1 - s.depth * .5);
        s.lean += (want - s.lean) * ease(S.dt, 1.6);
        s.r = s.rot + s.lean + Math.sin(T * .35 + s.ph) * .018;
        const sn = Math.sin(s.r), cs = Math.cos(s.r);
        s.sn = sn; s.cs = cs;
        S.add(ROD, s.x - sn * s.len / 2, s.y + cs * s.len / 2, .011 + .006 * (1 - s.depth), s.len, s.r, s.depth, mix(.85, .3, s.depth), [.5, .5, .38], s.bend);
      }
      for (const l of leaves) {
        const s = l.s, al = l.t * s.len, la = s.bend * s.len * l.t * l.t;
        const bx = s.x - s.sn * al + s.cs * la, by = s.y + s.cs * al + s.sn * la;
        const base = s.r - Math.atan(2 * s.bend * l.t) + l.a + Math.sin(T * l.sp + l.ph) * .035;
        const rot = base + l.r, cx = bx - Math.sin(rot) * l.h / 2, cy = by + Math.cos(rot) * l.h / 2;
        const d = Math.hypot(cx - gx, cy - gy), near = Math.exp(-((d / .19) ** 2)), pull = Math.exp(-((d / .42) ** 2));
        const zt = l.z0 > .86 ? l.z0 : l.z0 * (1 - .97 * near);
        l.z += (zt - l.z) * ease(S.dt, zt < l.z ? .75 : 2.2);
        const aim = wrap(Math.atan2(-(gx - bx), gy - by) - base);
        l.r += (clamp(aim, -.8, .8) * pull * .55 - l.r) * ease(S.dt, 1.3);
        const k = clamp(l.z, 0, 1), c = [mix(.40, .63, k), mix(.47, .645, k), mix(.30, .53, k)];
        S.add(LEAF, cx, cy, l.h * l.w, l.h, rot, k, mix(.93, .30, Math.sqrt(k)), c, l.b);
      }
    } };
  }
  X.greenhouse = R => plant(R, [
    [.60, -.08, .52, .10, .10, .97, 8, .22], [.78, -.10, .95, .16, -.10, .92, 11, .25], [.99, -.06, 1.0, .20, .08, .85, 11, .26],
    [.12, -.16, .34, -.12, -.1, 1, 6, .2], [.30, -.2, .34, .1, .1, 1, 6, .2],
    [.70, -.12, .82, .02, -.12, .55, 11, .24], [.90, -.12, .98, .24, .16, .42, 12, .25], [.83, 1.12, .52, 3.0, .12, .66, 8, .22], [1.0, 1.1, .6, 2.75, -.1, .4, 9, .23],
    [.78, -.14, .74, -.10, .14, .26, 10, .25], [.97, -.1, .78, .06, -.12, .16, 10, .27]
  ], { wx: .8, wr: .14 });
  /* ---------------------------------------------------------------- 画好的九科
     paint：art 图在哪个脚本；at 窗格比图窄时留哪一边；back 远景的模糊、发白、提亮；mid 远景里看得清的那一块（左、右、下、上，0 到 1）；
     tone 前景平时和贴实时的颜色、远景的颜色；rest 没有人的时候，哪里贴着玻璃。draw 里的坐标是图上的像素，见 frost.js 的 S.X、S.Y、S.Z */
  const shade = [.5, .45, .4];

  X.eco = () => ({ paint: { art: "eco", at: [0, .5], back: [.036, .42, 1.08], mid: [0, .56, .16, .7], tone: [.6, .8, .8], rest: S => [S.A * .52 + .07 * Math.sin(S.t * .23), .42 + .05 * Math.sin(S.t * .17 + 1)] },
    draw(S) {
      const wind = .012 * (Math.sin(S.t * .5) + .4 * Math.sin(S.t * 1.27)), root = [655, 1536];
      S.pic(0, { x: S.A * .9, y: -.3, h: 1.02, root, flip: -1, z: .5, bend: wind * 1.5 });               // 同一枝翻过来，再远远地站一次
      S.pic(0, { x: S.A * .83, y: -.13, h: .98, root, z: .15, bend: wind * 1.15, touch: 1 });
    } });

  /* 防卫科：侧门巡岗的瞬间。人留在窗格左侧，玻璃随光标变清楚。 */
  X.def = () => ({ paint: { art: "def", back: [.03, .3, 1.06], mid: [.15, .85, .3, .95], tone: [.75, 1, .8] }, draw(S) {
    // 以两脚之间的地面定位。窄窗不切掉后脚，宽窗避开左下角铭牌。
    const x = S.A * .31, y = Math.max(.17, S.Y(1250)), h = Math.min(.56 * S.Z, .62, 1.3 * S.A), root = [350, 1506];
    S.pic(0, { x, y, h, root, turn: -1, z: .8, alpha: .17, veil: .4 });
    // 以后脚尖为投影支点。门外右上方的光把影子投向室内左前方。
    const toe = x - (350 - 170) * h / 1536;
    S.pic(0, { x: toe, y, h, root: [170, 1506], z: .31, veil: .20, touch: 1, cast: [-.58, -.245, .075, .58] });
    S.add(OVAL, x - .033 * h, y + .002 * h, .44 * h, .066 * h, .07, .29, .39, shade);
    S.add(OVAL, toe, y, .132 * h, .027 * h, 0, .092, .86, shade);
    S.add(OVAL, x + .116 * h, y + .016 * h, .158 * h, .032 * h, .075, .17, .61, shade);
  } });

  /* 人力资源考察科：三个人等着，光标到谁跟前，谁靠过来。钟走的是现在的时间 */
  X.hri = () => { const z = [.4, .44, .4], who = [[0, 328, 170], [328, 676, 512], [676, 1024, 858]]; return { paint: { art: "hri", back: [.03, .3, 1.02], mid: [.5, .95, .6, .95], tone: [1, 1, .8] }, draw(S) {
    const k = Math.min(1, S.W * .985);
    who.forEach(([l, r, c], i) => {
      const x = S.X(512 + (c - 512) * k), n = Math.exp(-(((S.ptr.x - x) / .13) ** 2)) * S.ptr.on; z[i] += (mix(.42 + .04 * Math.sin(S.t * .4 + i * 2), .05, n) - z[i]) * ease(S.dt, 1.2);
      const near = 1 - z[i] / .42; S.add(OVAL, x, S.Y(1392), .24 * k, .035, 0, .5, .4, shade);
      S.pic(0, { x, y: S.Y(1395 + 30 * near), h: k * S.Z * (1 + .07 * near), root: [c, 1205], crop: [l, 0, r, 1536], z: z[i], veil: .42 });
    });
    const d = new Date(), s = d.getSeconds() + clamp(d.getMilliseconds() / 120, 0, 1), m = d.getMinutes() + s / 60, x = S.X(770), y = S.Y(330), R = .047 * S.Z, ink = [.3, .28, .26];
    const hand = (turn, len, w, col) => { const a = turn * TAU; S.add(ROD, x + Math.sin(a) * len * R * .5, y + Math.cos(a) * len * R * .5, w, len * R, -a, .07, .9, col); };
    S.add(OVAL, x, y, R * 2, R * 2, 0, .1, .9, [1.14, 1.14, 1.13]); S.add(RING, x, y, R * 2, R * .16, 0, .1, .85, ink);
    hand((d.getHours() + m / 60) / 12, .52, .0085, ink); hand(m / 60, .78, .006, ink); hand(s / 60, .82, .0032, [.75, .36, .16]);
  } }; };

  /* 商务科：会议室在百叶窗后面，光标往上，叶片张开 */
  X.bsn = () => { let o = .5; return { paint: { art: "bsn", at: [.66, .5], back: [.026, .16, 1.04], mid: [.42, .96, .1, .86], tone: [1, 1, .85] }, draw(S) {
    const A = S.A; o += (mix(.56 + .1 * Math.sin(S.t * .3), clamp(1 - S.ptr.y, 0, 1), S.ptr.on) - o) * ease(S.dt, .6);
    const h = mix(.004, .041, o); for (let i = 0; i < 24; i++) S.add(BOX, A * .5, .022 + i * .0425, A * 1.1, h, 0, .035, .74, [.52, .48, .43]);
    for (const x of [.2, .8]) S.add(BOX, A * x, .5, .006, 1.1, 0, .03, .8, [.4, .37, .33]);
  } }; };

  /* 总辖构件科：从对面楼看过去。灯亮不亮，跟员工在内网里留下的一样 */
  const lampOn = () => { try { return JSON.parse(localStorage.getItem("rl3-staff") || "{}").lamp !== false; } catch { return true; } };
  X.ctrl = () => { let side = 0; const lit = lampOn(); return { paint: { art: "ctrl", back: [.03, .26, 1.12], mid: [.3, .78, .2, .7], tone: [.8, 1, .8] }, draw(S) {
    side += ((S.ptr.on > .1 ? clamp(S.ptr.x / S.A * 2 - 1, -1, 1) : .5 * Math.sin(S.t * .16)) - side) * ease(S.dt, 1.5);
    const h = 1.2 * S.Z, x0 = S.X(600) - .02 * side, y0 = S.Y(968), at = (x, y) => [x0 + (x - 512) / 1536 * h, y0 - (y - 1010) / 1536 * h];   // 桌子近、椅子远，换个角度看会错开
    S.pic(0, { x: x0, y: y0, h, root: [512, 1010], z: .16, touch: 1, veil: .6 });
    if (lit) {
      S.add(OVAL, ...at(530, 900), .66, .6, 0, 1, .9, [1.17, 1.08, .86]); S.add(OVAL, ...at(528, 890), .15, .3, -.42, .7, .8, [1.3, 1.17, .9]);
      S.add(OVAL, ...at(478, 1012), .4, .045, 0, .22, .8, [1.5, 1.32, .98]); S.add(OVAL, ...at(580, 757), .085, .026, -.24, .06, .95, [2.6, 2.2, 1.5]);
    }
  } }; };

  /* 能量科：电从顶上的金属环里跳出来，落到光标那里 */
  X.nrg = () => ({ paint: { art: "nrg", back: [.034, .1, .93], mid: [.1, .9, .3, .95], tone: [.8, 1, .8], rest: S => [S.A * .5 + .1 * Math.sin(S.t * .21), .42 + .16 * Math.sin(S.t * .16)] }, draw(S) {
    const T = S.t, h = .8 * S.Z, u = h / 1536, x0 = S.X(512), y0 = S.Y(1445), cy = y0 + (1513 - 155) * u, on = S.ptr.on;
    S.pic(0, { x: x0, y: y0, h, root: [512, 1513], z: .17, touch: 1, veil: .3 });
    S.add(OVAL, x0, y0 + .006, .46, .05, 0, .5, .5, shade);
    for (let i = 0; i < 3; i++) { const k = (T * .22 + i / 3) % 1; S.add(OVAL, x0, y0 + mix(230, 1180, k) * u, .34, .1, 0, .6, .6 * Math.sin(k * Math.PI), [1.32, 1.18, .88]); }
    const beat = Math.floor(T * 14), rnd = n => { const q = Math.sin(beat * 12.9898 + n * 78.233) * 43758.5453; return q - Math.floor(q) - .5; };
    const tx = mix(x0 + (.22 + .05 * Math.sin(T * .9)) * (Math.sin(T * .37) < 0 ? -1 : 1), S.ptr.x, on), ty = mix(cy - .24 + .1 * Math.sin(T * .63), S.ptr.y, on), a = Math.atan2(ty - cy, tx - x0), sx = x0 + Math.cos(a) * 300 * u, sy = cy + Math.sin(a) * 82 * u;
    const bolt = (n, x1, y1, x2, y2, wide, dens) => {                                                    // 对折四次，每次往旁边偏一点
      let P = [[x1, y1], [x2, y2]];
      for (let r = .42, q = 0; q < 4; q++, r *= .92) P = P.flatMap((a, i) => { const b = P[i + 1]; if (!b) return [a]; const o = rnd(n + q * 17 + i) * r; return [a, [(a[0] + b[0]) / 2 - (b[1] - a[1]) * o, (a[1] + b[1]) / 2 + (b[0] - a[0]) * o]]; });
      for (let i = 0; i < 16; i++) { const [ax, ay] = P[i], [cx, cy] = P[i + 1], L = Math.hypot(cx - ax, cy - ay), r = Math.atan2(ax - cx, cy - ay), z = mix(.12, .02, i / 16 * on);
        S.add(ROD, (ax + cx) / 2, (ay + cy) / 2, wide * 5, L + wide * 4, r, .4, dens * .5, [1.35, 1.27, 1.12]); S.add(ROD, (ax + cx) / 2, (ay + cy) / 2, wide, L + wide, r, z, dens, [4, 4.3, 5.2]); }
      return P;
    };
    const fire = mix(.5 + .5 * Math.sin(T * 1.7) > .35 ? 1 : 0, 1, on);
    S.add(OVAL, x0, cy, .5, .22, 0, .8, .5 + .25 * fire + .2 * rnd(3), [1.2, 1.15, .98]);
    if (fire) { const P = bolt(1, sx, sy, tx, ty, .0042, .95), [fx, fy] = P[9], [gx, gy] = P[13]; bolt(90, fx, fy, gx + (gy - fy) * .9 * Math.sign(rnd(7)), gy + (fx - gx) * .9 * Math.sign(rnd(7)), .0024, .7); S.add(OVAL, tx, ty, .15, .15, 0, .7, .8, [1.3, 1.24, 1.1]); }
  } });

  /* ---------------------------------------------------------------- 结构科：细胞 */
  X.stru = R => { const seed = Array.from({ length: 80 }, () => [R(), R() * TAU, .15 + R() * .2]); const z = new Float32Array(80).fill(1);
    return { draw(S) { const A = S.A, s = .185, dx = s * .9, dy = s * .8; let i = 0; const drift = (S.t * .008) % (dy * 2);
      for (let r = -1; r < 9; r++) for (let c = -1; c < Math.ceil(A / dx) + 1 && i < 80; c++, i++) {
        const q = seed[i], x = c * dx + (r & 1 ? dx / 2 : 0) + .02, y = r * dy - drift + .02, d = Math.hypot(x - mix(A * .5, S.ptr.x, S.ptr.on), y - mix(.5 + .3 * Math.sin(S.t * .2), S.ptr.y, S.ptr.on));
        const zt = mix(.52 + .4 * Math.sin(S.t * q[2] + q[1]), .02, Math.exp(-((d / .2) ** 2))); z[i] += (zt - z[i]) * ease(S.dt, .8);
        const k = clamp(z[i], 0, 1); S.add(HEX, x, y, s * .86, s * .86, 0, k, mix(.55, .32, k), [.55, .5, .46]); S.add(OVAL, x + .012 * Math.sin(q[1] + S.t * .3), y + .012 * Math.cos(q[1]), s * .3, s * .26, q[1], k, .7, [.42, .36, .33]);
      } } }; };

  /* 源石技艺应用科：光从底下来，慢慢地一明一暗 */
  X.orig = () => ({ paint: { art: "orig", back: [.026, .2, 1.05], mid: [.1, .9, .05, .6], tone: [.8, 1, .85], rest: S => [S.A * .5 + .08 * Math.sin(S.t * .23), .52 + .12 * Math.sin(S.t * .17 + 1)] }, draw(S) {
    const breath = .5 + .5 * Math.sin(S.t * .6), h = .7 * S.Z * (1 + .012 * Math.sin(S.t * .3)), x = S.X(512), y = S.Y(1322);
    S.pic(0, { x, y, h, root: [512, 1508], z: .24, end: .3, touch: 1, veil: .7 });
    S.add(OVAL, x, y + .02, .74, .5, 0, 1, .4 + .5 * breath, [1.13, 1.05, .9]); S.add(OVAL, x, y + .06, .2, .16, 0, .6, .15 + .4 * breath, [1.4, 1.2, .85]);
  } });

  /* 科学考察科：外面在下雪。光标过来，风就大一些 */
  X.scien = R => { const snow = Array.from({ length: 120 }, () => [R(), R(), R(), R()]); let turn = 0, wind = 0, gust = 0, flap = 0; return { paint: { art: "scien", back: [.024, .16, 1], mid: [0, 1, .3, .8], tone: [.8, 1, .85] }, draw(S) {
    const T = S.t, h = .78 * S.Z, u = h / 1536, x0 = S.X(545), y0 = S.Y(1405), x = x0, y = y0 + (1490 - 62) * u, ink = [.47, .46, .47];
    gust += ((.5 + .5 * Math.sin(T * .31)) * .5 + S.ptr.on - gust) * ease(S.dt, 1.2); turn += S.dt * (1.3 + 3.4 * gust); wind += S.dt * (.05 + .1 * gust);
    S.pic(0, { x: x0, y: y0, h, root: [512, 1490], z: .12, touch: 1, veil: .2 }); S.add(OVAL, x0, y0 + .015, .34, .035, 0, .5, .4, [.62, .64, .7]);
    for (let i = 0; i < 3; i++) { const q = turn + i * TAU / 3, dx = Math.cos(q) * .068, near = Math.sin(q); S.add(ROD, x + dx / 2, y, .0075, Math.abs(dx) + .004, 1.5708, .1, .8, ink); const d = .03 + .004 * near; S.add(OVAL, x + dx, y - .004, d, d, 0, .1 - .05 * near, .8, ink); S.add(OVAL, x + dx - .006 * Math.sin(q), y - .001, d * .5, d * .55, 0, .1, .5, [1.5, 1.5, 1.5]); }
    S.add(ROD, x, y + .004, .012, .026, 0, .12, .85, ink);
    flap += S.dt * (3 + 5 * gust); const len = .12, curl = .1 * Math.sin(flap) + .16 * (1 - clamp(gust, 0, 1)), r = -1.5708 - .05 * Math.sin(flap - .9) - .12 * (1 - clamp(gust, 0, 1));   // 小旗：一头拴在杆上
    S.add(BOX, x + .01 - Math.sin(r) * len / 2, y - 330 * u + Math.cos(r) * len / 2, .05, len, r, .1, .92, [.88, .45, .19], curl);
    for (const f of snow) { const far = f[2], X0 = (f[0] + wind * (1.5 - far)) % 1, Y0 = (f[1] + T * (.04 + .07 * (1 - far))) % 1, d = mix(.02, .007, far);
      S.add(OVAL, X0 * S.A * 1.1 - .03 + .012 * Math.sin(T + f[3] * 9), 1.04 - Y0 * 1.08, d, d, 0, mix(.12, .04, far), mix(.75, .55, far), [1.5, 1.5, 1.52]); }
  } }; };

  /* 工程科：机械臂。肩、肘、腕三处关节，夹爪始终朝下，尖端去找光标 */
  X.eng = () => { let ax = null, ay = 0, lean = 0, grip = 0, side = 1; return { paint: { art: "eng", back: [.036, .1, .93], mid: [.45, 1, .1, .4], tone: [1, 1, .8] }, draw(S) {
    const T = S.t, u = S.Z / 1536, k1 = .56, k2 = .5, L1 = 1008 * k1 * u, L2 = 1070 * k2 * u, tip = 243 * k2 * u, bx = Math.max(S.X(262), .15), by = S.Y(1372) + (1318 - 562) * .345 * u, w = T * .45, on = S.ptr.on;
    const tx = mix(S.X(690 + 190 * Math.sin(w)), S.ptr.x, on), ty = mix(S.Y(930 - 190 * Math.sin(w * 2)), S.ptr.y, on) + tip; if (ax === null) { ax = tx; ay = ty; }
    const vx = (tx - ax) * ease(S.dt, .5); ax += vx; ay += (Math.max(ty, S.Y(1330) + tip) - ay) * ease(S.dt, .5); lean += (clamp(vx / (S.dt || 1) * .35, -.3, .3) - lean) * ease(S.dt, .3);
    const dx = ax - bx, dy = ay - by, D = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + .12 * S.Z, (L1 + L2) * .995), th = Math.atan2(dy, dx), a = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
    side += ((bx + Math.cos(th + a) * L1 < (side < 0 ? .06 : .02) ? -1 : 1) - side) * ease(S.dt, .22);                     // 肘部要伸出画面时，换到另一边
    const ex = bx + Math.cos(th + a * side) * L1, ey = by + Math.sin(th + a * side) * L1, hx = mix(ex + Math.cos(th) * L2, bx + Math.cos(th) * D, Math.abs(side)), hy = mix(ey + Math.sin(th) * L2, by + Math.sin(th) * D, Math.abs(side)), z = .13, zh = mix(.12, .02, on), veil = .3;
    S.add(OVAL, bx, S.Y(1372), .36 * S.Z, .035, 0, .4, .5, shade);
    S.pic(0, { x: bx, y: by, h: .345 * S.Z, root: [510, 562], z, veil });
    S.pic(1, { x: bx, y: by, h: k1 * S.Z, root: [510, 1257], rot: Math.atan2(-(ex - bx), ey - by), z, veil });
    const rot = Math.PI + lean, c = Math.cos(rot), s = Math.sin(rot), part = (px, py) => { const X = (px - 512) * k2 * u, Y = (288 - py) * k2 * u; return { x: hx + X * c - Y * s, y: hy + X * s + Y * c }; };
    grip += ((on ? .5 + .5 * Math.sin(T * 1.4) : .5 + .5 * Math.sin(w * 2)) - grip) * ease(S.dt, .3); const open = mix(-.09, .07, grip), H = k2 * S.Z;
    S.pic(3, { ...part(512, 288), h: H, root: [512, 288], crop: [430, 150, 594, 300], rot, z: zh, veil });
    S.pic(3, { ...part(475, 183), h: H, root: [475, 183], crop: [430, 0, 512, 206], rot: rot + open, z: zh, veil });
    S.pic(3, { ...part(549, 183), h: H, root: [549, 183], crop: [512, 0, 594, 206], rot: rot - open, z: zh, veil });
    S.pic(2, { x: ex, y: ey, h: H, root: [512, 1358], rot: Math.atan2(-(hx - ex), hy - ey), z, end: zh, veil });
  } }; };
})();
