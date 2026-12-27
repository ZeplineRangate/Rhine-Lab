/* 登记簿左边的目录：一行是一年，一个方块是一卷。
   实心可调阅，空心借出，短横受限。全是方的，只有选中的那一卷是圆的。

     const index = RL.mountShelf(element, onSelect);
     index.update({ items, selected });

   items 每件 { id, pages, year, loan, title }；title 是双语数组，不可见时为 null。selected 是卷号。
   受限与否问 RL.view，和右边列表用同一条规则。
   点选、按住拖动和方向键都会调 onSelect(id)，由调用方再 update 回来。样式在 staff.css。 */
(function () {
  "use strict";
  const RL = window.RL, L = RL.L, esc = RL.esc, t = (en, zh) => L([en, zh]), YEARS = 20, MOST = 13; /* 最长的科室二十年，最多的一年十三卷：尺寸按这个算，各科一样大 */

  RL.mountShelf = function (el, onSelect) {
    let rows = [], sel = "", sig = "", drag = false;
    el.classList.add("index"); el.tabIndex = 0; el.setAttribute("role", "listbox");
    el.innerHTML = '<div class="ix-rows"></div><p class="ix-key" aria-hidden="true"></p><p class="ix-tip" aria-hidden="true" hidden></p>';
    const [body, key, tip] = el.children, mark = id => document.getElementById("ix-" + id);
    const title = v => v.title ? L(v.title) : t("Title withheld", "题名不公开");
    const facts = v => v.loan ? t("On loan, ", "借出，") + v.loan.by : [v.year, v.pages && v.pages + (v.pages === 1 ? t(" page", " 页") : t(" pages", " 页"))].filter(Boolean).join(t(", ", "，"));
    const state = v => v.loan ? v.loan.late ? "gone late" : "gone" : RL.view(v.id).access.read === "none" ? "shut" : "";

    /* 尺寸取偶数像素，方块的边才是利的 */
    function fit() {
      const first = body.querySelector(".ix-m"), w = el.clientWidth, h = body.clientHeight; if (!w || !first) return; const even = n => 2 * Math.floor(n / 2);
      const step = even(Math.min(26, (w - first.offsetLeft - 20) / Math.max(MOST, ...rows.map(r => r.list.length)))), side = even(step * .64), set = (k, n) => el.style.setProperty(k, n + "px");
      set("--step", step); set("--side", side); set("--dot", even(side * 1.7)); set("--row", even(Math.min(42, h / YEARS)) - 1);
    }
    function draw() {
      el.setAttribute("aria-label", t("Index by year", "按年份排列的目录"));
      body.innerHTML = rows.map(r => `<div class="ix-row" role="presentation"><span class="ix-y">${r.year}</span><span class="ix-m">${r.list.map(v => `<i id="ix-${v.id}" role="option" aria-selected="false" class="${state(v)}" aria-label="${esc([v.id, title(v), facts(v)].join(", "))}"></i>`).join("")}</span></div>`).join("");
      key.innerHTML = [["", "Available", "可调阅"], ["gone", "On loan", "借出"], ["shut", "Restricted", "受限"]].map(([c, en, zh]) => `<span><i class="${c}"></i>${t(en, zh)}</span>`).join("");
      fit(); select();
    }
    function select() {
      const was = body.querySelector('[aria-selected="true"]'); if (was) { was.setAttribute("aria-selected", "false"); was.closest(".ix-row").classList.remove("on"); }
      const m = mark(sel); if (!m) return; m.setAttribute("aria-selected", "true"); m.closest(".ix-row").classList.add("on"); el.setAttribute("aria-activedescendant", m.id);
    }

    /* 指针下的那一卷。点年份算这一年的第一卷；按住拖的时候取最近的一卷 */
    const at = (e, year) => {
      const b = body.getBoundingClientRect(), r = rows[Math.floor((e.clientY - b.top) / body.firstChild.getBoundingClientRect().height)]; if (!r) return null;
      const a = mark(r.list[0].id).getBoundingClientRect(), n = Math.floor((e.clientX - a.left) / a.width);
      return r.list[n] || (n < 0 && (year || drag) ? r.list[0] : drag ? r.list[r.list.length - 1] : null);
    };
    const pick = v => { if (v && v.id !== sel) onSelect(v.id); };
    function hover(v) {
      body.querySelector(".hot")?.classList.remove("hot"); if (!v || v.id === sel) { tip.hidden = true; return; }
      const m = mark(v.id); m.classList.add("hot"); tip.innerHTML = `<b>${v.id}</b><span>${esc(facts(v))}</span><em>${esc(title(v))}</em>`; tip.hidden = false;
      const b = el.getBoundingClientRect(), a = m.getBoundingClientRect(), y = a.bottom - b.top; tip.style.top = (y + tip.offsetHeight > el.clientHeight - 6 ? a.top - b.top - tip.offsetHeight : y) + "px";
    }
    el.addEventListener("pointerdown", e => { if (e.button) return; el.setPointerCapture(e.pointerId); hover(null); pick(at(e, true)); drag = true; });
    el.addEventListener("pointermove", e => { if (drag) pick(at(e)); else hover(at(e)); });
    for (const k of ["pointerup", "pointercancel"]) el.addEventListener(k, () => { drag = false; });
    el.addEventListener("pointerleave", () => hover(null));
    el.addEventListener("keydown", e => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const all = rows.flatMap(r => r.list), i = all.findIndex(v => v.id === sel), y = rows.findIndex(r => r.list.some(v => v.id === sel)), x = y < 0 ? 0 : rows[y].list.findIndex(v => v.id === sel);
      const row = n => { const r = rows[Math.min(rows.length - 1, Math.max(0, n))]; return r.list[Math.min(r.list.length - 1, x)]; };
      const to = { ArrowRight: () => all[i + 1], ArrowLeft: () => all[i - 1], ArrowDown: () => row(y + 1), ArrowUp: () => row(y - 1), Home: () => all[0], End: () => all[all.length - 1] }[e.key];
      if (to) { e.preventDefault(); hover(null); pick(to()); }
    });
    new ResizeObserver(fit).observe(el);

    return {
      update(next) {
        const by = {}; next.items.forEach(v => (by[v.year] = by[v.year] || []).push(v)); rows = Object.keys(by).sort((a, b) => a - b).map(year => ({ year, list: by[year] })); sel = next.selected;
        const s = document.documentElement.lang + next.items.map(v => [v.id, v.title && 1, v.loan && v.loan.by, state(v)].join()).join(";");
        if (s !== sig) { sig = s; tip.hidden = true; draw(); } else select();
      }
    };
  };
})();
