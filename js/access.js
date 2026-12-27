/* 借阅与权限。界面只通过这里取数据：
     RL.view(编号)        当前工牌能看到的字段和能做的动作。看不到的字段不返回。没有这份档案时返回 null。
     RL.list(科室)       全部卷，或某一科室的卷，都是 view。不传科室就是全部。
     RL.find(词, 上限)    查找，只按看得到的标题匹配，返回 view 的数组。
     RL.act(动作, 编号)   open 打开 / return 归还 / remind 催还 / ask 申请调阅。不允许时返回 false，什么也不改。
                         save 加书签，再调用一次就取消。它不在 view.actions 里，查得到的卷都能加。
     RL.note(编号, 文字)  写笔记，空文字就是删除。书签和笔记只属于当前工牌，不写进日志。
     RL.desk()           当前工牌自己的 { loans, saved, notes, read }，每条有 id，新的在前。题名和能否调阅仍从 view 取。
     RL.shift(时间)       某一时刻属于哪个班次。view 的 history 每条也带 shift。
     RL.onChange(fn)      任何状态变化（包括另一个标签页里的）之后都会调用。
   架外编号的卷用 RL.records.add([{ id, sec, year, pages, keeper, lv, title, rev, see, data }]) 登记，之后同样走 view。
   在 staff.js 之后加载。 */
