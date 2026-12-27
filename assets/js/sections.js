/* 十个科室。name 是 [英文, 中文]，内网也用；其余只有官网用，写英文，译文在 assets/lang/。floor 是所在楼层。 */
window.RL = window.RL || {};
/* 固定种子的随机数：同一个编号每次得到同样的结果 */
RL.rng = seed => { let a = 2166136261; for (const c of String(seed)) { a ^= c.codePointAt(0); a = Math.imul(a, 16777619); }
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
RL.sections = [
  { id: "ctrl", code: "CTRL", floor: 19, name: ["Component Control", "总辖构件科"], lead: "Saria, acting director. Olivia Silence, executive advisor.",
    text: "Sets the direction of the company and shares out its people, rooms and money. Large projects start here. Since 1100 they also pass an ethics review here before anything is built.",
    work: ["Research plan 1102 to 1105", "Ethics review, first Monday of the month", "Roof instruments"], pane: "Level 19, seen from the opposite building" },
  { id: "nrg", code: "NRG", floor: 8, name: ["Energy", "能量科"], lead: "Ferdinand Clooney, director.",
    text: "Looks for energy in originium, sunlight, warm ground and living things, and for ways to store it that people can safely live next to.",
    work: ["Heating from the ground", "Long-term storage", "Outdoor program: closed since October 1099"], pane: "Level 8, test hall" },
  { id: "stru", code: "STRU", floor: 12, name: ["Structural", "结构科"], lead: "Ahrens Parvis, director, 1085 to 1099. His successor joined us from the university.",
    text: "Studies the small structures living things are built from, and what originium does to them. Doctors use this work to understand how infection moves through the body.",
    work: ["Protein atlas, seven volumes so far", "Tissue bank", "Clinical trials: none open"], pane: "Level 12, slide room" },
  { id: "orig", code: "ORIG", floor: 10, name: ["Originium Arts", "源石技艺应用科"], lead: "Dorothy Franks, director.",
    text: "Works out what originium is, and how Arts can help people who were never trained to use them. Volunteers from frontier settlements take part in designing every trial.",
    work: ["Tools for settlers", "Dust and sandstorm protection", "Quiet room, open to volunteers"], pane: "Level 10, growth chamber" },
  { id: "eco", code: "ECO", floor: 14, name: ["Ecological", "生态科"], lead: "Muelsyse, director.",
    text: "Grows things, keeps water clean, and studies how life changes with the place it lives in. The greenhouses are ours, and so is the only soil in the building.",
    work: ["Greenhouse 2, open to schools", "Rivers that cities have passed", "Observation station, Mount Karlan"], pane: "Greenhouse 1, north side" },
  { id: "scien", code: "SCIEN", floor: 16, name: ["Scientific Investigation", "科学考察科"], lead: "Andenate Maryam, director. Usually away.",
    text: "Goes and looks. We keep stations on the ice north of Sami and at the edge of the heat south of Sargon, and a team is out on most days of the year.",
    work: ["Northern supply line", "Pioneer Project", "Maps, revised every spring"], pane: "Depot 7, camera 2" },
  { id: "eng", code: "ENG", floor: 6, name: ["Engineering", "工程科"], lead: "Nasti Lunorey, director.",
    text: "Builds what the other nine ask for. We ask what it is for before we start, and we have been known to say no.",
    work: ["Robotters", "Cold rooms and instruments", "Buildings, this one included"], pane: "Level 6, workshop" },
  { id: "def", code: "DEF", floor: 1, name: ["Defense", "防卫科"], lead: "Director appointed in November 1099.",
    text: "Looks after everyone in the building and everything that ought to stay in it. If you visit us, you will meet Defense first and last.",
    work: ["Visitor badges", "Night escort to the station", "Fire and evacuation"], pane: "Level 1, side entrance" },
  { id: "bsn", code: "BSN", floor: 3, name: ["Business", "商务科"], lead: "Justin Fitzroy Jr., director.",
    text: "Speaks with customers, investors and the press. If you are reading this page, we have already met.",
    work: ["Licenses", "Funding report 1101", "This website"], pane: "Level 3, meeting room" },
  { id: "hri", code: "HRI", floor: 4, name: ["Human Resource Investigation", "人力资源考察科"], lead: "Jara Booker Wilson, director until 1099.",
    text: "Finds people, gets to know them, and stays in touch after they leave.",
    work: ["Careers", "Staff welfare", "Register of former staff"], pane: "Level 4, waiting room" }
];
