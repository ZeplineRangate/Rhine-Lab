/* 今日：时刻、通知、等你处理的事、点名。等你处理的事取决于用的是谁的工牌。 */
(function () {
  "use strict";
  const RL = window.RL, S = RL.staff, L = RL.L, esc = RL.esc, $ = s => document.querySelector(s); if (!S.me) return;
  const NOTICES = [
    ["RL", ["Archive transfer", "补充卷移交"], ["The old archive terminal has been decommissioned. All 15 supplemental files are now in the register under their original numbers.", "旧档案终端已停用。15 份补充卷已移入登记簿，原卷号不变。"], "RL-BR-019", "select"],
    ["DEF", ["Badge count", "工牌清点"], ["Two badges of people who no longer work here still open doors. If someone hands one in, do not try it. Put it in the tray at the front desk.", "有两张已离岗人员的工牌仍能开门。如果有人把它们交给你，不要试用，放进前台的托盘。"]],
    ["ECO", ["Greenhouse 2, night lamps", "二号温室夜灯"], ["Please leave the lamps on the street side on. When they are off it leans toward the corridor, and the night staff have asked us not to let it do that.", "临街一侧的灯请不要关。灯一关它就往走廊这边靠，夜班的同事说不想再看到这样。"]],
    ["STRU", ["Letters for Dr. Parvis", "寄给帕尔维斯的信"], ["Eleven this month. Bring them to 12.01 and stop signing for them.", "本月十一封。请送到 12.01 室，不要再替他签收了。"]],
    ["CTRL", ["Roof closed after dark", "天黑后楼顶关闭"], ["The booking sheet for the telescope has been taken down. It was still full.", "望远镜的预约表已经撤下。撤下时，上面仍然是满的。"]],
    ["ENG", ["Elevator 3", "三号电梯"], ["It still goes to level 19 when nobody has called it. Inspected twice, no fault. You can use it. It will stop where you ask.", "还是会在没人呼叫的时候去十九层。查过两次，没有故障。可以照常乘坐，你按几层它就停几层。"], "DEF-119"],
    ["BSN", ["Word list for 1102", "1102 年用词表"], ["Participant, not subject. Ended, not stopped. The full list is in the archive.", "写“参与者”，不写“受试者”。写“结束”，不写“中止”。全表在档案库。"], "BSN-058"],
    ["SCIEN", ["Mail from the north", "北方来的邮件"], ["Nine days late. The postcards are on the board on level 16. The box in cold room 2 marked STILL GROWING stays shut.", "迟了九天。明信片贴在十六层公告板上。二号冷库里那只写着“仍在生长”的箱子，不要打开。"]],
    ["HRI", ["Interviews without notice", "不事先通知的面谈"], ["This quarter’s have been moved to next week. Please do not tell anyone.", "本季度的改到下周。请勿转告。"]],
    ["NRG", ["Stores count", "库房清点"], ["Four crates from Site 359 are not on the list. If they are on your floor, call level 8. Do not move them.", "三五九号基地运回的箱子，有四箱对不上清单。如果在你那一层，请打给八层，不要搬动。"], "NRG-061"],
    ["ORIG", ["Quiet room", "静室"], ["Booked by volunteers until the end of the month. Staff who need silence can use the archive.", "本月都订给志愿者了。想安静一会儿的同事可以去档案库。"]]
  ];
  const FOOD = [["Bread, soup, whatever is left", "面包、汤，还有剩下的"], ["Potato stew", "土豆炖菜"], ["Noodles, Engineering first", "面条，工程科先吃"], ["Fish, not from our tanks", "鱼，不是我们水箱里的"], ["Pie, school visit at 10:30", "馅饼，10:30 有学校来访"], ["Salad from Greenhouse 1", "一号温室的沙拉"], ["Pancakes until noon", "煎饼，供应到中午"]];
  const ROLL = [["CTRL", 8, 7], ["SCIEN", 3, 3], ["ECO", 12, 13], ["STRU", 9, 9], ["ORIG", 6, 6], ["NRG", 11, 11], ["ENG", 14, 14], ["HRI", 2, 2], ["BSN", 1, 1], ["DEF", 10, 10]];
  const HOURS = [[7, ["Lights on", "开灯"]], [12, ["Canteen opens", "食堂开饭"]], [19, ["Lights off", "关灯"]], [22, ["Roll call", "点名"]]];
  const pct = h => `${(h / 24 * 100).toFixed(3)}%`, hm = h => `${String(h).padStart(2, "0")}:00`;

  function top() {
    const d = new Date(), h = d.getHours(); $("#date").textContent = RL.longDay();
    $("#shift").innerHTML = `<dt>${L(["Shift", "班次"])}</dt><dd>${h >= 7 && h < 19 ? L(["Day, 07:00 to 19:00", "日班，07:00 至 19:00"]) : L(["Night, 19:00 to 07:00", "夜班，19:00 至次日 07:00"])}</dd><dt>${L(["Canteen", "食堂"])}</dt><dd>${esc(L(FOOD[d.getDay()]))}</dd>`;
    const t = h + d.getMinutes() / 60;
    $("#hours").innerHTML = `<div class="band"></div>` + HOURS.map(([h, s]) => `<p class="e" style="left:${pct(h)}"><b>${hm(h)}</b>${esc(L(s))}</p>`).join("") +
      [0, 3, 6, 9, 12, 15, 18, 21, 24].filter(x => Math.abs(x - t) > .75).map(x => `<span class="h${x === 24 ? " z" : ""}" style="left:${pct(x)}">${x}</span>`).join("") + `<div class="now" style="left:${pct(t)}"><b>${RL.clock(d)}</b></div>`;
  }
  setInterval(top, 20000);

  const act = (label, fn, alt) => ({ label, fn, alt });
  function tasks() {
    const st = S.st, me = st.badge, list = [], done = k => st.done[me + k];
    const mark = (k, text, log) => { st.done[me + k] = text; S.log(log); };
    const waiting = st.req.filter(r => r.to === me && r.state === "sent");
    waiting.forEach(r => list.push({ t: [`${r.by} asks to read ${r.rec}`, `${r.by} 申请调阅 ${r.rec}`], b: (RL.view(r.rec) || {}).title || ["Title withheld", "题名不公开"], a: [act(["Approve", "批准"], () => S.answer(r, true)), act(["Refuse", "拒绝"], () => S.answer(r, false), 1)] }));
    RL.returnedToday(me).forEach(l => list.push({ t: [`${l.rec} is back on the rack`, `${l.rec} 已放回架上`], b: [`Returned ${l.back.split(", ")[1]}.`, `归还时间 ${l.back.split(", ")[1]}。`] }));
    RL.loansOf(me).forEach(l => list.push({ t: [`${l.rec} is still on your desk`, `${l.rec} 还在你桌上`], b: l.due ? [`Due back ${l.due}.`, `应还日期：${l.due}。`] : [`Borrowed ${l.out}.`, `借出日期：${l.out}。`], link: l.rec, go: ["Show it in the register", "在登记簿里查看"], a: [act(["Put it back", "放回去"], () => RL.act("return", l.rec))] }));
    if (me === "4127") {
      list.push(done("lean") ? { t: ["Greenhouse 2, reading entered", "二号温室，读数已录入"], b: done("lean"), link: "ECO-031" } : { t: ["Greenhouse 2, reading", "二号温室，读数"], b: ["Which way is it leaning?", "它现在往哪边靠？"], a: [["Street", "街道"], ["Corridor", "走廊"], ["Me", "我"]].map(o => act(o, () => { st.lean = { d: RL.day(Date.now()), t: Date.now(), o }; mark("lean", [`Leaning toward: ${o[0].toLowerCase()}. Added to ECO-031.`, `朝向：${o[1]}。已写入 ECO-031。`], [`entered a reading in ECO-031: ${o[0].toLowerCase()}`, `在 ECO-031 录入读数：${o[1]}`]); }, 1)) });
      list.push(done("drill") ? { t: ["Fire drill, signed", "消防演习，已签字"], b: done("drill") } : { t: ["Fire drill, Thursday 14:00", "消防演习，周四 14:00"], b: ["The building has to be empty in eleven minutes.", "整栋楼要在十一分钟内清空。"], a: [act(["Sign", "签字"], () => mark("drill", ["You know the way.", "你知道怎么走。"], ["signed for the fire drill", "签收消防演习通知"]))] });
    }
    if (me === "0005") {
      list.push({ t: [`${214 - st.req.filter(r => r.to === me && r.state !== "sent").length} approvals`, `${214 - st.req.filter(r => r.to === me && r.state !== "sent").length} 份待批文件`], b: ["The oldest has been waiting since 1099.11.22.", "最早一份从 1099 年 11 月 22 日等到现在。"] });
      list.push(done("med") ? { t: ["Medical check, booked", "体检，已预约"], b: done("med") } : { t: ["Medical check, overdue", "体检，已逾期"], b: ["Second reminder of 1102.", "1102 年第二次提醒。"], a: [act(["Book", "预约"], () => mark("med", ["Tuesday, 10:00. Please come in person.", "周二 10:00，请本人前来。"], ["booked a medical check", "预约体检"]))] });
    }
    if (me === "0001") {
      const n = 1906 - st.req.filter(r => r.to === me && r.state !== "sent").length;
      list.push({ t: [`${n.toLocaleString("en")} approvals`, `${n} 份待批文件`], b: ["The oldest has been waiting since 1099.11.22.", "最早一份从 1099 年 11 月 22 日等到现在。"] });
      list.push({ t: ["One draft, not sent", "一封未发送的草稿"], b: ["To 0002. Started 1099.11.21, 20:31. No text.", "收件人 0002。1099 年 11 月 21 日 20:31 新建。没有正文。"] });
      list.push(st.lamp ? { t: ["Desk lamp, level 19", "十九层的台灯"], b: ["On since 1099.11.21. It can be seen from the street.", "从 1099 年 11 月 21 日一直亮到现在，从街上看得见。"], a: [act(["Switch it off", "关掉"], () => { st.lamp = false; S.log(["switched off the desk lamp, level 19", "关闭十九层台灯"]); setTimeout(() => RL.say("0002", ["Who is up there?", "谁在上面？"], ["sent someone to level 19", "派人去了十九层"]), 5200); })] }
        : { t: ["Desk lamp, level 19", "十九层的台灯"], b: ["Off.", "已关闭。"], a: [act(["Switch it on", "打开"], () => { st.lamp = true; S.log(["switched on the desk lamp, level 19", "打开十九层台灯"]); }, 1)] });
    }
    st.req.filter(r => r.by === me).slice(-3).reverse().forEach(r => { const k = RL.person(r.to), to = L(k.name); list.push({ t: [`You asked for ${r.rec}`, `你申请了 ${r.rec}`], b: r.state === "sent" ? [`Sent to ${k.name[0]}. No reply.`, `已发给${k.name[1]}，没有回复。`] : r.reply || (r.state === "granted" ? [`Approved by ${k.name[0]}.`, `${k.name[1]}已批准。`] : [`Refused by ${k.name[0]}.`, `${k.name[1]}已拒绝。`]), say: r.reply && to, link: r.state === "granted" && r.rec }); });
    if (!list.length) list.push({ t: ["Nothing waiting", "没有待办"], b: ["", ""] });
    return list;
  }
  let acts = [];
  function side() {
    acts = []; $("#todo").innerHTML = tasks().map(t => `<li><h3>${esc(L(t.t))}</h3><p>${t.say ? `${esc(t.say)}${L([": ", "："])}<q>${esc(L(t.b))}</q>` : esc(L(t.b))}</p>${t.a || t.link ? `<div class="acts">${(t.a || []).map(a => `<button type="button" class="act${a.alt ? " alt" : ""}" data-n="${acts.push(a) - 1}">${esc(L(a.label))}</button>`).join("")}${t.link ? `<a class="link" href="archive/index.html#record/${t.link}">${esc(L(t.go || ["Open it", "打开"]))}</a>` : ""}</div>` : ""}</li>`).join("");
    $("#roll").innerHTML = `<thead><tr><th></th><th></th><th>${L(["Signed in", "签到"])}</th><th>${L(["Counted", "清点"])}</th><th>${L(["Off by", "相差"])}</th></tr></thead><tbody>${ROLL.map(([c, a, b]) => { const s = RL.sections.find(x => x.code === c); return `<tr${a === b ? "" : ' class="off"'}><td>${s.floor}</td><th>${esc(L(s.name))}</th><td>${a}</td><td>${b}</td><td>${a === b ? "" : (b > a ? "+" : "−") + Math.abs(b - a)}</td></tr>`; }).join("")}</tbody>`;
    $("#rollnote").textContent = L(["Two differences. Same as the night before.", "两处不符，与前一晚相同。"]);
    $("#notices").innerHTML = NOTICES.map(([c, t, b, ref, route = "record"]) => {
      const label = route === "select" ? L(["View in register", "在登记簿里查看"]) : ref;
      const link = ref ? ` <a class="link" href="archive/index.html#${route}/${ref}">${esc(label)}</a>` : "";
      return `<li><span class="code">${c}</span><h3>${esc(L(t))}</h3><p>${esc(L(b))}${link}</p></li>`;
    }).join("");
  }
  $("#todo").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) acts[+b.dataset.n].fn(); });
  top(); RL.onChange(side);
})();
