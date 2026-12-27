// One closed entry, already signed. The two leaves never change; only the circulation desk adds lines below them.
(() => {
  'use strict';
  const shift = '1102.12.24-N';
  const dates = ['1102.12.24','1102.12.25'];
  const {esc} = RL;
  const link = id => `<a class="link" href="#select/${id}">${esc(id)}</a>`;

  RL.nightRegister = (records, {t,icon}) => {
    const leaves = [
      [
        ['19:04', t('Took over. The lights on the west side of Greenhouse 2 are working. The shade facing the corridor has been secured again.', '接班。二号温室西侧照明正常。走廊方向的遮光板已经重新固定。')],
        ['20:17', t('Returned ','归还 ') + link('ECO-068') + t('. Forgot yesterday. Sorry.', '。昨天忘了，抱歉。')],
        ['22:00', t('Roll call complete. Two people from Engineering are still in the basement. They said not to wait up.', '点名完成。工程科还有两个人在地下室，他们说不用等。')],
        ['23:36', t('Cleaned the light table. The red mark came off the lens. Please stop using the scarf with the rustproofing paint on it to wipe the lens. The lens tissue is right there in the second drawer.', '清洁阅片台。镜头上的红色污迹已经擦掉了。请不要再用那条沾过防锈漆的围巾擦镜头，清洁纸就在第二个抽屉里。')]
      ],
      [
        ['00:12', t('Elevator 3 stopped on level 19. No one was using it.', '三号电梯停在十九层。无人使用。')],
        ['02:00', t('Readings taken in Greenhouse 2. The plant is leaning toward the street.', '二号温室完成读数。植株朝向临街一侧。')],
        ['05:48', t('Checked the exterior lights. There’s still a lamp on by the window on level 19. Going to call General Affairs.\n\nChecked last month’s register.\n\nNo need to call.', '巡查外墙照明。十九层靠窗的位置还有一盏灯亮着，准备通知总务科。\n\n查了上个月的值班记录。\n\n不需要通知。')],
        ['06:56', t('Handing over. We’re almost out of lens tissue.', '交班。清洁纸快用完了。')]
      ]
    ];

    // Everything returned at the desk goes into the circulation supplement, never into her entry.
    const other = [];
    for (const v of records) for (const h of v.history) {
      if (!h.shift || !h.back || (h.shift.id === shift && h.by === '4127')) continue;
      other.push([h.back,h.shift.id,h.by,link(v.id)]);
    }
    const page = (entries,i) => `<article class="night-leaf">
      <header><time>${dates[i]}</time><span>${i ? t('Same shift, continued','同一值班班次') : '4127　E. Mercer'}</span></header>
      <ol>${entries.map(([time,line]) =>
        `<li><time>${time}</time><p>${line}</p></li>`).join('')}</ol>
    </article>`;
    const supplement = other.length ? `<section class="other-returns">
      <h2>${t('Circulation supplement','借还附页')}</h2>
      <table class="readings"><thead><tr><th>${t('Shift','班次')}</th><th>${t('Returned','归还时间')}</th><th>${t('Badge','工牌')}</th><th>${t('Accession no.','卷号')}</th></tr></thead>
      <tbody>${other.sort(([a],[b])=>b.localeCompare(a)).map(([when,key,by,id])=>
        `<tr><td>${esc(key)}</td><td>${esc(when)}</td><td>${esc(by)}</td><td>${id}</td></tr>`).join('')}</tbody></table>
    </section>` : '';
    return `<header class="reader-tools"><button id="back">${icon('back')}${t('Register','登记簿')}</button>
        <span>${t('Reading room','阅览室')}</span><span>19:00 — 07:00</span></header>
      <div class="night-book">
        <header><h1>${t('Night shift register','夜班日志')}</h1><span>RHINE LAB　 /　${shift}</span></header>
        <div class="night-spread" style="--rows:${Math.max(...leaves.map(l=>l.length))}">${leaves.map(page).join('')}</div>
        ${supplement}
      </div>`;
  };
})();
