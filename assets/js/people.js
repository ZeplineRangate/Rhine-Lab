/* 员工名录。kind 决定工牌色条：研究橙、医疗青、安保红、文职白。
   door 是最后一次刷卡：@HH:MM 表示今天（或昨天）的时间，其余照写。
   reply 是这个人作为保管人，对调阅申请的答复；没有 reply 的，申请会一直等着。 */
(function () {
  "use strict";
  const RL = window.RL = window.RL || {};
  const P = (id, name, sec, role, since, kind, state, place, at, more) => Object.assign({ id, name, sec, role, since, kind, state, door: [place, at], see: [] }, more);
  const ON = ["On site", "在楼里"], OUT = ["Away", "外出"], ACT = ["Active", "有效"], SEC = ["Seconded to Rhodes Island", "派驻罗德岛"], GONE = ["Left", "已离职"], WITHHELD = ["Name on request", "姓名可申请查询"];
  RL.people = [
    P("0001", ["Kristen Wright", "克丽斯腾·莱特"], "CTRL", ["Controller", "总辖"], "1083", "research", ACT, ["Roof, out", "楼顶，出"], "1099.11.21, 21:03", { lv: 5, see: ["CTRL-001", "CTRL-071", "X-001", "RL-HA-001"] }),
    P("0002", ["Saria", "塞雷娅"], "CTRL", ["Acting director", "代管总辖构件科"], "1083 to 1095, 1099", "security", ON, ["Level 19, in", "十九层，入"], "@07:02", { lv: 5, see: ["HRI-022", "CTRL-071", "RL-IF-023", "RL-DF-007"], reply: [false, ["No. Come and ask me in person.", "不行。当面来问我。"]] }),
    P("0003", ["Muelsyse", "缪尔赛思"], "ECO", ["Director", "主任"], "1084", "research", ON, ["Level 14, in; Greenhouse 2, in", "十四层，入；二号温室，入"], "@21:10", { see: ["ECO-031", "ECO-084", "RL-EC-044", "RL-SA-017"], reply: [true, ["Of course. It is prettier in person, though.", "当然可以。不过还是亲眼来看更好。"]] }),
    P("0004", ["Ferdinand Clooney", "斐尔迪南·克鲁尼"], "NRG", ["Director", "主任"], "1085", "research", ON, ["Level 8, in", "八层，入"], "@08:41", { note: ["Badge suspended 1099.10, reissued 1099.11.", "工牌于 1099 年 10 月停用，11 月补发。"], see: ["NRG-049", "NRG-061"], reply: [false, ["Not at your level.", "以你的级别，不行。"]] }),
    P("0005", ["Ahrens Parvis", "阿伦茨·帕尔维斯"], "STRU", ["Director", "主任"], "1085", "research", ACT, ["Elevator 3, up", "三号电梯，上行"], "1099.11.21, 20:44", { lv: 3, note: ["Annual medical check overdue since 1100.", "年度体检自 1100 年起逾期。"], see: ["STRU-023", "DEF-098"] }),
    P("0006", ["Jara Booker Wilson", "雅拉·布克·威尔森"], "HRI", ["Director", "主任"], "1085 to 1099", "civil", GONE, ["Front door, out", "正门，出"], "1099.12.18, 17:00", { note: ["Badge returned.", "工牌已归还。"], see: ["BSN-001", "HRI-022"] }),
    P("0031", ["Andenate Maryam", "安德涅特·马里亚姆"], "SCIEN", ["Director", "主任"], "1092", "research", OUT, ["Front door, out", "正门，出"], "1101.09.02, 05:12", { see: ["SCIEN-004", "ENG-036"], reply: [true, ["Automatic reply: on the ice until spring. Take whatever you need.", "自动回复：在冰上，开春回来。需要什么自己拿。"]] }),
    P("0032", ["Nasti Lunorey", "娜斯提·鲁诺瑞伊"], "ENG", ["Director", "主任"], "1092", "research", ON, ["Workshop, in", "车间，入"], "@06:30", { see: ["ENG-036", "NRG-049", "ENG-090", "RL-ER-031", "RL-EN-047", "RL-SK-112"], reply: [false, ["What is it for?", "你要用来做什么？"]] }),
    P("0033", ["Justin Fitzroy Jr.", "贾斯汀·菲茨罗伊"], "BSN", ["Director", "主任"], "1092", "civil", ON, ["Level 3, in", "三层，入"], "@09:00", { see: ["BSN-058", "BSN-001"], reply: [false, ["Declined. Everything you need is in the press text.", "不批准。你需要的都在新闻稿里。"]] }),
    P("0061", WITHHELD, "DEF", ["Director", "主任"], "1099", "security", ON, ["Control room, in", "监控室，入"], "@19:00", { see: ["DEF-098", "DEF-119"], reply: [true, ["Granted. We have noted the time.", "批准。时间已记录。"]] }),
    P("0074", WITHHELD, "HRI", ["Acting director", "代理主任"], "1099", "civil", ON, ["Level 4, in", "四层，入"], "@08:00", { see: ["HRI-023"], reply: [false, ["Why do you want to know?", "你为什么想知道？"]] }),
    P("0087", ["Olivia Silence", "赫默"], "CTRL", ["Executive advisor", "执行顾问"], "1099", "medical", ON, ["Level 19, in", "十九层，入"], "@08:12", { lv: 4, note: ["Structural Section until 1095.", "1095 年以前在结构科。"], see: ["CTRL-072", "STRU-023", "RL-MD-108", "RL-ET-026", "RL-BR-019"], reply: [true, ["Yes. Read all of it.", "可以。请全部读完。"]] }),
    P("0088", ["Joyce Moore", "白面鸮"], "CTRL", ["Data maintenance", "数据维护"], "1091", "medical", SEC, ["Front door, out", "正门，出"], "1097.03.30, 11:20", { see: ["RL-DA-006", "RL-HR-088"], note: ["Signs her messages “Ptilopsis”.", "英文名 Joyce Moore。"] }),
    P("0112", ["Dorothy Franks", "多萝西·弗兰克斯"], "ORIG", ["Director", "主任"], "1096", "research", ON, ["Quiet room, in", "静室，入"], "@20:26", { see: ["NRG-061", "RL-DV-359", "RL-OR-012"], reply: [true, ["Yes. Please read the names too.", "可以。请把名单也读一遍。"]] }),
    P("0140", ["Mayer Stony", "梅尔"], "ENG", ["Engineer", "工程师"], "1094", "research", SEC, ["Loading dock, out", "货运口，出"], "1098.06.11, 14:05", { note: ["Three Robotters left with her. One came back alone.", "三只咪波随她离开，其中一只自己回来了。"] }),
    P("0151", ["Venta Magallan", "麦哲伦"], "SCIEN", ["Field specialist", "外勤专员"], "1093", "research", OUT, ["Depot 7, in", "七号补给站，入"], "1102.01.29, 02:48", { note: ["Postcards on the board, level 16.", "明信片贴在十六层公告板上。"], see: ["SCIEN-004", "RL-SA-017"] }),
    P("0163", ["Elena Urbica", "星源"], "ECO", ["Kjerag station, energy group", "谢拉格观测站，能量组组长"], "1096", "research", OUT, ["Kjerag station, in", "谢拉格观测站，入"], "@05:55", { see: ["ECO-084"] }),
    P("0170", ["Ho’olheyak", "霍尔海雅"], "CTRL", ["Advisor, philology", "文献学顾问"], "1097", "civil", GONE, ["Reading room, out", "阅览室，出"], "1099.11.20, 22:15", { note: ["All books returned. Four pages were not.", "借走的书都还了，有四页没有。"] }),
    P("0188", ["Carolin", "卡罗琳"], "NRG", ["Researcher", "研究员"], "1100", "research", ["Void", "作废"], ["Kjerag station, out", "谢拉格观测站，出"], "1101.12.03, 04:31", { note: ["References checked, all perfect.", "推荐信已核对，全部完美。"], see: ["ECO-084"] }),
    P("0192", ["Andrew", "安德鲁"], "ENG", ["Assistant to the director", "主任助理"], "1096", "research", ON, ["Workshop, in", "车间，入"], "@06:31", {}),
    P("4127", ["Evelyn Mercer", "伊芙琳·默瑟"], "ECO", ["Research associate, Greenhouse 2 and night archive duty", "助理研究员，二号温室与夜间档案值班"], "1102", "research", ON, ["Reading room, in", "阅览室，入"], "@19:04", { lv: 2, see: ["ECO-031", "HRI-071"] })
  ];
  for (const p of RL.people) if (!p.lv) p.lv = p.role[0].includes("irector") && !p.role[0].startsWith("Assistant") ? 3 : 2; /* 主任三级，其余二级；例外写在各人的 lv 里 */
  RL.person = id => RL.people.find(p => p.id === id);

  /* 证件照：放在 assets/people/，文件名是工牌号，竖幅 3:4，720 × 960。放好以后把文件名写进来，例如 "4127.webp"；没写的人显示指纹 */
  RL.photos = ["0001.png", "0002.png", "0003.png", "0004.png", "0005.png", "0006.png", "0031.png", "0032.png", "0033.png", "0087.png", "0088.png", "0112.png", "0140.png", "0151.png", "0163.png", "0170.png", "0188.png", "0192.png", "4127.png"];

  /* 工牌上的指纹：由编号生成，同一个人永远是同一张 */
  RL.print = function (cv, id, ink = [20, 19, 18]) {
    const R = RL.rng("print" + id), W = cv.width, H = cv.height, g = cv.getContext("2d"), img = g.createImageData(W, H), d = img.data;
    const N = Float32Array.from({ length: 1024 }, R), sm = t => t * t * (3 - 2 * t);
    const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sm(x - xi), v = sm(y - yi), at = (a, b) => N[(a & 31) + (b & 31) * 32]; const p = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u, q = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u; return p + (q - p) * v; };
    const type = Math.floor(R() * 3), cx = W * (.42 + R() * .16), cy = H * (.42 + R() * .2), k = W / 150, s = 5.2 * k, perfect = id === "0188", spin = R() < .5 ? 1 : -1;
    for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) {
      const u = (i - cx) / k, v = (j - cy) / k, n = perfect ? 0 : (noise(i / (30 * k), j / (30 * k)) - .5) * 17;
      let f = type === 0 || perfect ? Math.hypot(u, v * 1.1) + (perfect ? 0 : spin * 5.2 * Math.atan2(v, u) / 6.2832) : type === 1 ? Math.hypot(u * .97 + v * .26 * spin, Math.min(0, v * .97 - u * .26 * spin)) : v + 34 * Math.exp(-(u * u) / 900 - (v * v) / 5200);
      const a = Math.min(1, Math.max(0, Math.cos((f + n) / 5.2 * 6.2832) * s / 2.4 + .5));
      d[o] = ink[0]; d[o + 1] = ink[1]; d[o + 2] = ink[2]; d[o + 3] = a * 235;
    }
    g.putImageData(img, 0, 0);
  };
})();
