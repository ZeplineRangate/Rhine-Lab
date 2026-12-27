/* 内网各页：在首次绘制之前决定语言和灯光，避免闪一下。官网的语言在 lang.js。 */
(function () {
  const r = document.documentElement, get = (k, store = "localStorage") => { try { return window[store].getItem(k); } catch { return null; } };
  const q = new URLSearchParams(location.search), ask = q.get("lang");
  /* 内网只用美式英语，不读也不改访客在官网选的语言。
     网址后面加 ?lang=zh 可以看中文稿，校对用，只在当前标签页有效，?lang=en 恢复 */
  if (ask) try { sessionStorage.setItem("rl3-proof", ask); } catch {}
  const zh = (ask || get("rl3-proof", "sessionStorage")) === "zh";
  r.dataset.lang = zh ? "zh" : "en";
  r.lang = zh ? "zh-CN" : "en-US";
  /* 灯光：没有手动选过，就按班次来，19 点关灯，7 点开灯 */
  const h = new Date().getHours();
  r.dataset.lights = q.get("lights") || get("rl3-lights") || (h >= 7 && h < 19 ? "on" : "off");
})();
