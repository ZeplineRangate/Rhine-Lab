// The reader passes only the enclosures visible with the current badge.
(() => {
  'use strict';
  RL.inspect = (item, which, dialog, t) => {
    const data = item.data;
    const plan = which==='plans' && data.plans;
    const plate = which==='plate' && data.plate!=null;
    const photo = /^photo-\d+$/.test(which) && data.images[Number(which.slice(6))];
    if (!plan && !plate && !photo) return;
    const figure = plate ? plateBank.plates[data.plate] : null;
    const caption = plan ? t('Orbital drawing · Energy well · Focusing generator','轨道图 · 能量井 · 聚焦发生器') :
      photo ? t(photo[1],photo[2]) : t(figure.caption,[
        '冬季温室留存的压制标本。沿主茎向下，透光观察两片叶子的脉络。',
        '万星园的轨道图。背面似乎有铅笔留下的压痕，试着调高背光。',
        '红色蜡笔涂过的访客证。蜡层底下的归还说明依然可辨。',
        '夜间观测照片的复原底片。留意开口左下方短短的斜线。'
      ][data.plate]);
    const mode = plan ? 'plans' : plate ? 'glass' : 'image';
    const name = plan ? t('Registration table','描图台') : t('Light table','阅片台');
    const image = plan ? '' : plate ? plateBank.specimen(data.plate) : `<img draggable="false" src="assets/${photo[0]}.png" alt="${RL.esc(caption)}">`;
    dialog.innerHTML = `<header><b>${name}</b><span>${item.id}</span>
        <button class="link" id="close-table">${t('Close','关闭')}　Esc</button></header>
      <div class="stage ${mode}"><div class="carrier">${image}</div></div>
      <footer>
        <p>${RL.esc(caption)}</p>
        ${photo?'':`<label>${plan?t('Alignment','套准'):t('Backlight','背光')}
          <input type="range" min="${plan?0:40}" max="${plan?100:160}" value="${plan?0:100}" step="1">
          <output></output></label>`}
        ${plan?`<button id="align" class="act"></button>`:`<div class="zoom">
          <button data-step="-1" aria-label="${t('Zoom out','缩小')}">−</button>
          <button data-step="0" aria-label="${t('Reset zoom','还原比例')}">100%</button>
          <button data-step="1" aria-label="${t('Zoom in','放大')}">+</button></div>`}
      </footer>`;
    const q = s=>dialog.querySelector(s);
    const stage = q('.stage'), carrier = q('.carrier'), range = q('input');
    {
      dialog.setAttribute('aria-label',name);
      dialog.showModal();
      q('#close-table').onclick = ()=>dialog.close();
      dialog.onclose = () => {
        dialog.onkeydown = null;
        dialog.replaceChildren();
      };
    }
    if (range) {
      const align = plan && initPlans(carrier);
      const update = () => {
        const n = +range.value;
        q('output').value = n+'%';
        if (plan) {
          align(n/100);
          q('#align').textContent = n===100 ? t('Separate','分开') : t('Align','叠合');
        } else {
          carrier.style.setProperty('--transmission',Math.min(.95,Math.max(0,(n-107)/39)));
          carrier.style.filter = `brightness(${.5+n/200})`;
          stage.style.setProperty('--lum',n/160);
        }
      };
      range.oninput = update;
      if (plan) q('#align').onclick = ()=>{ range.value = +range.value===100 ? 0 : 100; update(); };
      update();
    }
    if (plan) return;

    let scale=1, x=0, y=0, drag;
    function paint() {
      const mx = (scale-1)*carrier.offsetWidth/2, my = (scale-1)*carrier.offsetHeight/2;
      x = Math.min(mx,Math.max(-mx,x));
      y = Math.min(my,Math.max(-my,y));
      carrier.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
      q('[data-step="0"]').textContent = Math.round(scale*100)+'%';
      stage.style.cursor = scale>1 ? 'grab':'zoom-in';
    }
    function zoom(step,dx=0,dy=0) {
      const next = step ? Math.max(1,Math.min(5,scale+step*.25)) : 1;
      x = dx+(x-dx)*next/scale;
      y = dy+(y-dy)*next/scale;
      scale = next;
      paint();
    }
    function around(e,step) {
      const r = stage.getBoundingClientRect();
      zoom(step,e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);
    }
    stage.addEventListener('wheel',e => {e.preventDefault(); around(e,-Math.sign(e.deltaY));},{passive:false});
    stage.onpointerdown = e => {
      drag = {px:e.clientX,py:e.clientY,x,y};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = e => {
      if (!drag) return;
      x = drag.x+e.clientX-drag.px; y = drag.y+e.clientY-drag.py;
      paint();
    };
    stage.onpointerup = e => {
      if (drag && Math.hypot(e.clientX-drag.px,e.clientY-drag.py)<4) around(e,scale===1?4:0);
      drag = null;
    };
    stage.onpointercancel = ()=>{drag=null;};
    dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick = ()=>zoom(+b.dataset.step));
    dialog.onkeydown = e => {
      if (['+','=','-','0'].includes(e.key)) zoom(e.key==='0' ? 0 : e.key==='-' ? -1 : 1);
    };
    paint();
  };
})();
