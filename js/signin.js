/* 登录页：输入工牌号。终端记得上一次用的号码，第一次打开时是 4127。 */
(function () {
  "use strict";
  const RL = window.RL, S = RL.staff, L = RL.L, $ = s => document.querySelector(s), no = $("#no"), say = $("#say");
  const want = new URLSearchParams(location.search).get("next") || "", next = /^(today|archive|people|archive\/(index|register))\.html(#[\w\/-]+)?$/.test(want) ? want : "today.html";
  const tell = m => { say.textContent = m ? L(m) : ""; };
  no.value = S.st.badge || S.st.used[S.st.used.length - 1] || "4127";
  $("#in").addEventListener("submit", e => {
    e.preventDefault(); const id = no.value.trim().padStart(4, "0"), p = RL.person(id);
    const bad = !p ? [`There is no badge ${id}.`, `没有 ${id} 号工牌。`] : ["Left", "Void"].includes(p.state[0]) ? [`Badge ${id} is no longer valid.`, `${id} 号工牌已失效。`] : null;
    if (bad) { tell(bad); no.select(); return; }
    S.signIn(id); location.href = next;
  });
  no.addEventListener("input", () => tell(null));
  no.focus(); no.select();
})();
