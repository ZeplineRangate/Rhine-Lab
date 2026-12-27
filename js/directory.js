/* 名录、工牌和本人工作台。借阅情况及题名始终按当前工牌读取。 */
(() => {
  'use strict';
  const {staff:S, L, esc, workspace:{icon, findPeople}} = window.RL;
  if (!S.me) return;
  const $ = s => document.querySelector(s);
  const query = $('#who'), staff = $('#staff'), preview = $('#person');
  const profile = $('#profile'), top = $('#profile-top'), desk = $('#desk');
  const tabs = $('#desk-switch'), content = $('#desk-content');
  const label = (en, zh) => L([en,zh]);
  const door = p => p === S.me
    ? [label('Front desk terminal','前台终端'), label('now','现在')]
    : [L(p.door[0]), RL.when(p.door[1])];
  const row = (k,v) => v ? `<div><dt>${L(k)}</dt><dd>${v}</dd></div>` : '';
  const record = id => 'archive/index.html#record/' + id;
  const current = () => RL.person(location.hash.slice(1));
  let selected = current() || S.me;
  let listY = 0;
  let active = history.state?.desk;
  query.value = new URLSearchParams(location.search).get('q') || '';
  $('#to-list').insertAdjacentHTML('afterbegin', icon('back'));
  $('#out').insertAdjacentHTML('beforeend', icon('leave'));

  function facts(p) {
    const last = door(p);
    const since = label(p.since, p.since.replace(' to ', ' 至 ').replace(', ', '，'));
    return row(['With us since','入职'],esc(since))
      + row(['State','状态'],esc(L(p.state)))
      + row(['Last door','最后一次刷卡'],esc(last[0])+'<br>'+esc(last[1]))
      + row(['Note','备注'],p.note && esc(L(p.note)));
  }

  function card(p) {
    preview.hidden = !p;
    if (!p) { preview.replaceChildren(); return; }
    const refs = p.see.map(id => `<a class="link" href="${record(id)}">${id}</a>`).join(' ');
    preview.innerHTML = `<a class="view-badge" href="#${p.id}">${RL.badge(p)}
        <span>${label('View staff file','查看人员档案')}${icon('arrow')}</span></a>
      <dl>${row(['Role','职位'],esc(L(p.role)))}${facts(p)}${row(['Records','相关档案'],refs)}</dl>`;
    RL.prints(preview);
  }
  function list() {
    const hits = findPeople(query.value);
    if (!hits.includes(selected)) selected = hits[0];
    staff.innerHTML = hits.map(p => `<tr data-id="${p.id}"${p===selected?' class="on"':''}>
      <td>${p.id}</td><td><a href="#${p.id}">${esc(L(p.name))}</a></td><td class="code">${p.sec}</td>
      <td>${esc(L(p.state))}</td><td>${esc(door(p).join(label(', ','，')))}</td></tr>`).join('')
      || `<tr><td colspan="5">${label('No one by that name has ever worked here.','这里从来没有过这个人。')}</td></tr>`;
    card(selected);
  }
  function point(e) {
    const tr = e.target.closest('tr[data-id]');
    if (!tr || tr.dataset.id === selected?.id) return;
    staff.querySelector('.on')?.classList.remove('on');
    tr.classList.add('on');
    selected = RL.person(tr.dataset.id);
    card(selected);
  }
  staff.addEventListener('pointerover',point);
  staff.addEventListener('focusin',point);
  staff.addEventListener('click',e => {
    const tr = e.target.closest('tr[data-id]');
    if (tr && !e.target.closest('a')) location.hash = tr.dataset.id;
  });
  query.addEventListener('input',list);

  function title(v) {
    return v.title ? esc(L(v.title))
      : `<span class="withheld">${label('Title withheld','题名不公开')}${icon('locked')}</span>`;
  }
  function file(p) {
    const refs = p.see.map(id => RL.view(id)).filter(Boolean);
    top.innerHTML = `<div>${RL.badge(p)}</div>
      <div class="file-facts"><h1>${esc(L(p.name))}</h1><dl>${facts(p)}</dl></div>
      <section class="file-refs"><h2>${label('Related records','相关档案')}<small>${refs.length}</small></h2>
        ${refs.map(v => `<a href="${record(v.id)}"><b>${v.id}</b><span>${title(v)}</span>${icon('arrow')}</a>`).join('')
          || `<p>${label('No records on file.','暂无相关档案。')}</p>`}
      </section>`;
    RL.prints(top);
  }

  const titles = {
    loans:['On loan','借阅中'], saved:['Bookmarks','书签'],
    notes:['My notes','私人笔记'], read:['Reading history','阅读记录']
  };
  const empty = {
    loans:['No records on loan.','目前没有借阅中的档案。'],
    saved:['Bookmark a record to keep it here.','在卷内添加书签，便可在这里找到它。'],
    notes:['Private notes you write in a record will appear here.','在卷内写下的私人笔记会保存在这里。'],
    read:['No reading history yet.','暂无阅读记录。']
  };
  function entry(item) {
    const v = RL.view(item.id);
    if (!v) return '';
    const loan = active === 'loans';
    const href = loan ? 'archive/index.html#select/'+v.id : record(v.id);
    const when = loan ? label('Out ','借出 ')+esc(item.out) + (item.due
      ? `<span class="${item.late?'late':''}">${item.late?label('Overdue','逾期'):label('Due','到期')} ${esc(item.due)}</span>` : '')
      : RL.day(item.t)+'　'+RL.clock(item.t,true);
    const note = active==='notes' ? `<span class="desk-note">${esc(item.text)}</span>` : '';
    const remove = label('Remove bookmark','移除书签')+' '+v.id;
    return `<li><a href="${href}"><b>${v.id}</b><span>${title(v)}${note}</span><small>${when}</small>
        ${loan?`<span class="slip-link">${label('Loan slip','借阅单')}</span>`:''}${icon('arrow')}</a>
        ${active==='saved'?`<button type="button" data-remove="${v.id}" title="${remove}" aria-label="${remove}">${icon('bookmark')}</button>`:''}</li>`;
  }
  function work() {
    const data = RL.desk();
    if (!Object.hasOwn(titles,active)) active = Object.keys(titles).find(key=>data[key].length) || 'saved';
    tabs.innerHTML = Object.entries(titles).map(([key,name]) =>
      `<button type="button" data-desk="${key}" aria-pressed="${active===key}" aria-controls="desk-content">${L(name)}<small>${data[key].length}</small></button>`
    ).join('');
    content.innerHTML = data[active].length ? `<ul>${data[active].map(entry).join('')}</ul>`
      : `<p>${L(empty[active])}<a href="archive/index.html">${label('Browse archive','浏览档案')}${icon('arrow')}</a></p>`;
  }
  tabs.addEventListener('click', e => {
    const tab = e.target.closest('[data-desk]');
    if (!tab || current()!==S.me) return;
    active = tab.dataset.desk;
    history.replaceState({...history.state,desk:active},'');
    work();
    tabs.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  });
  content.addEventListener('click',e => {
    const button = e.target.closest('[data-remove]');
    if (!button || current()!==S.me) return;
    const id = button.dataset.remove;
    if (RL.view(id)?.saved) RL.act('save',id);
  });

  function render() {
    const p = current();
    const own = !!p && p === S.me;
    profile.hidden = !p;
    $('#directory').hidden = !!p;
    desk.hidden = $('#out').hidden = !own;
    if (!own) { tabs.replaceChildren(); content.replaceChildren(); }
    if (p) {
      selected = p;
      file(p);
      if (own) work();
    } else {
      top.replaceChildren();
      list();
    }
  }
  function navigate() {
    const p = current();
    if (profile.hidden && p) listY = window.scrollY;
    // log() already notifies subscribers. Never log during a redraw.
    if (p && p!==S.me) S.log([`looked up badge ${p.id}`,`查看工牌 ${p.id}`]);
    else render();
    window.scrollTo(0,p ? 0 : listY);
  }
  RL.onChange(render);
  window.addEventListener('hashchange',navigate);
  const p = current();
  if (p && p!==S.me) S.log([`looked up badge ${p.id}`,`查看工牌 ${p.id}`]);
})();
