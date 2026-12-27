(() => {
  'use strict';
  const { staff, L, esc } = RL;
  if (!staff.me) return;
  const { transmission } = RL.workspace;
  const $ = selector => document.querySelector(selector);
  const t = (en, zh) => L([en, zh]);
  const sectionFor = code => RL.sections.find(s => s.code === code);
  const sectionName = code => L(sectionFor(code)?.name || ['Independent', '独立卷']);
  const title = item => item.title ? L(item.title) : t('Title withheld', '题名不公开');
  const fileLink = id => '#record/' + id;
  const register = $('#register');
  const reader = $('#reader');
  const rows = $('#archive-rows');
  const query = $('#query');
  const section = $('#section');
  const instrument = $('#instrument');
  const shelf = $('#shelf');

  const staffId = staff.me.id;
  let selected = '';
  let opened = '';
  let journal = false;
  let scope = 'all';
  let sort = 'id';
  let direction = 1;
  let home = null;
  let records = [];
  let matches = [];
  let byId = new Map();
  let shelfAPI;
  let lastLang = '';
  let returnReceipt = '';
  let readingSince = 0;

  // HRI-071 counts time spent reading, excluding background tabs.
  function finishReading() {
    if (!readingSince || !opened || staff.me?.id!==staffId) return;
    const times = staff.st.dwell;
    times[opened] = (times[opened] || 0) + Date.now() - readingSince;
    readingSince = 0;
    staff.save();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) finishReading();
    else if (opened) readingSince = Date.now();
  });

  function fullName(id) {
    const p = RL.person(id);
    if (!p) return id;
    return p.name[0] === 'Name on request' ? sectionName(p.sec) : L(p.name);
  }

  function person(id, name = fullName(id)) {
    if (!RL.person(id)) return esc(id);
    return `<a class="archive-person" href="../people.html#${id}"><span>${id}</span> ${esc(name)}</a>`;
  }

  function rule(item) {
    if (item.access.rule === 'list') return t('Distribution list only', '仅限分发名单');
    return t('Clearance level ', '所需权限等级 ') + item.access.need;
  }

  function ticket(item) {
    const request = item.request;
    if (!request) return '';
    const state = {
      sent: t('Awaiting reply', '等待答复'), refused: t('Declined', '已拒绝'), granted: t('Approved', '已批准')
    };
    return `<section class="ticket">
      <strong>${state[request.state]}</strong>
      <div>${person(request.to)} · ${t('Requested', '申请')} ${request.asked}
        ${request.answered ? ' · '+t('Answered','答复')+' '+request.answered : ''}</div>
      ${request.reply ? `<p>${esc(L(request.reply))}</p>` : ''}
    </section>`;
  }

  const icons = {
    box: 'M3 4h18v16H3ZM3 9h18M10 13h4',
    loan: 'M5 3h14v18H5ZM8 8h8M8 12h8M8 16h5',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    bookmark: 'M6 3h12v18l-6-4-6 4Z',
    note: 'M18 14v7H3V6h7M8 16l1-4L19 2l3 3-10 10Z',
    print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6ZM17 11h2',
    plate: 'M2 5h20v14H2ZM5 8h3m8 8h3M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    arrow: 'M3 12h18m-7-7 7 7-7 7',
    back: 'M21 12H3m7-7-7 7 7 7',
    layers: 'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5'
  };
  const icon = name => `<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
  function bookmark(v) {
    const label = v.saved ? t('Remove bookmark','取消书签') : t('Add bookmark','添加书签');
    return `<button type="button" data-bookmark="${v.id}" aria-pressed="${v.saved}" title="${label}"
      aria-label="${t('Bookmark','书签')} ${v.id}">${icon('bookmark')}${v.saved ? t('Bookmarked','已收藏') : t('Bookmark','加书签')}</button>`;
  }
  const hasAttachment = v => v.data && (v.data.plate != null || v.data.images.length || v.data.plans);
  const canRead = v => !!v && v.actions.includes('open') && v.access.read !== 'none' && !!v.title;
  function stateText(v) {
    if (v.loan?.late) return t('Overdue', '逾期');
    if (v.loan) return t('On loan', '借出');
    if (v.access.read === 'some') return t('Partial access', '部分可读');
    if (v.access.read === 'none') return t('Restricted', '受限');
    return t('Available', '可调阅');
  }

  function operation(item, action) {
    if (!item.actions.includes(action)) return '';
    const label = {
      open: t('Open record', '打开卷宗'), return: t('Register return', '登记归还'),
      remind: t('Send reminder', '催还'), ask: t('Request access', '申请调阅')
    };
    return `<button class="act" data-action="${action}" data-id="${item.id}">${label[action]} ${icon('arrow')}</button>`;
  }

  // Filter on the same redacted snapshot used for painting the register.
  function loadViews() {
    records = RL.list().map(v => {
      if (v.access.rule === 'list' && !v.title) {
        return { ...v, pages:null, openOn:null, revs:null, see:[], history:[], data:null };
      }
      return v;
    });
    byId = new Map(records.map(v => [v.id, v]));
  }

  const normalized = text => text.toLowerCase().replace(/[\s._#·-]/g,'');
  function indexText(v) {
    const fields = [v.id, v.year, v.keeper, fullName(v.keeper)];
    if (v.title) fields.push(...v.title);
    if (v.loan) fields.push(v.loan.by, fullName(v.loan.by));
    for (const rev of v.revs || []) {
      if (!rev.ok) continue;
      fields.push(rev.by, fullName(rev.by), ...(rev.text || []), ...(rev.note || []));
      if (rev.table) fields.push(...rev.table.rows.flat(2));
    }
    if (v.data) {
      fields.push(...v.data.summary, ...v.data.annotation, ...v.data.signed);
      for (const {badge,name} of v.data.people) {
        fields.push(...name);
        if (badge) fields.push(badge,...RL.person(badge).name);
      }
    }
    return normalized(fields.join(' '));
  }

  function resultSet() {
    const raw = query.value.trim();
    const terms = raw.toLowerCase().split(/\s+/).map(normalized).filter(Boolean);
    const exact = RL.records.norm(raw) || raw.toUpperCase();
    const scoped = {
      all: () => true,
      loans: v => !!v.loan,
      late: v => !!v.loan?.late,
      requested: v => !!v.request,
      material: hasAttachment
    };
    const filtered = records.filter(v => {
      if (section.value && v.sec !== section.value || !scoped[scope](v)) return false;
      if (!terms.length || v.id === exact) return true;
      const haystack = indexText(v);
      return terms.every(word => haystack.includes(word));
    });
    const collator = new Intl.Collator(document.documentElement.lang, {numeric:true});
    filtered.sort((a,b) => {
      if (a.id === exact || b.id === exact) return Number(b.id === exact) - Number(a.id === exact);
      const cmp = sort === 'title' ? collator.compare(title(a),title(b)) :
        sort === 'id' ? collator.compare(a.id,b.id) : (a[sort] || 0) - (b[sort] || 0);
      return cmp * direction || collator.compare(a.id,b.id);
    });
    if (transmission.matches(raw)) filtered.unshift(transmission);
    return filtered;
  }

  function menu() {
    const current = section.value;
    section.innerHTML = `<option value="">${t('All sections','全部科室')}</option>` +
      [...RL.sections.map(s => s.code), 'X'].map(c =>
        `<option value="${c}">${esc(sectionName(c))}</option>`).join('');
    section.value = current;
    section.setAttribute('aria-label', t('Section','科室'));
    query.setAttribute('aria-label',t('Search archive','检索档案'));
    $('#clear').textContent = t('Reset','重置');
    $('#scope').innerHTML = [
      ['all',t('All records','全部档案')], ['loans',t('On loan','借出')],
      ['late',t('Overdue','逾期')], ['requested',t('My requests','我的申请')],
      ['material',t('Attachments','附有原件')]
    ].map(([id,name]) => `<button data-scope="${id}">${name}</button>`).join('');
  }

  function headings() {
    const columns = [
      ['id',t('Accession no.','卷号')], ['title',t('Title','题名')],
      ['pages',t('Pages','页数')], ['year',t('Year','年份')], ['',t('Status','状态')]
    ];
    $('#column-head').innerHTML = columns.map(([field,label]) =>
      field ? `<button data-sort="${field}">${label}${sort === field ? (direction === 1 ? ' ↑':' ↓') : ''}</button>`
            : `<span>${label}</span>`).join('');
    for (const b of document.querySelectorAll('[data-scope]')) b.setAttribute('aria-pressed', b.dataset.scope === scope);
    $('#count').textContent = matches.length;
  }

  function entry(v) {
    if (v===transmission) return `<button type="button" class="columns entry" data-row="${v.id}"
        aria-pressed="${selected===v.id}" aria-haspopup="dialog">
      <span class="serial">${RL.workspace.icon('signal')}${v.id}</span><strong>${v.title()}</strong>
      <span>—</span><span>1099</span><span class="condition">${icon('arrow')}</span>
    </button>`;
    const kind = v.loan ? 'loan' : !canRead(v) ? 'lock' : hasAttachment(v) ? 'plate' : 'box';
    return `<button class="columns entry" data-row="${v.id}" aria-pressed="${v.id === selected}">
      <span class="serial">${icon(kind)}${v.id}</span><strong>${esc(title(v))}</strong>
      <span>${v.pages ?? '—'}</span><span>${v.year}</span>
      <span class="condition ${v.loan ? 'out' : ''}">${stateText(v)}</span>
    </button>`;
  }

  function locate(el, parent) {
    if (!el) return;
    const top = el.offsetTop, height = el.offsetHeight;
    if (top < parent.scrollTop || top + height > parent.scrollTop + parent.clientHeight) {
      parent.scrollTop = top - (parent.clientHeight - height)/2;
    }
  }

  function displayShelf(item) {
    if (!item) {
      $('#bay-name').textContent = t('Shelf index','架位索引');
      $('#bay-floor').textContent = '';
      $('#position').textContent = '';
      shelf.hidden = true;
      return;
    }
    shelf.hidden = false;
    const extra = item.id.startsWith('RL-');
    const floor = sectionFor(item.sec)?.floor;
    $('#bay-name').textContent = extra ? t('Supplementary files','补充卷') : sectionName(item.sec);
    $('#bay-floor').textContent = extra ? 'RL' : floor ? t('Level ','楼层 ')+floor : '';
    const items = records.filter(v => extra ? v.id.startsWith('RL-') : v.sec === item.sec && !v.id.startsWith('RL-'))
      .map(v => ({id:v.id, sec:v.sec, pages:v.pages, year:v.year, loan:v.loan, title:v.title}));
    $('#position').textContent = item.id + '   /   ' + (items.findIndex(v=>v.id===item.id)+1) + '  '+t('of','／')+'  '+items.length;
    if (!shelfAPI && RL.mountShelf) shelfAPI = RL.mountShelf(shelf, chooseSpine);
    shelfAPI?.update({items,selected:item.id});
  }

  const fact = (key,val) => `<div><dt>${key}</dt><dd>${val}</dd></div>`;
  function paintSlip(item) {
    const slip = $('#slip');
    if (!item) {
      slip.hidden = true;
      slip.innerHTML = '';
      return;
    }
    slip.hidden = false;
    const last = item.history.at(-1);
    const loan = item.loan;
    const facts = [fact(t('Keeper','保管人'),person(item.keeper))];
    let actions = '';
    if (loan) {
      facts.push(fact(t('Borrower','借阅人'),person(loan.by)), fact(t('Out since','借出日'),loan.out));
      if (loan.due) facts.push(fact(t('Due','应还日'),loan.due));
      actions = operation(item,'return') + operation(item,'remind');
      if (loan.reminded) actions += esc(t('Reminder sent ','已催还 ')+loan.reminded);
    } else {
      if (last) facts.push(fact(t('Returned','归还时间'),last.back));
      if (canRead(item)) {
        if (item.access.read==='some') facts.push(fact(t('Access','权限'),stateText(item)));
        actions = operation(item,'open');
      } else {
        facts.push(fact(t('Year','年份'),item.year), fact(t('Access','调阅条件'),rule(item)));
        actions = operation(item,'ask');
      }
    }
    const notice = returnReceipt === item.id && scope !== 'all' ? t('Return receipt','归还回执') : sectionName(item.sec);
    slip.innerHTML = `<div class="slip-copy">
      <div class="accession">${item.id}<i></i>${esc(notice)}</div>
      <h2>${esc(title(item))}</h2>
      <dl>${facts.join('')}</dl>${ticket(item)}
      </div><div class="operations">${bookmark(item)}${actions}</div>`;
  }

  function drawList(follow=false) {
    matches = resultSet();
    if (!matches.some(v => v.id===selected) && !(returnReceipt && selected === returnReceipt)) selected = matches[0]?.id || '';
    headings();
    const visible = matches.map(entry).join('');
    rows.innerHTML = visible || `<p class="empty">${t('No matching records.','没有符合条件的案卷。')}</p>`;
    displaySelection();
    if (follow) locate(rows.querySelector('[aria-pressed=true]'), rows);
  }

  function displaySelection() {
    const item = byId.get(selected);
    RL.viewing = item?.id || '';
    displayShelf(item);
    paintSlip(item);
  }

  function remember(id) {
    if (id===transmission.id) id = '';
    history.replaceState(null, '', location.pathname+location.search+(id ? '#select/'+id : '#register'));
  }

  function select(id) {
    if (id!==transmission.id && !byId.has(id)) return;
    returnReceipt = '';
    rows.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed',false);
    selected = id;
    remember(id);
    const button = rows.querySelector(`[data-row="${id}"]`);
    button?.setAttribute('aria-pressed',true);
    displaySelection();
    locate(button,rows);
  }

  function reset() {
    query.value = '';
    section.value = '';
    scope = 'all';
    returnReceipt = '';
    sort = 'id';
    direction = 1;
  }

  function chooseSpine(id) {
    if (!byId.has(id)) return;
    if (!matches.some(v=>v.id===id)) {
      reset();
      selected = id;
      drawList(true);
      remember(id);
    } else select(id);
  }

  function filter() {
    selected = returnReceipt = '';
    rows.scrollTop = 0;
    drawList();
    remember(selected);
  }

  function closeReader() {
    finishReading();
    journal = false;
    opened = '';
    reader.hidden = true;
    reader.replaceChildren();
    register.hidden = false;
    if (home) {
      selected = home.id;
      rows.scrollTop = home.top;
      shelf.scrollTop = home.shelf;
      home = null;
    }
  }

  // Keep the editor outside #reader. State changes replace the folio, never
  // an in-progress draft or the selection inside its textarea.
  function editNote(item) {
    const dialog = document.createElement('dialog');
    dialog.id = 'private-note';
    dialog.setAttribute('aria-labelledby','note-heading');
    dialog.innerHTML = `<form>
      <header><h2 id="note-heading">${t('My note','我的笔记')}</h2>
        <span>${icon('lock')}${t('Only visible to badge ','仅限工牌 ')}${staffId}${t('',' 查看')}</span></header>
      <label for="draft"><b>${item.id}</b>　${esc(title(item))}</label>
      <textarea id="draft" rows="6" autofocus></textarea>
      <p role="alert" hidden></p>
      <footer>
        <button type="button" class="link" data-delete-note ${item.note ? '' : 'hidden'}>${t('Delete note','删除笔记')}</button>
        <button type="button" data-cancel-note>${t('Cancel','取消')}</button>
        <button type="submit" class="act" aria-keyshortcuts="Control+Enter Meta+Enter" title="Ctrl + Enter">${t('Save note','保存笔记')}</button>
      </footer></form>`;
    const field = dialog.querySelector('textarea');
    const save = dialog.querySelector('[type=submit]');
    const remove = dialog.querySelector('[data-delete-note]');
    const alert = dialog.querySelector('[role=alert]');
    let original = item.note;
    let deleting = false;
    field.value = original;
    save.disabled = !original;
    function warn(text) {
      alert.hidden = false;
      alert.textContent = text;
    }
    function commit(erase) {
      if (item.id!==opened || staffId!==staff.me?.id || !canRead(byId.get(opened))) {
        dialog.close();
        return;
      }
      const current = byId.get(opened).note;
      if (current!==original) {
        original = current;
        warn(t('This note changed in another tab. Repeat to overwrite it or cancel to see the latest note.',
          '另一标签页已修改笔记。重复操作将覆盖最新内容，取消可查看最新笔记。'));
        return;
      }
      const value = field.value.trim();
      if (!erase && !value) return;
      if (RL.note(item.id,erase ? '' : value)) dialog.close();
    }
    field.oninput = () => {
      save.disabled = !field.value.trim();
      if (deleting) {
        deleting = false;
        remove.textContent = t('Delete note','删除笔记');
        alert.hidden = true;
      }
    };
    field.onkeydown = e => {
      if (!e.isComposing && (e.ctrlKey || e.metaKey) && e.key==='Enter') {
        e.preventDefault();
        commit(false);
      }
    };
    dialog.querySelector('form').onsubmit = e => { e.preventDefault(); commit(false); };
    dialog.querySelector('[data-cancel-note]').onclick = () => dialog.close();
    remove.onclick = () => {
      if (deleting) return commit(true);
      deleting = true;
      remove.textContent = t('Confirm deletion','确认删除');
      warn(t('Delete this note from My Desk?', '从我的工作台删除这条笔记？'));
    };
    dialog.onclose = () => {
      dialog.remove();
      if (item.id===opened && !reader.contains(document.activeElement)) {
        reader.querySelector('[data-edit-note]')?.focus({preventScroll:true});
      }
    };
    document.body.append(dialog);
    dialog.showModal();
    field.setSelectionRange(original.length,original.length);
  }

  function paintReader(item) {
    RL.viewing = item.id;
    const linked = new Set(item.see);
    for (const v of records) if (canRead(v) && v.see.includes(item.id)) linked.add(v.id);
    // A citation in a readable source can point at a sealed item. Never infer a link
    // from the contents of a sealed file or use its real title.
    const links = Array.from(linked, id => byId.get(id)).filter(v => v && (v.title || item.see.includes(v.id)) && v.id !== item.id);
    reader.innerHTML = RL.renderReader(item, {
      t, person, sectionName, title, rule, operation, ticket, icon, fileLink, links, stateText, bookmark
    });
  }

  function paintJournal() {
    RL.viewing = '';
    reader.innerHTML = RL.nightRegister(records, {t,icon});
  }

  function refresh() {
    if (!staff.me || staffId !== staff.me.id) {
      $('#private-note')?.close();
      instrument.close();
      document.body.hidden = true;
      location.reload();
      return;
    }
    loadViews();
    if (lastLang !== document.documentElement.lang) {
      menu();
      lastLang = document.documentElement.lang;
    }
    if (journal) { paintJournal(); return; }
    const item = byId.get(opened);
    if (!canRead(item)) $('#private-note')?.close();
    if (instrument.open && !item?.data) instrument.close();
    if (canRead(item)) { paintReader(item); return; }
    if (opened) closeReader();
    const start = !selected && !query.value && !section.value && scope==='all';
    if (start) selected = records.find(v=>v.loan?.mine)?.id || 'RL-EC-044';
    drawList(start);
  }

  function route() {
    $('#private-note')?.close();
    if (instrument.open) instrument.close();
    const hash = location.hash.slice(1);
    const id = hash.replace(/^(record|select)\//,'').toUpperCase();
    const item = byId.get(id);
    if (hash==='night' || (canRead(item) && !hash.startsWith('select/'))) {
      if (!opened && !journal) {
        if (item && id !== selected) {
          if (!matches.some(v=>v.id===id)) reset();
          selected = id;
          drawList(true);
        }
        home = {id:selected, top:rows.scrollTop, shelf:shelf.scrollTop};
      }
      finishReading();
      journal = hash==='night';
      opened = journal ? '' : id;
      if (opened && !document.hidden) readingSince = Date.now();
      register.hidden = true;
      reader.hidden = false;
      RL.viewing = id;
      window.scrollTo(0,0);
      // act emits the shared state synchronously. A redraw must never log another open.
      if (journal) paintJournal();
      else if (!RL.act('open',id)) refresh();
      reader.focus({preventScroll:true});
      return;
    }
    const returning = !!opened || journal;
    if (returning) {
      closeReader();
      const top = rows.scrollTop;
      drawList();
      rows.scrollTop = top;
      window.scrollTo(0,0);
    }
    if (item && !(returning && hash.startsWith('select/') && selected===id)) chooseSpine(id);
    if (returning) rows.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }

  function open(id) {
    if (id===transmission.id) return transmission.open();
    if (canRead(byId.get(id))) location.hash = fileLink(id);
  }

  function back() {
    const id = home?.id || '';
    history.replaceState(null,'',id ? '#select/'+id : '#register');
    route();
  }

  query.addEventListener('input',filter);
  query.addEventListener('keydown',e => { if (e.key==='Enter' && !e.isComposing) open(selected); });
  section.addEventListener('change',filter);
  $('#main').addEventListener('click',event => {
    const b = event.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.row===transmission.id) transmission.open();
    else if (d.row) select(d.row);
    else if (d.scope) { scope=d.scope; filter(); }
    else if (d.sort) {
      direction = sort===d.sort ? -direction : 1;
      sort = d.sort;
      drawList(true);
    } else if (b.id==='clear') {
      reset(); filter();
    } else if (d.bookmark && byId.has(d.bookmark)) {
      const root = opened ? reader : register;
      if (RL.act('save',d.bookmark)) root.querySelector('[data-bookmark]')?.focus({preventScroll:true});
    } else if (b.hasAttribute('data-edit-note') && canRead(byId.get(opened))) {
      editNote(byId.get(opened));
    } else if (b.hasAttribute('data-print') && canRead(byId.get(opened))) {
      window.print();
    } else if (d.action==='open') open(d.id);
    else if (d.action && byId.get(d.id)?.actions.includes(d.action)) {
      if (d.action==='return') returnReceipt=d.id;
      if (!RL.act(d.action,d.id)) returnReceipt='';
    } else if (b.id==='back') back();
    else if (d.inspect && byId.get(opened)?.data) RL.inspect(byId.get(opened),d.inspect,instrument,t);
  });
  rows.addEventListener('dblclick',e => open(e.target.closest('[data-row]')?.dataset.row));
  rows.addEventListener('keydown',e => {
    const row = e.target.closest('[data-row]');
    if (!row) return;
    if (e.key==='Enter') {
      e.preventDefault();
      select(row.dataset.row);
      open(row.dataset.row);
    }
    if (['ArrowUp','ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const next = e.key==='ArrowUp' ? row.previousElementSibling : row.nextElementSibling;
      if (next) { select(next.dataset.row); next.focus({preventScroll:true}); }
    }
  });
  function focusSearch() {
    if ($('#log').classList.contains('on')) $('#strip').click();
    query.focus();
    query.select();
  }
  document.addEventListener('click', e => {
    if (!register.hidden && e.target.closest('#quick-find')) focusSearch();
  });
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.isComposing || $('dialog[open]')) return;
    if (!register.hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='k') {
      e.preventDefault();
      focusSearch();
    } else if (e.key==='Escape' && (opened || journal) && !$('#log').classList.contains('on')) back();
  });

  RL.onChange(refresh);
  // Row heights follow the viewport. Keep the accession in sight when it changes.
  const frame = new ResizeObserver(() => {
    if (!register.hidden) locate(rows.querySelector('[aria-pressed=true]'),rows);
  });
  frame.observe(rows);
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  const initialQuery = new URLSearchParams(location.search).get('q')?.trim();
  if (initialQuery && !location.hash) {
    query.value = initialQuery;
    filter();
  } else route();
})();
