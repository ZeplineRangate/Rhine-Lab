(() => {
  'use strict';
  const { L, esc, staff:S } = RL;
  function observed() { /* HRI-071：关于正在看这份档案的人 */
    const st = S.st, n = new Set(st.read.map(x => x.id)).size, long = Object.entries(st.dwell).sort((a, b) => b[1] - a[1])[0], dead = st.req.filter(r => r.to === "0005" && r.state === "granted").length + st.req.filter(r => r.to === "0001" && r.state === "granted").length;
    const w = st.used.join(", ");
    return L([`Badges used at the front desk terminal: ${w}.\nRecords opened: ${n}.${long ? ` Stayed longest on ${long[0]}.` : ""}\nAccess requests: ${st.req.length}.${dead ? ` ${dead} approved by someone who was not here to approve it.` : ""}${st.lean ? `\nSays the plant in Greenhouse 2 leans toward: ${st.lean.o[0].toLowerCase()}.` : ""}\nRecommendation: none yet.`,
      `在前台终端用过的工牌：${st.used.join("、")}。\n打开过的档案：${n} 份。${long ? `停留最久的是 ${long[0]}。` : ""}\n申请调阅：${st.req.length} 次。${dead ? `其中 ${dead} 次的批准人当时并不在场。` : ""}${st.lean ? `\n称二号温室的植物朝向：${st.lean.o[1]}。` : ""}\n处理意见：暂无。`]);
  }
  const paras = s => s.split("\n").map(p => `<p>${esc(p)}</p>`).join("");

  function readings(item,rev) {
    const {head,rows} = rev.table;
    const lean = item.id === 'ECO-031' && rev.n === 1 && S.st.lean;
    const at = lean && lean.t ? [`${RL.clock(lean.t)}, badge`,`${RL.clock(lean.t)}，工牌`] : ['Badge','工牌'];
    const extra = lean ? [[lean.d, [`${at[0]} 4127. Leaning toward ${lean.o[0].toLowerCase()}.`,`${at[1]} 4127。朝向${lean.o[1]}。`]]] : [];
    const tr = (row,tag) => `<tr>${row.map(c=>`<${tag}>${esc(L(c))}</${tag}>`).join('')}</tr>`;
    return `<table class="readings"><thead>${tr(head,'th')}</thead><tbody>${rows.concat(extra).map(r=>tr(r,'td')).join('')}</tbody></table>`;
  }

  function trace(charts,t) {
    const end = Math.max(...charts.map(r=>r.chart));
    const pts = RL.TEMP.filter(p => p[0] <= end);
    const last = pts.at(-1)[0];
    const x = m => 40 + 566*m/end;
    const y = d => 192 - d*.38;
    const xticks = end===14 ? [0,2,4,6,8,10,12,14] : [0,4,8,12,14,18,21,end];
    const curve = list => list.map(([m,d])=>[x(m),y(d)].join(',')).join(' ');
    const label = t('Temperature over time','温度随时间变化');
    const none = t('No readings','无读数');
    const line = (r,i) => {
      const points = pts.filter(([m])=>m<=r.chart);
      const tail = points.at(-1);
      const col = i ? 'var(--pencil)' : 'currentColor';
      return `<polyline points="${curve(points)}" stroke="${col}" stroke-width="${i ? 2 : 2.6}" ${i?'stroke-dasharray="6 4"':''}/>
        <circle cx="${x(tail[0])}" cy="${y(tail[1])}" r="4" fill="${col}"/>`;
    };
    return `<figure class="trace"><figcaption><b>${label}</b>
        ${charts.map(r=>`<span>r${r.n}　${r.chart} min</span>`).join('')}</figcaption>
      <svg viewBox="0 0 638 228" role="img" aria-label="${label} · ${last} min, ${pts.at(-1)[1]} °C" fill="none">
        <defs><pattern id="missing" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L7 0" stroke="var(--line)" stroke-width="1"/></pattern></defs>
        ${[0,100,200,300,400].map(d=>`<path d="M40 ${y(d)}H606" stroke="var(--line)"/><text x="30" y="${y(d)+4}" text-anchor="end">${d}</text>`).join('')}
        ${xticks.map(m=>`<path d="M${x(m)} 40V197" stroke="var(--line)"/><text x="${x(m)}" y="212" text-anchor="middle">${m}</text>`).join('')}
        <text x="8" y="18">°C</text><text x="616" y="212">min</text>
        ${last<end ? `<rect x="${x(last)}" y="40" width="${606-x(last)}" height="152" fill="url(#missing)"/>
          <text x="${(x(last)+606)/2}" y="118" text-anchor="middle">${none}</text>`:''}
        ${charts.map(line).join('')}
      </svg></figure>`;
  }

  function material(data,t,icon) {
    if (!data) return '';
    const n = data.plate;
    const plate = n != null ? `<button data-inspect="plate" class="preview">
        <div class="mount">${plateBank.specimen(n)}</div>
        <span>${icon('plate')}${t(plateBank.plates[n].name, ['压制标本','轨道图','访客证','天文台底片'][n])} ${icon('arrow')}</span></button>` : '';
    const plans = data.plans ? `<button data-inspect="plans" class="plan-button">${icon('layers')}${t('Align the three drawings','叠合三份图纸')} ${icon('arrow')}</button>` : '';
    const photos = data.images.map(([src,en,zh],i)=>`<button class="photo" data-inspect="photo-${i}">
      <img src="assets/${src}.png" alt="">${esc(t(en,zh))} ${icon('arrow')}</button>`).join('');
    return plate || photos || plans ? `<section><h3>${t('Enclosures','随卷附件')}</h3>${plate}${plans}${photos}</section>` : '';
  }

  RL.renderReader = (v,h) => {
    const {t,person,sectionName,title,operation,ticket,icon,fileLink,links,stateText,bookmark} = h;
    const charts = v.revs.filter(r => r.ok && r.chart);
    const d = v.data;
    const versions = v.revs.map(r => {
      const by = r.transcript ? '<span class="origin">'+t('Transcript','档案摘录')+'</span>' : person(r.by);
      const dateline = `<header><b>r${r.n}</b><time>${r.d}</time>${by}</header>`;
      if (!r.ok) return `<article class="revision sealed">${dateline}<p>${icon('lock')} ${t('Clearance level ','所需权限等级 ')}${r.need}</p></article>`;
      return `<article class="revision">
        ${dateline}
        <div class="prose">${r.live ? paras(observed()) : ''}${r.text ? paras(L(r.text)) : ''}</div>
        ${r.note ? `<p class="memo">${esc(L(r.note))}</p>` : ''}
        ${r.table ? readings(v,r) : ''}
        ${charts.at(-1)===r ? trace(charts,t) : ''}
        </article>`;
    }).join('');
    const extra = d ? `<section class="pencil"><h3>${t('Marginalia','页边批注')}</h3>
        <p>${esc(L(d.annotation))}</p><p class="signature">— ${esc(L(d.signed))}</p></section>` : '';
    const subjects = d?.people?.length ? `<section><h3>${t('People mentioned','涉及人员')}</h3>
        <ul>${d.people.map(({badge,name}) =>
          `<li>${badge ? person(badge,L(name)) : esc(L(name))}</li>`).join('')}</ul></section>` : '';
    const seen = [...(RL.SEEN[v.id] || []),
      ...(v.id==='HRI-071' ? [['0074', RL.day(Date.now())]] : []),
      ...S.st.read.filter(x=>x.id===v.id).slice(-4).map(x=>[x.b,RL.day(x.t)+', '+RL.clock(x.t)])];
    const prevLoans = v.history.map(l=>`<li>${person(l.by)}<time>${l.out} – ${l.back}</time></li>`).join('');
    const related = links.map(x=>`<a class="xref" href="${fileLink(x.id)}"><b>${x.id}</b>
      <span>${esc(title(x))}</span>${icon(x.title?'arrow':'lock')}</a>`).join('');
    const request = operation(v,'ask')+ticket(v);
    return `<header class="reader-tools">
        <button id="back">${icon('back')}${t('Register','登记簿')}</button>
        <span>${esc(sectionName(v.sec))}　/　${v.id}</span><span class="reader-state">${stateText(v)}</span>
        ${bookmark(v)}
        <button data-edit-note aria-haspopup="dialog">${icon('note')}${v.note ? t('Edit note','编辑笔记') : t('Add note','写笔记')}</button>
        <button data-print>${icon('print')}${t('Print','打印')}</button>
      </header>
      <div class="folio">
        <div class="print-heading"><img src="../../assets/brand/mark-ink.png" alt="">
          <b>RHINE LAB</b><span>${esc(sectionName(v.sec))}</span></div>
        <div class="accession">${v.id}<i></i>${v.year}　 /　${v.pages} ${t(v.pages===1?'page':'pages','页')} <span class="barcode"></span></div>
        <div class="sheet">
          <h1>${esc(title(v))}</h1>
          ${d ? `<p class="abstract">${esc(L(d.summary))}</p>` : ''}
          ${versions}
          <div class="end-line">${v.id}　 /　${t('End of extract','摘录完')}</div>
        </div>
        <aside class="margins">
          <section><h3>${t('Keeper','保管人')}</h3>${person(v.keeper)}</section>
          ${request ? `<section>${request}</section>` : ''}
          ${v.note ? `<section class="my-note"><h3>${icon('lock')}${t('My note','我的笔记')}
            <button class="link" data-edit-note aria-haspopup="dialog">${t('Edit','编辑')}</button></h3>
            <p>${esc(v.note)}</p></section>` : ''}
          ${extra}
          ${material(d,t,icon)}
          ${subjects}
          ${related ? `<section><h3>${t('Cross-references','关联卷')}</h3>${related}</section>` : ''}
          ${v.pub ? `<section><h3>${t('Public notice','对外公告')}</h3>
            <a class="xref" href="../../newsroom.html#${encodeURIComponent(v.pub)}"><b>${esc(v.pub)}</b>
            <span>${t('Read in the newsroom','查看公告原文')}</span>${icon('arrow')}</a></section>` : ''}
          ${prevLoans ? `<section><h3>${t('Loan history','借阅记录')}</h3><ul>${prevLoans}</ul></section>` : ''}
          <section><h3>${t('Consulted by','调阅记录')}</h3><ul>${seen.map(([id,time])=>`<li>${person(id)}<time>${esc(time)}</time></li>`).join('')}</ul></section>
        </aside>
      </div>`;
  };
})();
