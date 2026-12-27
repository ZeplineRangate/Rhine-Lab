/* 官网的交互：语言菜单、玻璃、科室、新闻、编号查询。文字都经过 RL.t，换语言时由 RL.onLang 重画。 */
(function () {
  "use strict";
  const RL = window.RL, t = RL.t, $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  RL.pageRead();

  /* 语言菜单：从页眉下沿拉下来，选完或按 Esc 卷回去 */
  const tongue = $("#tongue");
  tongue.innerHTML = `<button type="button" aria-expanded="false" aria-controls="tongues"></button><nav class="tongues" id="tongues"><div><ul>${RL.langs.map(l =>
    `<li><a dir="auto" href="?lang=${l.code}" lang="${l.code}" hreflang="${l.code}" data-code="${l.code}"${l.say ? ` aria-label="${l.say}"` : ""}>${l.name.replace(/\s?[(（].*/, m => `<small>${m}</small>`)}</a></li>`).join("")}</ul></div></nav>`;
  const opener = tongue.querySelector("button"), rows = [...tongue.querySelectorAll("a")];
  // The same Sami article is available in both writing systems.
  const scriptSwitch = document.createElement("button");
  scriptSwitch.type = "button";
  scriptSwitch.className = "sami-script";
  scriptSwitch.lang = "is";
  scriptSwitch.addEventListener("click", () => RL.setLang(RL.lang() === "is" ? "is-Runr" : "is"));
  tongue.after(scriptSwitch);
  const pull = on => { tongue.classList.toggle("on", on); opener.setAttribute("aria-expanded", on); };
  RL.onLang(() => {
    rows.forEach(a => a.dataset.code === RL.lang() ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    scriptSwitch.hidden = !["is", "is-Runr"].includes(RL.lang());
    scriptSwitch.textContent = RL.lang() === "is" ? "Lesa með rúnum" : "Latínuletur";
    const l = RL.langs.find(l => l.code === RL.lang()); opener.textContent = l.name; opener.lang = l.code;
    l.say ? opener.setAttribute("aria-label", l.say) : opener.removeAttribute("aria-label");
    tongue.querySelector("nav").setAttribute("aria-label", t("Language"));
  });
  opener.addEventListener("click", () => pull(!tongue.classList.contains("on")));
  tongue.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); pull(false); opener.focus({ preventScroll: true }); RL.setLang(a.dataset.code);
  });
  tongue.addEventListener("keydown", e => {
    if (e.key === "Escape") { pull(false); opener.focus(); return; }
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); pull(true); const i = rows.indexOf(document.activeElement);
    (i < 0 ? tongue.querySelector("[aria-current]") : rows[(i + d + rows.length) % rows.length]).focus();
  });
  tongue.addEventListener("focusout", e => { if (e.relatedTarget && !tongue.contains(e.relatedTarget)) pull(false); });
  document.addEventListener("pointerdown", e => { if (!tongue.contains(e.target)) pull(false); });

  /* 玻璃：白天是日光，晚上是楼里的灯。?hour=22 可以指定时间 */
  const hour = +(new URLSearchParams(location.search).get("hour") ?? new Date().getHours()), night = hour >= 19 || hour < 6;
  const glass = $("#glass");
  if (glass && RL.frost) {
    const f = RL.frost(glass, { area: $(".facade"), look: Object.assign({ cols: 6, head: 120, merge: 3 }, night ? { hi: [1, .962, .855], lo: [.80, .60, .385], frame: [.34, .25, .165], lamp: [.46, .5] } : {}) });
    if (f) { f.show("greenhouse", true); document.documentElement.classList.toggle("night", night); RL.glass = f; }
  }

  /* 首页：十块板。指针划过时逐块抽出 */
  const rack = $("#rack");
  if (rack) {
    const names = $("#ten-names"), order = [...RL.sections].sort((a, b) => b.floor - a.floor);
    rack.innerHTML = order.map((s, i) => `<div class="bay" style="--i:${i}"><div class="slot-glow"></div><div class="leaf"><span class="edge"></span><span class="face"></span><span class="lab">${s.code}</span><span class="lvl"></span><span class="big"></span><img class="mk" src="assets/brand/mark-ink.png" alt=""><i class="screw"></i></div></div>`).join("");
    names.innerHTML = order.map(s => `<li><a href="research.html#${s.id}"><span>${s.code}</span><span class="nm"></span></a></li>`).join("");
    const bays = [...rack.children], links = [...names.querySelectorAll("a")];
    const text = () => order.forEach((s, i) => { links[i].querySelector(".nm").textContent = bays[i].querySelector(".big").textContent = t(s.name[0]); bays[i].querySelector(".lvl").textContent = t("Level {n}", { n: s.floor }); });
    RL.onLang(text);
    let on = -1; const pick = i => { if (i === on) return; on = i; bays.forEach((b, k) => b.classList.toggle("on", k === i)); links.forEach((b, k) => b.classList.toggle("on", k === i)); };
    links.forEach((a, i) => { a.addEventListener("pointerenter", () => pick(i)); a.addEventListener("focus", () => pick(i)); });
    const slope = Math.tan(17 * Math.PI / 180);
    const at = e => { const r = rack.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; for (let i = bays.length - 1; i >= 0; i--) { const b = bays[i], u = x - b.offsetLeft, v = y - b.offsetTop + u * slope; if (u >= -9 && u <= b.offsetWidth && v >= -4 && v <= b.offsetHeight) return i; } return -1; };
    rack.addEventListener("pointermove", e => { const i = at(e); if (i >= 0) pick(i); rack.style.cursor = i >= 0 ? "pointer" : ""; });
    rack.addEventListener("click", e => { const i = at(e); location.href = `research.html#${order[i >= 0 ? i : on].id}`; });
    pick(order.findIndex(s => s.id === "eco"));
  }

  /* 新闻 */
  const row = n => `<time>${n.date}</time><b>${esc(t(n.title))}</b>`;
  const latest = $("#latest-list");
  if (latest) RL.onLang(() => { latest.innerHTML = RL.news.slice(0, 5).map(n => `<li><a href="newsroom.html#${n.ref}">${row(n)}</a></li>`).join(""); });
  const news = $("#news");
  if (news) {
    const out = $("#release"); let cur = null;
    const show = (ref, turn) => {
      const n = RL.news.find(x => x.ref === ref) || RL.news[0]; cur = n.ref;
      news.innerHTML = RL.news.map(x => `<li><button type="button" data-ref="${x.ref}" aria-pressed="${x.ref === cur}">${row(x)}</button></li>`).join("");
      out.innerHTML = `<p class="meta"><span>${n.date}</span><span>${n.ref}</span></p><h2>${esc(t(n.title))}</h2><div class="copy">${n.text.map(p => `<p>${esc(t(p))}</p>`).join("")}</div><p class="from">${esc(t("Press office, Business Section"))}</p>`;
      if (turn) { out.classList.remove("turn"); void out.offsetWidth; out.classList.add("turn"); }
    };
    news.addEventListener("click", e => { const b = e.target.closest("[data-ref]"); if (!b) return; history.replaceState(null, "", "#" + b.dataset.ref); show(b.dataset.ref, true); news.querySelector(`[data-ref="${b.dataset.ref}"]`).focus({ preventScroll: true }); });
    addEventListener("hashchange", () => show(location.hash.slice(1), true));
    RL.onLang(() => show(cur || location.hash.slice(1)));
  }

  /* 研究 */
  const tabs = $("#sections");
  if (tabs) {
    const out = $("#section-text"), tag = $("#pane-tag"), order = [...RL.sections].sort((a, b) => b.floor - a.floor);
    const pane = RL.frost && RL.frost($("#pane"), { area: $(".bench-pane"), look: { lamp: [.5, .72], soft: .17, grain: 5 } });
    let cur = null;
    const show = (id, first) => {
      const s = order.find(x => x.id === id) || order[0], change = s.id !== cur; cur = s.id;
      tabs.innerHTML = order.map(x => `<button type="button" role="tab" id="t-${x.id}" data-id="${x.id}" aria-selected="${x.id === cur}" tabindex="${x.id === cur ? 0 : -1}" aria-controls="section-text"><span>${x.code}</span><span>${esc(t(x.name[0]))}</span></button>`).join("");
      out.setAttribute("aria-labelledby", "t-" + cur);
      out.innerHTML = `<h2>${esc(t(s.name[0]))}</h2><p class="lead">${esc(t(s.lead))}</p><p class="body">${esc(t(s.text))}</p><h3>${esc(t("At the moment"))}</h3><ul>${s.work.map(w => `<li>${esc(t(w))}</li>`).join("")}</ul>`;
      tag.innerHTML = `<b>${esc(t(s.name[0]))}</b>${esc(t(s.pane))}`;
      if (pane && (change || first)) pane.show(s.id, first);
    };
    const go = id => { history.replaceState(null, "", "#" + id); show(id); $("#t-" + id).focus({ preventScroll: true }); };
    tabs.addEventListener("click", e => { const b = e.target.closest("[data-id]"); if (b) go(b.dataset.id); });
    tabs.addEventListener("keydown", e => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = order.findIndex(s => s.id === cur); go(order[(i + d + order.length) % order.length].id); });
    addEventListener("hashchange", () => show(location.hash.slice(1)));
    RL.onLang(() => cur ? show(cur) : show(location.hash.slice(1), true)); RL.pane = pane;
  }

  /* 编号查询：公众得到的答复。同一个编号，在内网里是另一回事 */
  const form = $("#lookup-form");
  if (form) {
    const out = $("#lookup-out"); let last = null;
    const say = () => { if (last !== null) out.textContent = answer(last); };
    const answer = no => {
      const id = RL.records.norm(no), r = id && RL.records.get(id), n = id || no.trim().toUpperCase();
      if (!no.trim()) return t("Please enter a number.");
      if (id && id.startsWith("X-")) return t("Numbers beginning with X are not issued outside the company. Please call Defense and tell them where you saw {n}.", { n });
      if (id === "STRU-023") return t("This study has ended. The participant is no longer in our care. If you are the participant, call us at any hour. You will not need the number.");
      if (r && r.file) return t("{n} exists. It is not a study record, so we cannot discuss it here.", { n });
      if (r) return t("{n} is a project of the {sec} Section, opened in {year}. No one outside the company took part.", { n, year: r.year, sec: t(RL.sections.find(s => s.code === r.sec).name[0]) });
      return t("We have no record under {n}. Please check the number. If the wristband is still on, do not remove it yourself. Call us.", { n });
    };
    form.addEventListener("submit", e => { e.preventDefault(); last = form.elements.no.value.normalize("NFKC").replace(/[\u2010-\u2015\u2212\u30FC]/g, "-"); say(); }); // 全角字母、数字和各种横线都认
    RL.onLang(say);
  }
})();
