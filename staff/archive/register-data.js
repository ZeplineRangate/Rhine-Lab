// Historic accessions keep their original identifiers and bilingual wording.
// Load after records.js, catalog.js and catalog-en.js on pages handling approvals.
(() => {
  'use strict';
  const custodians = {
    总辖构件科: ['CTRL','0002'], 结构科: ['STRU','0005'], 能量科: ['NRG','0004'],
    源石技艺应用科: ['ORIG','0112'], 科学考察科: ['SCIEN','0031'], 生态科: ['ECO','0003'],
    工程科: ['ENG','0032'], 防卫科: ['DEF','0061'], 人力资源考察科: ['HRI','0074'], 商务科: ['BSN','0033']
  };
  const pictures = {
    'RL-HA-001': [
      ['orbit', 'Beyond the sky', '天穹之外'], ['arc', 'The arc over Trimounts', '特里蒙弧光'],
      ['kw', 'Kristen Wright', '克丽斯腾'], ['record', 'The two founders', '两位创始人'],
      ['horizon', 'Energy Well · Launch site', '能量井 · 发射场']
    ],
    'RL-DV-359': [['site','Site 359 · Dorothy','359 号基地 · 多萝西']],
    'RL-IF-023': [['crisis','Ifrit and Silence','伊芙利特与赫默']],
    'RL-EC-044': [['ecology','Research greenhouse','研究温室']],
    'RL-ET-026': [['trimounts','Trimounts · Headquarters','特里蒙 · 莱茵生命总部']]
  };
  const links = {
    'RL-IF-023': ['STRU-023', 'CTRL-055'],
    'RL-HA-001': ['CTRL-071', 'NRG-049'],
    'RL-DV-359': ['NRG-061'],
    'RL-ET-026': ['CTRL-072']
  };
  const subjects = {
    kristen: { badge:'0001', name:['Kristen Wright','克丽斯腾'] },
    saria: { badge:'0002', name:['Saria','塞雷娅'] },
    muelsyse: { badge:'0003', name:['Muelsyse','缪尔赛思'] },
    nasti: { badge:'0032', name:['Nasti','娜斯提'] },
    silence: { badge:'0087', name:['Olivia Silence','赫默'] },
    ptilopsis: { badge:'0088', name:['Ptilopsis','白面鸮'] },
    dorothy: { badge:'0112', name:['Dorothy','多萝西'] },
    ifrit: { badge:null, name:['Ifrit','伊芙利特'] }
  };
  // The source catalog retains the original classification. This decision covers only these extracts.
  const regraded = new Set([
    'RL-ET-026', 'RL-SK-112', 'RL-OR-012', 'RL-HR-088', 'RL-MD-108', 'RL-DF-007'
  ]);
  const plates = {'RL-EC-044':0,'RL-HA-001':1,'RL-IF-023':2,'RL-SK-112':3};
  RL.records.add(documents.map(doc => {
    const en = englishFiles[doc.id];
    const [sec,keeper] = custodians[doc.section];
    const images = pictures[doc.id] || [];
    const changed = regraded.has(doc.id);
    const lv = changed ? 2 : doc.level;
    const rev = [{
      d:doc.date, lv, by:keeper, transcript:true,
      text:[en.body.join('\n'),doc.body.join('\n')]
    }];
    if (changed) rev.push({
      d:'1102.02.28', lv, by:'0087',
      text:['Clearance for this extract lowered from level 3 to level 2. No changes to the text.',
            '本卷摘录的调阅等级由 3 级降为 2 级。原文未改。']
    });
    return {
      id:doc.id, sec, keeper, lv, rev,
      year:Number(doc.date.slice(0,4)), pages:1,
      title:[en.title,doc.title],
      see:[...(links[doc.id] || []), ...doc.related],
      data:{
        date:doc.date, summary:[en.summary,doc.summary],
        annotation:[en.annotation,doc.annotation], signed:[en.by,doc.by],
        people:doc.people.map(id => subjects[id]), images, plans:doc.id==='RL-HA-001', plate:plates[doc.id]
      }
    };
  }));
})();
