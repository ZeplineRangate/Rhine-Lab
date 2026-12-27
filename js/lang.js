/* 官网的语言。网页里写的是哥伦比亚英语；其余每种语言是 assets/lang/ 里的一个文件，
   左边英文原文，右边译文，选到哪一种才读哪一种。没有译到的句子显示英文。
   加一种语言：在下面的表里加一行，把文件放进 assets/lang/。
   改了英文：各语言文件左边那一句也要跟着改。 */
(function () {
  "use strict";
  const RL = window.RL = window.RL || {}, root = document.documentElement, KEEP = "rl3-lang";

  /* 只有需要区分时才标地区。from：先读这一种，自己的文件只写不同的句子 */
  RL.langs = [
    { code: "en-US", name: "English (Columbia)" },
    { code: "en-GB", name: "English (Victoria)" },
    { code: "de", name: "Deutsch" },
    { code: "es", name: "Español" },
    { code: "fr-FR", name: "Français (Victoria)" },
    { code: "fr-BE", name: "Français (Leithanien)", from: "fr-FR" },
    { code: "it", name: "Italiano" },
    { code: "la", name: "Latina" },
    { code: "pl", name: "Polski" },
    { code: "ru", name: "Русский" },
    { code: "is", name: "Íslenska (Sami)" },
    { code: "is-Runr", name: "ᛋᛆᛘᛁ (Rúnir)", file: "is" },
    { code: "ar", name: "العربية" },
    { code: "zh-CN", name: "中文（简体）" },
    { code: "zh-HK", name: "繁體中文（炎國龍門）" },
    { code: "ja", name: "日本語" },
    { code: "art-x-sarkaz", name: "\uE053\uE061\uE072\uE06B\uE061\uE07A\uE06F", say: "Sarkazo" } // 萨卡兹字母逐个对应 Sarkazo；say 给读屏软件念
  ];
  const words = {}, get = code => RL.langs.find(l => l.code === code);
  RL.words = (code, list) => { words[code] = list; };

  /* 网址里的 ?lang= 最优先，其次是上次选的，都没有就是哥伦比亚英语 */
  const kept = () => { try { return localStorage.getItem(KEEP); } catch { return null; } };
  const keep = code => { try { localStorage.setItem(KEEP, code); } catch {} };
  const known = code => get({ en: "en-US", fr: "fr-FR", zh: "zh-CN" }[code] || code);
  const ask = known(new URLSearchParams(location.search).get("lang"));
  let now = ask || known(kept()) || RL.langs[0];
  if (ask) keep(ask.code);
  // Keep script identity separate from the language: art-x-sarkaz is not Arabic.
  const primary = () => now.code.split("-")[0];
  const mark = () => {
    root.lang = now.code;
    root.dir = primary() === "ar" ? "rtl" : "ltr";
    root.dataset.lang = primary();
  };
  mark();

  /* 英文 → 当前语言。档案编号不翻译：句子里有编号，就按 {ref} 那一句来查 */
  const REF = /\b[A-Z]{3,5}-\d{4}\b/;
  const find = en => { for (let l = now; l; l = get(l.from)) if (words[l.code]?.[en]) return words[l.code][en]; };
  RL.t = (en, v = {}) => {
    const ref = en.match(REF)?.[0];
    return fine((find(en) || (ref && find(en.replace(REF, "{ref}"))) || en).replace(/\{(\w+)\}/g, (_, k) => k === "ref" ? ref : v[k]));
  };
  RL.lang = () => now.code;

  /* 译文里照常打空格。显示时把不该断行的几处换成不换行的空格或连字符：数字前；档案编号和公司名里；法语 ; ! ? : 前和书名号里；波兰语、俄语的单字母词后，和俄语 что-то 的连字符 */
  const lone = s => s.replace(/(?<=^|[\s(„«])(\p{L}) /gu, "$1\u00A0");
  const unit = s => s.replace(/(?<=\d)(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu, "\u202F"); // 数字和后面的量词不分在两行
  const RULES = {
    fr: s => s.replace(/ (?=[;!?])/g, "\u202F").replace(/ (?=[:»])|(?<=«) |(?<=\d) (?=h\b)/g, "\u00A0"),
    // Isolate complete references, legal names and times, not their individual digits.
    ar: s => s.replace(/Rhine Lab(?:, LLC\.?)?|[A-Za-z]+(?:-[A-Za-z0-9]+)*|[0-9]+(?:[:.\-/][0-9]+)*/g, run => "\u2066" + run + "\u2069"),
    art: s => s.replace(/\uE027/g, "$&\u200B"), // 萨卡兹语的词很长，撇号后面可以换行
    ja: unit, "zh-HK": unit,
    pl: lone, ru: s => lone(s).replace(/ —/g, "\u00A0—").replace(/-(?=(то|либо)(?!\p{L}))/gu, "\u2011")
  };
  const fine = s => { const k = primary(); return k === "en" || now.code === "zh-CN" ? s : (RULES[now.code] || RULES[k] || String)(s).replace(/(?<=[\p{L}№]) (?=\d{1,3}(?![\d:]))/gu, "\u00A0").replace(/\b([A-Z]{1,5})-(?=\d{3})/g, "$1\u2011").replace("Rhine Lab", "Rhine\u00A0Lab"); };

  /* 网页里的文字：读进来一段就换一段，画面出现时已经是选好的语言。英文原文留着，换语言时再用 */
  const seen = new Map(), labels = [];
  const show = (node, m) => { node.data = m.shown = m.before + RL.t(m.en) + m.after; };
  const take = node => {
    if (seen.get(node)?.shown === node.data || !/\p{L}/u.test(node.data) || node.parentNode.closest("script, style")) return;
    const [, before, en, after] = node.data.match(/^(\s*)([^]*?)(\s*)$/), m = { before, en, after };
    seen.set(node, m); show(node, m);
  };
  const walk = x => { const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); do if (w.currentNode.nodeType === 3) take(w.currentNode); while (w.nextNode()); };
  const watch = new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(walk)));
  watch.observe(root, { childList: true, subtree: true });
  RL.pageRead = () => { /* site.js 开始画自己的内容之前叫一声 */
    watch.disconnect(); walk(root);
    document.querySelectorAll("[aria-label]").forEach(e => { labels.push([e, e.getAttribute("aria-label")]); }); relabel();
  };
  const relabel = () => labels.forEach(([e, en]) => e.setAttribute("aria-label", RL.t(en)));

  const files = l => [get(l.from), l].filter(x => x && x !== RL.langs[0] && !words[x.code]).map(x => `assets/lang/${x.file || x.code}.js`);
  files(now).forEach(src => document.write(`<script src="${src}"><\/script>`));

  /* 用脚本画出来的部分：先画一次，换了语言再画一次 */
  const later = [];
  RL.onLang = f => { later.push(f); f(); };
  RL.setLang = async code => {
    const l = get(code);
    await Promise.all(files(l).map(src => new Promise((done, fail) => { document.head.append(Object.assign(document.createElement("script"), { src, onload: done, onerror: fail })); })));
    now = l; mark(); keep(code);
    seen.forEach((m, node) => show(node, m)); relabel(); later.forEach(f => f());
    const u = new URL(location.href);
    if (u.searchParams.has("lang")) { u.searchParams.delete("lang"); history.replaceState(null, "", u); }
  };
})();
