/* Shared masthead. The sign-in page has its own controls. */
(() => {
  'use strict';
  const bar = document.querySelector('header[data-page]');
  const page = bar.dataset.page;
  const up = page === 'archive' ? '../' : '';
  const icons = {
    find: '<circle cx="10.3" cy="10.3" r="7.3"/><path d="m16 16 5 5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2.2 2.2m11.6 11.6L20 20M4 20l2.2-2.2M17.8 6.2 20 4"/>',
    moon:'<path d="M21 14.3A9.35 9.35 0 0 1 9.7 3a9.22 9.22 0 1 0 11.3 11.3Z"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>',
    leave:'<path d="M11 3H4v18h7m-1-9h11m-5-5 5 5-5 5"/>',
    back:'<path d="M21 12H3m7-7-7 7 7 7"/>',
    arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
    bookmark:'<path d="M6 3h12v18l-6-4-6 4Z"/>',
    locked:'<rect x="5" y="10" width="14" height="11"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    signal:'<circle cx="12" cy="12" r="1.6"/><path d="M8 8a5.7 5.7 0 0 0 0 8m8-8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
    book:'<path d="M5 3h14v18H5zM9 3v18m3-13h4"/>',
    person:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>'
  };
  const icon = k => `<svg class="ws-icon i-${k}" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
  const pair = (en,zh) => `<span lang="en">${en}</span><span lang="zh-CN">${zh}</span>`;
  const paths = {today:'today.html',archive:'archive/index.html',people:'people.html'};
  const nav = (key,en,zh) => `<a href="${up+paths[key]}"${key===page?' aria-current="page"':''}>${pair(en,zh)}</a>`;

  // Build the controls before staff.js binds lights, authentication and audit log.
  bar.innerHTML = `<a class="work-brand mk" href="${up}today.html" aria-label="Rhine Lab · Analysis OS">
      <img class="k" src="${up}../assets/brand/mark-ink.png" alt="">
      <img class="w" src="${up}../assets/brand/mark-white.png" alt="">
      <span>RHINE LAB<small>ANALYSIS OS</small></span></a>
    <nav>${nav('today','Today','今日') + nav('archive','Archive','档案') + nav('people','People','人员')}</nav>
    <div class="work-tools">
      <button id="quick-find" type="button" aria-keyshortcuts="Control+k Meta+k">${icon('find')}</button>
      <button id="lights" type="button" role="switch" aria-checked="true">${icon('sun')}${icon('moon')}</button>
      <a id="chip" href="${up}people.html"></a>
    </div>`;

  const t = (en,zh)=>RL.L([en,zh]);
  const personName = p => RL.L(p.name[0]==='Name on request' ? RL.sections.find(s=>s.code===p.sec).name : p.name);
  function findPeople(value) {
    const words = value.toLowerCase().trim().split(/\s+/);
    return RL.people.filter(p => {
      const section = RL.sections.find(s => s.code===p.sec);
      const stuff = [p.id,...p.name,p.sec,...section.name,...p.role,...p.state].join(' ').toLowerCase();
      return words.every(w => stuff.includes(w));
    });
  }
  const chip = bar.querySelector('#chip');
  const trigger = bar.querySelector('#quick-find');
  let lastAccount = '';
  function account(p) {
    if (lastAccount===p.id) return;
    lastAccount = p.id;
    const name = personName(p);
    chip.href = up+'people.html#'+p.id;
    chip.innerHTML = `<span class="mini-face">${RL.face(p)}</span>
      <span>${RL.esc(name)}<small>${p.id}　${t('LEVEL','等级')} ${String(p.lv).padStart(2,'0')}</small></span>`;
    RL.prints(chip);
    chip.title = t('My profile and desk','个人档案与工作台');
    bar.querySelector('nav').ariaLabel = t('Workspace','内网导航');
    const lamp = bar.querySelector('#lights');
    lamp.ariaLabel = lamp.title = t('Lights','灯光');
    trigger.ariaLabel = trigger.title = t('Search','搜索')+'  (Ctrl K)';
  }
  // A search result only. No accession, route, permission grant or reading history.
  const transmission = {
    id: 'KW',
    title: () => t('Galleria Stellaria · Final transmission','万星园 · 最后的讯息'),
    matches: q => /^615231(?:m|met(?:er|re)s?|米)?$/i.test(q.normalize('NFKC').replace(/[\s.,·-]/g,'')),
    open() {
      if (!RL.staff.me || document.querySelector('#kw-signal[open]')) return;
      let screen = document.querySelector('#kw-signal');
      if (!screen) {
        screen = document.createElement('dialog');
        screen.id = 'kw-signal';
        screen.setAttribute('aria-labelledby','kw-title');
        screen.setAttribute('aria-describedby','kw-altitude kw-signature');
        screen.innerHTML = `<img src="${up}archive/assets/kw.png" alt="">
          <div class="kw-copy">
            <p id="kw-altitude">6,152.31 <span>m</span></p>
            <h2 id="kw-title" tabindex="-1" autofocus>${pair('Good night, Terra.','晚安，泰拉。')}</h2>
            <p id="kw-signature">${pair('Kristen Wright','克丽斯腾·莱特')}<i></i>1099.11.21</p>
          </div>
          <button type="button">${icon('close')}</button>`;
        document.body.append(screen);
        screen.addEventListener('click', () => screen.close());
        screen.addEventListener('keydown', e => {
          if (e.repeat && (e.key==='Enter' || e.key===' ')) e.preventDefault();
        });
        window.addEventListener('pagehide', () => screen.close());
      }
      screen.querySelector('button').ariaLabel = t('Close','关闭');
      // Keep the current search underneath. Native modal focus restoration also handles Esc.
      screen.showModal();
    }
  };
  RL.workspace = { icon, findPeople, personName, account, transmission };

  // The register has its own persistent, full-text filter. Elsewhere search both collections.
  document.addEventListener('DOMContentLoaded', () => {
    if (!RL.staff.me) return;
    const {esc,L} = RL, directory = up+paths.people, archive = up+paths.archive;
    const dialog = document.createElement('dialog');
    dialog.id = 'workspace-search';
    dialog.innerHTML = `<div class="find-line">${icon('find')}
        <input type="search" autocomplete="off" spellcheck="false" autofocus aria-controls="matches" aria-autocomplete="list" role="combobox" aria-expanded="true">
        <button type="button" class="find-close">${icon('close')}</button>
      </div>
      <div id="matches" role="listbox"></div>
      <footer>${pair('↑ ↓　Navigate　　 Enter　Open','↑ ↓　选择　　 Enter　打开')}<span>Esc　${pair('Close','关闭')}</span></footer>`;
    document.body.append(dialog);
    const input = dialog.querySelector('input');
    const matches = dialog.querySelector('#matches');
    const close = dialog.querySelector('button');
    let items = [], index = 0;
    const heading = text => `<h3 role="presentation">${text}</h3>`;
    const hit = (path,type,id,label,aux='') => `<a role="option" tabindex="-1" href="${esc(path)}">
      ${icon(type)}<b>${esc(id)}</b><span>${esc(label)}</span><small>${esc(aux)}</small>${icon('arrow')}</a>`;
    const record = v => hit(archive+'#record/'+v.id, v.title?'book':'locked',v.id,
      v.title ? L(v.title) : t('Title withheld','题名不公开'),v.loan?t('On loan','借出'):v.year);
    function select(n,scroll=false) {
      items[index]?.setAttribute('aria-selected','false');
      if (!items.length) { input.removeAttribute('aria-activedescendant'); return; }
      index = (n+items.length)%items.length;
      const row = items[index];
      row.setAttribute('aria-selected','true');
      input.setAttribute('aria-activedescendant',row.id);
      if (scroll) row.scrollIntoView({block:'nearest'});
    }
    // The panel is pulled down from its top line, follows the results, and rolls up on closing.
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    const line = 4;
    let roll = [];
    function pull(from,duration) {
      roll.forEach(a=>a.cancel()); roll = [];
      const to = dialog.open ? dialog.offsetHeight : line;
      if (calm.matches || from===to) return;
      const how = {duration,easing:dialog.open ? 'cubic-bezier(.3,.3,.1,1)' : 'ease-in',fill:dialog.open ? 'none' : 'forwards'};
      roll = [dialog.animate({height:[from+'px',to+'px']},how),matches.animate({overflow:['hidden','hidden']},how)];
    }
    function draw(from=dialog.offsetHeight,duration=200) {
      const q = input.value.trim();
      const same = items[index]?.getAttribute('href');
      const sections = [];
      if (q) {
        const people = findPeople(q);
        const files = RL.find(q,8).filter(Boolean);
        const signal = transmission.matches(q);
        if (signal) sections.push(`<button type="button" role="option" tabindex="-1" data-signal>
          ${icon('signal')}<b>${transmission.id}</b><span>${transmission.title()}</span>
          <small>1099.11.21</small>${icon('arrow')}</button>`);
        const staffHits = people.slice(0,5).map(p=>hit(directory+'#'+p.id,'person',p.id,L(p.name),p.sec)).join('');
        const employees = people.length ? heading(t('People','人员'))+staffHits : '';
        const records = files.length ? heading(t('Archive','档案'))+files.map(record).join('') : '';
        if (people.some(p=>p.id===q) || !files.length) sections.push(employees,records);
        else sections.push(records,employees);
        if (!signal && !people.length && !files.length) sections.push(heading(t('No matching titles or people','未找到相符的题名或人员')));
        const search = '?q='+encodeURIComponent(q);
        sections.push(hit(archive+search,'find',t('Full text','全文'),t('Search the archive register','在登记簿中检索全文')));
        if (people.length>5) sections.push(hit(directory+search,'person',people.length,t('All matching people','查看全部匹配人员')));
      } else {
        const ids = [...new Set(RL.desk().read.map(r=>r.id))].slice(0,4);
        const recent = ids.map(id=>RL.view(id)).filter(Boolean);
        if (recent.length) sections.push(heading(t('Recently opened','最近调阅')),recent.map(record).join(''));
        sections.push(heading(t('Browse','浏览')),
          hit(archive,'book',t('Archive','档案'),t('Archive register','档案登记簿')),
          hit(directory,'person',t('People','人员'),t('Staff directory','人员名录')));
      }
      matches.innerHTML = sections.join('');
      items = [...matches.querySelectorAll('[role=option]')];
      items.forEach((a,i)=>{a.id='ws-hit-'+i;});
      select(Math.max(0,items.findIndex(a=>a.getAttribute('href')===same)));
      pull(from,duration);
    }
    function openSearch() {
      if (document.querySelector('#register:not([hidden]),dialog[open]')) return;
      dialog.ariaLabel = input.ariaLabel = t('Search records and people','检索档案和人员');
      input.placeholder = t('Accession no., title, name or badge no.','输入卷号、题名、姓名或工牌号');
      close.ariaLabel = t('Close','关闭');
      input.value = ''; items = []; index = 0;
      const from = dialog.offsetHeight || line;
      dialog.showModal(); draw(from,340); matches.scrollTop = 0; input.focus();
    }
    trigger.addEventListener('click',openSearch);
    input.addEventListener('input',()=>{ items=[]; draw(); matches.scrollTop=0; });
    input.addEventListener('keydown', e=>{
      if (e.isComposing) return;
      if (e.key==='ArrowDown'||e.key==='ArrowUp') {
        e.preventDefault(); select(index+(e.key==='ArrowDown'?1:-1),true);
      } else if (e.key==='Enter') {
        e.preventDefault(); items[index]?.click();
      } else if (e.key==='Escape') {
        e.preventDefault(); e.stopPropagation(); dialog.close();
      }
    });
    matches.addEventListener('pointermove',e=>{
      const row = e.target.closest('[role=option]');
      if (row && row!==items[index]) select(items.indexOf(row));
    });
    // A result on this page rolls the panel up. On another page the panel stays, and fades out with the old page.
    const here = url => url.split('#')[0]===location.href.split('#')[0];
    matches.addEventListener('click',e=>{
      if (e.target.closest('[data-signal]')) {
        input.focus({preventScroll:true});
        transmission.open();
        return;
      }
      const a=e.target.closest('a');
      if (a && here(a.href)) dialog.close();
    });
    addEventListener('pagehide',()=>{dialog.close(); dialog.getAnimations({subtree:true}).forEach(a=>a.finish());});
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog) dialog.close();});
    dialog.addEventListener('close',async()=>{
      if (dialog.offsetHeight) pull(dialog.offsetHeight,200);
      await Promise.allSettled(dialog.getAnimations({subtree:true}).map(a=>a.finished));
      if (dialog.open) return;
      roll.forEach(a=>a.cancel()); matches.replaceChildren(); input.value=''; items=[];
    });
    document.addEventListener('keydown', e=>{
      if (e.defaultPrevented || !(e.ctrlKey||e.metaKey) || e.key.toLowerCase()!=='k') return;
      if (document.querySelector('#register:not([hidden])')) return;
      e.preventDefault(); openSearch();
    });
    RL.onChange(()=>{ if (dialog.open) draw(); });
  });
})();
