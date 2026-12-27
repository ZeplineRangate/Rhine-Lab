// The rack and the examination table use the same four objects, at different projections.
window.plateBank = (() => {
  const seq=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  let seed=1099;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  // The pass was returned with a folded paper bag. Layers of broken wax run over the printed text.
  const wax = seq(155,i=>{
    const y=20+i*1.3;
    return `<path d="M${12+random()*19} ${y+random()*14} L${321-random()*28} ${y-12+random()*20}"
      stroke="${['#d73413','#a91110','#e43619','#c82313'][i%4]}" stroke-width="${1+random()*6}" stroke-dasharray="${24+random()*48} ${random()*9}" opacity="${random()*.6+.24}"/>`
  });
  const pass=`<svg class="sample pass" viewBox="0 0 400 420">
    <defs><filter id="crayon"><feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="8"/></filter></defs>
    <g transform="translate(14 147) rotate(-13 20 20)">
      <path d="M1 1H333V228H1ZM143 11v10h47v-10Z" fill="#efe8d7" fill-rule="evenodd" stroke="#908774"/>
      <path d="M20 65H315M20 169H315M207 65V169" fill="none" stroke="#574631" stroke-width="2"/>
      <text x="22" y="52" font-size="21" letter-spacing="-1" font-weight="bold">RHINE LAB</text><text x="220" y="52" font-size="11">TRIMOUNTS</text>
      <text x="19" y="135" font-size="54" font-weight="bold" letter-spacing="-3">VISITOR</text>
      <text x="221" y="133" font-size="46">023</text><text x="20" y="201" font-size="12">PLEASE RETURN TO RECEPTION</text>
      <g filter="url(#crayon)" opacity=".88">${wax}</g>
      <path d="M153 16C86 -62 137 -140 180 -78C215 -19 200 15 173 14C111 -31 217 -104 204 -27Q197 1 171 15" stroke="#564b40" stroke-width="4" fill="none"/>
    </g></svg>`;
  const sky=seq(510,i=>`<circle cx="${(random()*333+34).toFixed(1)}" cy="${(random()*337+31).toFixed(1)}" r="${(.22+random()**6*1.3).toFixed(2)}" fill="#fff" opacity="${random()*.6+.3}"/>`);
  const film=`<svg class="sample film" viewBox="0 0 400 400">
    <defs><radialGradient id="eclipse"><stop stop-color="#14181b"/><stop offset=".43" stop-color="#18202b"/><stop offset=".443" stop-color="#f9eed8"/><stop offset=".457" stop-color="#93c4d2"/><stop offset=".528" stop-color="#355260"/><stop offset="1" stop-color="#0f1922"/></radialGradient></defs>
    <path fill="#241e18" d="M0 27H400V373H0Z${seq(17,i=>`M6 ${36+i*19.5}v11h16v-11ZM378 ${36+i*19.5}v11h16v-11Z`)}" fill-rule="evenodd"/>
    <path fill="url(#eclipse)" d="M31 31H369V369H31Z"/>${sky}
    <g stroke="#fedac2" fill="none"><path d="M75 330L146 250" stroke-width="1.6"/><path opacity=".5" d="M118 247v34m-17-17h34M200 50V350M50 200H350" stroke-width=".55"/>
    <circle cx="200" cy="200" r="122" stroke-dasharray="2 4" opacity=".6"/></g></svg>`;
  const plates=[
    ['RL-EC-044','Pressed specimen','SAMI / ECO-GARDEN','<img class="sample flower" src="assets/preserved.png" alt="A preserved orange square sunflower with two leaves">', 'A pressed bloom from the winter greenhouse. Follow the stem down to the two leaves and compare the veins against the light.'],
    ['RL-HA-001','Orbital drawing','ARC-01 / ORBITAL','<img class="sample orbit" src="assets/arc-plate.svg" alt="Axonometric drawing of the Galleria Stellaria">','The Galleria Stellaria. The archivist noted faint pencil marks on the reverse of the sketch. Raise the backlight to read them.'],
    ['RL-IF-023','Visitor pass','WARD / C-023',pass,'A visitor’s pass covered in red crayon. The return instruction is still visible beneath the wax. See the ward annotation from Silence.'],
    ['RL-SK-112','Observatory film','TRIMOUNTS EAST / 03',film,'A reconstruction of the night watch photograph. Look for the short diagonal streak at the lower left of the opening.']
  ].map(([id,name,station,sample,caption],i)=>({id,name,station,sample,caption,no:'0'+(i+1)}));
  const bolt='<i class="bolt"></i>';
  // A pencil impression from the Wrights’ flight log, visible in transmitted light.
  const graphite=`<svg class="graphite" viewBox="0 0 210 65" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4">
    <g transform="translate(9 6) skewX(-11)">
      <path d="M19 7C4 9 -3 43 10 41C19 39 22 21 13 22Q7 22 4 31M25 36Q26 41 20 49M32 19 44 7 41 39M36 40l13-2
      M72 6 56 9 55 23C83 6 71 49 53 37M77 14C79 6 97 1 92 13S74 30 75 39L96 34
      M102 36l1-1M111 11C124 0 140 5 115 20C137 16 123 47 108 34M132 18l13-12-4 30M135 36l13 0
      M162 24l-2 14q14-26 12-3q15-24 12-5t12-3"/>
      <path stroke-width="1" d="M34 50Q66 43 161 44M57 52L143 45"/>
    </g></svg>`;
  function specimen(i){
    const p=plates[i];
    return `<div class="slide-glass" data-n="${i}">
      <div class="inscription"><small>RHINE LAB <span>LLC</span></small><strong>${p.id}</strong><b>${p.station}</b></div>
      <i class="batch"></i>
      <span class="ticks"></span><span class="micro">${p.name.toUpperCase()} &nbsp; / &nbsp; PL. ${p.no}</span>
      <div class="traces"></div>${p.sample}${i===1?graphite:''}
      <i class="imprint"></i><i class="bars"></i>
      <div class="fasteners">${bolt.repeat(4)}</div></div>`;
  }
  function shelf(){
    const sheet=n=>`<div class="sleeve" style="--n:${n}">
      <div class="slide-glass spare">${bolt}${bolt}<i></i></div></div>`;
    return `<div class="shelf" aria-hidden="true"><div class="rig">
        <div class="back-rack">${seq(24,i=>sheet(i-24))}</div>
        <div class="pool"></div><div class="slot"></div>
        <div id="elevator"></div>
        <div class="front-rack">${seq(21,i=>sheet(i+1))}</div>
      </div></div>`;
  }
  return {plates,specimen,shelf};
})();
