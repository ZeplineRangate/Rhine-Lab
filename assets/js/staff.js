/* 内网外壳：工牌、权限、调阅申请、操作日志、灯光。状态存在 localStorage，各页共用。语言由 boot.js 定好，进页面后不再变。 */
(function () {
  "use strict";
  const RL = window.RL, UP = /\/staff\/archive\/[^/]*$/.test(location.pathname) ? "../" : "", root = document.documentElement, KEY = "rl3-staff", $ = s => document.querySelector(s);
  const L = RL.L = p => typeof p === "string" ? p : p[root.dataset.lang === "zh" ? 1 : 0];
  const esc = RL.esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fresh = () => ({ badge: null, log: [], req: [], grant: {}, done: {}, used: [], read: [], saved: {}, notes: {}, dwell: {}, loans: [], start: Date.now(), lamp: true });
  let st; const load = () => { try { st = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { st = fresh(); } };
  load(); /* start 决定借出日和应还日，第一次打开时就要存下 */
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} }; save();
  const subs = []; RL.onChange = f => { subs.push(f); f(); }; const emit = () => subs.forEach(f => f());

  /* 泰拉历 1102 年，月日和钟点跟着本机走。档案里最晚的日期是 1102 年 2 月，所以一、二月算作次年 */
  const two = n => String(n).padStart(2, "0"), YEAR = d => d.getMonth() < 2 ? 1103 : 1102;
  RL.clock = (t, sec) => { const d = new Date(t); return `${two(d.getHours())}:${two(d.getMinutes())}${sec ? ":" + two(d.getSeconds()) : ""}`; };
  RL.day = t => { const d = new Date(t); return `${YEAR(d)}.${two(d.getMonth() + 1)}.${two(d.getDate())}`; };
  RL.longDay = () => { const d = new Date(); return root.dataset.lang === "zh" ? `${d.getMonth() + 1} 月 ${d.getDate()} 日，星期${"日一二三四五六"[d.getDay()]}` : `${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getDay()]}, ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][d.getMonth()]} ${d.getDate()}`; };
  RL.year = () => YEAR(new Date());
  RL.when = at => { if (at === "now") return L(["now", "现在"]); if (at[0] !== "@") return at; const [h, m] = at.slice(1).split(":"), d = new Date(), t = new Date(d); t.setHours(+h, +m, 0, 0); if (t > d) t.setDate(t.getDate() - 1); return `${RL.day(t)}, ${RL.clock(t)}`; };

  const S = RL.staff = {
    get st() { return st; }, save, emit,
    get me() { return st.badge && RL.person(st.badge); },
    level(rec) { const p = this.me; return p ? Math.min(5, p.lv + (p.sec === rec.sec ? 1 : 0)) : 0; },
    can(rec, rev) { if (rec.only) return rec.only.includes(st.badge) || !!st.grant[`${st.badge}:${rec.id}`]; return this.level(rec) >= rev.lv || !!st.grant[`${st.badge}:${rec.id}`]; },
    title(rec) { return this.can(rec, rec) ? rec.title : ["Title withheld", "题名不公开"]; },
    log(m, extra) { st.log.push(Object.assign({ t: Date.now(), b: st.badge, m }, extra)); if (st.log.length > 400) st.log.shift(); save(); emit(); },
    signIn(id) { st.badge = id; st.since = Date.now(); if (!st.used.includes(id)) st.used.push(id); S.log(["signed in, front desk terminal", "登录，前台终端"]); },
    signOut() { S.log(["signed out", "退出登录"]); st.badge = null; save(); location.href = UP + "index.html"; },
    asked(rec) { return st.req.find(r => r.rec === rec.id && r.by === st.badge); },
    ask(rec) {
      if (S.asked(rec)) return; const k = RL.person(rec.keeper);
      st.req.push({ rec: rec.id, by: st.badge, to: rec.keeper, state: "sent", t: Date.now(), due: k.reply ? Date.now() + 4500 + Math.random() * 4000 : 0 });
      S.log([`asked ${k.name[0]} for access to ${rec.id}`, `向${k.name[1]}申请调阅 ${rec.id}`]);
    },
    answer(r, ok, text) {
      r.state = ok ? "granted" : "refused"; r.reply = text; r.rt = Date.now(); r.due = 0; if (ok) st.grant[`${r.by}:${r.rec}`] = 1;
      const k = RL.person(r.to); st.log.push({ t: Date.now(), b: r.to, m: ok ? [`granted ${r.by} access to ${r.rec}`, `批准 ${r.by} 调阅 ${r.rec}`] : [`refused ${r.by} access to ${r.rec}`, `拒绝 ${r.by} 调阅 ${r.rec}`] });
      save(); emit(); if (r.by === st.badge && text && RL.viewing !== r.rec) toast(k, text);
    },
    reset() { st = fresh(); save(); location.href = UP + "index.html"; }
  };
  setInterval(() => { const r = st.req.find(r => r.state === "sent" && r.due && r.due < Date.now()); if (r) { const k = RL.person(r.to); S.answer(r, k.reply[0], k.reply[1]); } }, 700);

  /* 用的是别人的卡：防卫科看得见 */
  const NOTE = { "0005": ["That one belongs in the tray. Put it back when you are finished.", "那张卡是托盘里的。用完请放回去。"], "0001": ["If you came for the roof, it is locked.", "如果你是为楼顶来的，门锁着。"] };
  RL.say = (id, text, log) => { if (log) { st.log.push({ t: Date.now(), b: id, m: log }); save(); emit(); } toast(RL.person(id), text); };
  setInterval(() => { const k = "watch" + st.badge; if (NOTE[st.badge] && !st.done[k] && Date.now() - (st.since || 0) > 24000) { st.done[k] = 1; RL.say("0061", NOTE[st.badge], [`looked at camera 1, badge ${st.badge}`, `查看了一号镜头，工牌 ${st.badge}`]); } }, 1500);
  // Another tab may have signed out or changed badge. Discard the previous reader's private UI.
  function syncStaff() {
    const old = st.badge;
    load();
    if ($("#chip") && (st.badge !== old || !S.me)) {
      document.body.hidden = true;
      location.reload();
      return;
    }
    emit();
  }
  addEventListener("storage", e => { if (e.key === KEY || e.key === null) syncStaff(); });
  addEventListener("pageshow", e => { if (e.persisted && $("#chip") && !UP) syncStaff(); });

  let tt; function toast(k, text) {
    const t = $("#toast"); if (!t) return;
    const name = k.name[0] === "Name on request" ? RL.sections.find(s => s.code === k.sec).name : k.name;
    t.innerHTML = `<b>${k.id}</b><span>${esc(L(name))}</span><p>${esc(L(text))}</p>`; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 7000);
  }

  /* 灯光 */
  const lights = []; RL.onLights = f => lights.push(f);
  const sw = $("#lights");
  const paint = () => { if (sw) sw.setAttribute("aria-checked", root.dataset.lights === "on"); };
  function setLights(v) {
    try { localStorage.setItem("rl3-lights", v); } catch {}
    const go = () => { root.dataset.lights = v; paint(); };
    if (lights.length) { go(); lights.forEach(f => f(v === "on")); }
    else if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(go); else go();
  }
  if (sw) sw.addEventListener("click", () => setLights(root.dataset.lights === "on" ? "off" : "on")); paint();

  /* 工牌的正面，人员页用 */
  const KIND = { research: ["Research", "研究"], medical: ["Medical", "医疗"], security: ["Security", "安保"], civil: ["Staff", "文职"] };
  /* 证件照。没有照片的画指纹，放进页面后调 RL.prints(容器) */
  RL.face = p => { const f = RL.photos.find(f => f.startsWith(p.id + ".")); return f ? `<img src="${UP}../assets/people/${f}" width="720" height="960" alt="">` : `<canvas width="360" height="480" data-print="${p.id}"></canvas>`; };
  RL.badge = p => { const s = RL.sections.find(x => x.code === p.sec);
    return `<div class="badge k-${p.kind}"><div class="ph">${RL.face(p)}</div><div class="bd"><p class="org"><img class="k" src="${UP}../assets/brand/logo-ink.png" width="66" height="38" alt="Rhine Lab"><img class="w" src="${UP}../assets/brand/logo-white.png" width="66" height="38" alt="Rhine Lab"><span>${esc(L(KIND[p.kind]))}</span></p><p class="nm">${esc(L(p.name))}</p><p class="rl">${esc(L(p.role))}<br>${esc(L(s.name))}</p><p class="no">${p.id}</p></div></div>`; };
  RL.prints = el => el.querySelectorAll("canvas[data-print]").forEach(c => RL.print(c, c.dataset.print));

  /* 页眉右侧、日志条 */
  const who = b => b || L(["none", "无"]);
  if ($("#chip")) {
    if (!S.me) { location.replace(UP + "index.html?next=" + encodeURIComponent((UP ? "archive/" : "") + location.pathname.split("/").pop() + location.hash)); return; }
    RL.onChange(() => { if (S.me) RL.workspace.account(S.me); });
    if ($("#out")) $("#out").addEventListener("click", S.signOut);
    const strip = $("#strip"), body = $("#logbody");
    RL.onChange(() => {
      const e = st.log[st.log.length - 1];
      strip.innerHTML = e ? `<span class="num">${RL.clock(e.t, true)}</span><span class="num">${who(e.b)}</span><span>${esc(L(e.m))}</span><b>${L([`Log, ${st.log.length} ${st.log.length === 1 ? "entry" : "entries"}`, `日志，${st.log.length} 条`])}</b>` : "";
      body.innerHTML = [...st.log].reverse().map(e => `<tr><td class="num">${RL.day(e.t)} ${RL.clock(e.t, true)}</td><td class="num">${who(e.b)}</td><td>${esc(L(e.m))}</td></tr>`).join("");
    });
    strip.addEventListener("click", () => { const on = $("#log").classList.toggle("on"); strip.setAttribute("aria-expanded", on); });
    $("#wipe").addEventListener("click", S.reset);
  }
  /* 切到后台标签页等情况下浏览器会中止页间过渡，这不是错误 */
  for (const k of ["pageswap", "pagereveal"]) addEventListener(k, e => { const v = e.viewTransition; if (v) for (const p of ["ready", "finished", "updateCallbackDone"]) if (v[p]) v[p].catch(() => {}); });
  document.addEventListener("DOMContentLoaded", () => {
    document.title = $("title").dataset[root.dataset.lang];
    document.querySelectorAll("[data-ph]").forEach(n => n.placeholder = L(n.dataset.ph.split("|")));
    emit();
  });
})();
