// Each drawing has its own local x=0 registration axis.
window.initPlans = function initPlans(el) {
  const repeat = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
  const path = (d, attrs='') => `<path d="${d}" ${attrs}/>`;
  const ring = (x,y,r,ry=r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}"/>`;
  const text = (x,y,s,anchor='middle',size=9) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="currentColor" stroke="none" font-family="Space,monospace" letter-spacing="1" font-size="${size}">${s}</text>`;
  const mirror = s => s + `<g transform="scale(-1 1)">${s}</g>`;
  const ticks = (r,n) => repeat(n,i => path(`M0 ${-r}v${i%6?3:8}`,`transform="rotate(${360*i/n})"`));
  const cross = (x,y) => path(`M${x-7} ${y}h14m-7 -7v14`) + ring(x,y,3);
  const plate = (i,title,color,layers) => `<g data-sheet="${i}" color="${color}">
    <g stroke-width=".65" opacity=".62">
      ${mirror(cross(107,26)+cross(107,374)+path('M86 26H9M86 374H9M107 47V353'))}
      ${repeat(2,j=>path('M-93 '+(26+j*348)+'H93','stroke-dasharray="1 4"'))}
    </g>
    <g data-paper="">
      ${text(0,18,'0'+(i+1)+'   /   '+title)}
      <g opacity=".32" stroke-width=".7">
        ${mirror(repeat(63,j=>path('M107 '+(45+5*j)+'h-'+(j%5?3:8))))}
        ${path('M0 35V365 M-98 200H98','stroke-dasharray="7 5 1 5"')}
        ${mirror(path('M25 42H93V73M93 331V357H45'))}
      </g>
      ${text(0,389,['RL  /  ARC–01','RL  /  WELL','RL  /  FOCUS'][i])}
    </g>${layers}
  </g>`;

  const hull = `<g transform="translate(0 113) rotate(-9)">
    ${mirror(path('M0 -9H18L23 -6H55V-4H68V-2H77V0H94M0 9H18L23 6H55V4H68V2H77V0M11 -8V8M18 -8V8M53 -6V6M54 0H79') +
    repeat(6,i=>path('M'+(25+i*5)+' -6v12')) + path('M14 -9V-19L17 -24V-9M41 6V14H44V6'))}
    <g transform="rotate(-32)">
      ${ring(0,0,29,67)+ring(0,0,24,63)+ring(-3,0,30,67)}
      ${repeat(36,i=>{const a=i*Math.PI/18,x=Math.cos(a),y=Math.sin(a);return path('M'+(24*x)+' '+(63*y)+'L'+(29*x)+' '+(67*y));})}
      ${mirror(path('M2 5L4 62M7 -6L14 -52M9 -4L24 -8'))}
    </g>
    ${ring(0,0,8)+ring(0,0,5)+path('M0 -9V-45M-3 -9V-25H3V-9M0 9V43M-3 9V28H3V9')}
  </g>`;
  const well = `<g transform="translate(0 283)">
    ${mirror(path('M0 66H14L21 57V37H37V28H53V15H89M0 53H10L14 47V27H27V12H32V-23H41V-15H48V4H65V10H89M34 -23V-31H38V-23M48 0H59V-6H62V4M40 -14V12H54V4M32 -5H41M32 4H41M21 47L40 37H65V23H81')+
      repeat(9,i=>path('M'+(31+i*6)+' 23l6 -8'))+
      repeat(6,i=>path('M14 '+(28+i*4)+'h7')))}
    ${repeat(5,i=>ring(0,-11+i*5,31-i*2,5))}
    ${ring(0,-11,19,3)+path('M-89 17H89M-27 11H27M-14 30H14M-11 53H11')}
    ${repeat(4,i=>ring(0,15+i*5,14,2))}
  </g>`;
  const optics = `<g transform="translate(0 207)">
    ${ring(0,0,32)+ring(0,0,44)+ring(0,0,48)+ticks(55,72)}
    ${repeat(6,i=>`<g transform="rotate(${i*60+30})">${path('M-9 -44V-31L-5 -23H5L9 -31V-44M-5 -37H5V-30H-5Z')}</g>`)}
    ${ring(0,0,21)+ring(0,0,12)+ring(0,0,5)}
    ${mirror(path('M49 -5H63V5H49M63 0H87M35 -35L52 -52M35 35L52 52'))}
  </g>`;
  const guides = (y,r) => `<g data-guide="" opacity=".4" transform="translate(0 ${y})">
    ${ring(0,0,r)+ticks(r,60)+path('M-95 0H95M0 -90V90','stroke-dasharray="4 3"')}
  </g>`;
  const beam = path('M0 342V36','stroke-width="1.7"') +
    path('M0 342V36','stroke-width="7" opacity=".18"')+
    mirror(path('M4 266L2 227V189L4 141V60M8 267V246M8 177V155M4 42L0 34'));
  const callout = (x,y,sign,color,label,n) => `<g color="${color}">
    ${ring(x,y,3)+path(`M${x} ${y}h${sign*41}l${sign*28} -28H${sign*292}`)}
    ${text(292*sign,y-38,label,sign<0?'start':'end',12)}
    ${text(292*sign,y-12,n,sign<0?'start':'end',10)}
  </g>`;
  const description = document.documentElement.dataset.lang==='en'
    ? 'Overlay of Galleria Stellaria, Energy Well and focusing unit drawings'
    : '万星园、能量井与聚焦发生器叠图';
  el.innerHTML = `<svg viewBox="0 0 760 400" role="img" aria-label="${description}"
    style="display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1;stroke-linejoin:round">
    ${plate(0,'ORBITAL','#b7d9ea',guides(113,78)+hull+path('M0 156V340','stroke-dasharray="6 3"')+
      '<g data-paper="">'+guides(274,54)+ring(0,274,42,15)+ring(0,274,15,42)+ring(0,274,42)+cross(0,274)+'</g>')}
    ${plate(1,'ENERGY','#7ae7da',guides(273,81)+well+path('M0 271V156','stroke-dasharray="2 4"')+
      '<g data-paper="">'+guides(124,69)+repeat(5,i=>ring(0,124,55-i*8))+
      repeat(12,i=>path('M-5 -50V-30H5V-50Z',`transform="translate(0 124) rotate(${i*30})"`))+'</g>')}
    ${plate(2,'OPTICS','#c0f685',guides(207,82)+optics+beam+
      '<g data-paper="">'+repeat(7,i=>ring(0,97+i*4,54-i*6,12)+ring(0,317-i*4,54-i*6,12))+'</g>')}
    <g transform="translate(380 0)" data-notes="">
      ${callout(-68,124,-1,'#b7d9ea','01   /   ORBITAL','GALLERIA STELLARIA')}
      ${callout(-59,293,-1,'#7ae7da','02   /   ENERGY','ENERGY WELL')}
      ${callout(63,207,1,'#c0f685','03   /   OPTICS','FOCUSING GENERATOR')}
    </g>
  </svg>`;
  const sheets=el.querySelectorAll('[data-sheet]'), paper=el.querySelectorAll('[data-paper]'),
    guidesEls=el.querySelectorAll('[data-guide]'), notes=el.querySelector('[data-notes]');
  function draw(progress) {
    const p=Math.max(0,Math.min(1,Number(progress)||0));
    sheets.forEach((s,i)=>s.setAttribute('transform','translate('+(380+(i-1)*252*(1-p))+' 0)'));
    paper.forEach(s=>s.setAttribute('opacity',Math.max(0,1-p*1.9)));
    guidesEls.forEach(s=>s.setAttribute('opacity',.4-.21*p));
    notes.setAttribute('opacity',Math.max(0,4*p-3));
  }
  draw(0);
  return draw;
};