(function () {
  "use strict";
  const RL = window.RL, S = RL.staff, R = RL.records, DAY = 864e5;

  /* 借阅记录 {rec, by, out, due, back}。records.js 里登记的是开站时的状况，之后的变动存在浏览器里 */
  const base = r => {
    if (!r.lent) return null; const [by, out] = r.lent;
    if (out) return { rec: r.id, by, out, due: null, back: null };
    return { rec: r.id, by, out: RL.day(S.st.start - 15 * DAY), due: RL.day(S.st.start - DAY), back: null };
  };
  const past = r => (r.back || []).map(([by, out, due, back]) => ({ rec: r.id, by, out, due, back }));
  const all = r => { const kept = S.st.loans.filter(l => l.rec === r.id), b = base(r); return [...past(r), ...(b && !kept.some(l => l.by === b.by && l.out === b.out) ? [b] : []), ...kept]; };
  const loan = RL.loan = r => all(r).find(l => !l.back) || null;
  const at = t => t ? `${RL.day(t)}, ${RL.clock(t)}` : null, stamp = () => at(Date.now());
  /* 班次：日班 07:00 至 19:00，夜班 19:00 至次日 07:00。跨午夜仍算开始那天的班。
     收毫秒时间，或 "1102.12.26, 00:12" 这样的字符串；返回 { id: "1102.12.25-N", date, night } */
  RL.shift = t => {
    const m = /^\d+\.(\d+)\.(\d+), (\d+):/.exec(typeof t === "string" ? t : at(t)); if (!m) return null;
    const [mo, d, h] = m.slice(1).map(Number), night = h < 7 || h >= 19, on = new Date(2001, mo - 1, d - (h < 7 ? 1 : 0)), date = RL.day(on.getTime());
    return { id: date + (night ? "-N" : "-D"), date, night };
  };
  RL.loansOf = id => R.all().map(loan).filter(l => l && l.by === id);
  RL.returnedToday = id => S.st.loans.filter(l => l.by === id && l.back && l.back.startsWith(RL.day(Date.now())));

  const own = id => `${S.st.badge}:${id}`;
  RL.view = id => {
    const r = R.get(R.norm(id) || id); if (!r || !S.me) return null;
    const l = loan(r), named = S.can(r, r) , req = S.asked(r), open = r.rev.map(v => S.can(r, v)), shut = open.indexOf(false);
    const v = {
      id: r.id, sec: r.sec, year: r.year, pages: r.pages, keeper: r.keeper, openOn: r.open || null,
      title: named ? r.title : null,
      loan: l && { by: l.by, out: l.out, due: l.due, late: !!l.due && RL.day(Date.now()) > l.due, mine: l.by === S.st.badge, reminded: S.st.done["back" + r.id] || null },
      history: all(r).filter(l => l.back).map(l => ({ by: l.by, out: l.out, due: l.due, back: l.back, shift: RL.shift(l.back) })),
      access: { read: shut < 0 ? "all" : open.includes(true) ? "some" : "none", rule: r.only ? "list" : "level", need: shut < 0 || r.only ? null : r.rev[shut].lv },
      request: req ? { to: req.to, state: req.state, reply: req.reply || null, asked: at(req.t), answered: at(req.rt) } : null,
      saved: !!S.st.saved[own(r.id)], note: (S.st.notes[own(r.id)] || {}).text || "",
      revs: null, see: named ? r.see : [], pub: named && r.pub || null, actions: []
    };
    if (l) v.actions.push(v.loan.mine ? "return" : v.loan.reminded ? null : "remind");
    else {
      v.revs = r.rev.map((x, i) => open[i] ? Object.assign({ n: i + 1, ok: true }, x) : { n: i + 1, ok: false, d: x.d, by: x.by, need: r.only ? null : x.lv });
      v.actions.push("open"); if (shut >= 0 && !req) v.actions.push("ask");
    }
    v.data = !l && v.access.read === "all" && r.data || null; /* 附件等，整卷可读时才给 */
    v.actions = v.actions.filter(Boolean); return v;
  };
  RL.list = sec => S.me ? [...R.extra(), ...R.all()].filter(r => !sec || r.sec === sec).map(r => RL.view(r.id)) : [];
  RL.find = (q, max = 8) => S.me ? R.find(q, max, S.title.bind(S)).map(r => RL.view(r.id)) : [];

  RL.act = (what, id) => {
    const v = RL.view(id); if (!v || what !== "save" && !v.actions.includes(what)) return false; const r = R.get(v.id), st = S.st;
    if (what === "save") { if (v.saved) delete st.saved[own(r.id)]; else st.saved[own(r.id)] = Date.now(); S.save(); S.emit(); }
    if (what === "return") { const l = loan(r), back = stamp(); if (st.loans.includes(l)) l.back = back; else st.loans.push(Object.assign({}, l, { back })); delete st.done["back" + r.id]; S.log([`returned ${r.id}`, `归还 ${r.id}`]); }
    if (what === "remind") { st.done["back" + r.id] = RL.clock(Date.now()); S.log([`asked for ${r.id} back`, `催还 ${r.id}`]); }
    if (what === "ask") S.ask(r);
    if (what === "open") { st.read.push({ id: r.id, b: st.badge, t: Date.now() }); if (st.read.length > 300) st.read.shift(); S.log([`opened ${r.id}`, `打开 ${r.id}`]); }
    return true;
  };
  RL.note = (id, text) => {
    const v = RL.view(id), s = String(text == null ? "" : text).trim(); if (!v) return false; if (s === v.note) return true;
    if (s) S.st.notes[own(v.id)] = { t: Date.now(), text: s }; else delete S.st.notes[own(v.id)];
    S.save(); S.emit(); return true;
  };
  RL.desk = () => {
    if (!S.me) return { loans: [], saved: [], notes: [], read: [] };
    const st = S.st, me = st.badge, today = RL.day(Date.now()), newest = (a, b) => b.t - a.t;
    const mine = o => Object.keys(o).filter(k => k.startsWith(own(""))).map(k => [k.slice(own("").length), o[k]]);
    return {
      loans: RL.loansOf(me).map(l => ({ id: l.rec, out: l.out, due: l.due, late: !!l.due && today > l.due })).sort((a, b) => b.out.localeCompare(a.out)),
      saved: mine(st.saved).map(([id, t]) => ({ id, t })).sort(newest),
      notes: mine(st.notes).map(([id, n]) => ({ id, t: n.t, text: n.text })).sort(newest),
      read: st.read.filter(x => x.b === me).map(x => ({ id: x.id, t: x.t })).reverse()
    };
  };
})();
