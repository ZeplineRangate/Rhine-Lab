/* 档案库。每个科室一架板，编号按时间递增，编号换算年份见 YEARS。
   有正文的档案写在 FILES 里，其余是日常项目，标题按编号从 TITLES 里取。
   每条修订 rev：d 日期，by 签字的工牌号，lv 需要的权限，text 正文（或 table / chart）。旧修订永远不删。 */
(function () {
  "use strict";
  const RL = window.RL = window.RL || {};
  const COUNT = { CTRL: 88, SCIEN: 84, ECO: 92, STRU: 81, ORIG: 46, NRG: 74, ENG: 97, HRI: 71, BSN: 63, DEF: 126, X: 1 };
  const KEEPER = { CTRL: "0002", SCIEN: "0031", ECO: "0003", STRU: "0005", ORIG: "0112", NRG: "0004", ENG: "0032", HRI: "0074", BSN: "0033", DEF: "0061", X: "0001" };
  const YEARS = {
    CTRL: [[1, 1083], [30, 1090], [56, 1096], [71, 1099.89], [72, 1099.93], [88, 1102.2]], SCIEN: [[1, 1092], [4, 1092.7], [84, 1102.2]], ECO: [[1, 1084], [31, 1092.8], [84, 1101.7], [92, 1102.2]],
    STRU: [[1, 1085], [22, 1094.9], [23, 1095.3], [81, 1102.2]], ORIG: [[1, 1090], [14, 1096], [46, 1102.2]], NRG: [[1, 1085], [49, 1097.2], [61, 1099.8], [74, 1102.2]], ENG: [[1, 1092], [36, 1096.5], [90, 1101.5], [97, 1102.2]],
    HRI: [[1, 1085], [22, 1095.3], [23, 1095.4], [71, 1102.2]], BSN: [[1, 1085], [2, 1092], [58, 1102], [63, 1102.2]], DEF: [[1, 1090], [98, 1099.89], [119, 1101.5], [126, 1102.2]], X: [[1, 1083], [2, 1084]]
  };
  const TITLES = {
    CTRL: [["Room allocation, levels 8 to 12", "八至十二层房间分配"], ["Shared instruments, booking rules", "公用仪器预约规则"], ["Section budgets, second draft", "各科预算，第二稿"], ["Meeting without minutes", "一次没有记录的会议"], ["Two projects merged into one", "两个项目合并为一"], ["Unassigned staff, autumn", "秋季待分配人员"], ["Roof telescope, maintenance", "楼顶望远镜维护"], ["Annual research plan", "年度研究计划"]],
    NRG: [["Ground heat, test bore 3", "地热，三号试井"], ["Storage cell, slow discharge", "储能单元，慢速放电"], ["Daylight collector, north roof", "日光收集器，北侧屋顶"], ["Heat from compost", "堆肥产热"], ["Insulation for settlers’ huts", "拓荒者棚屋保温"], ["A very long cable", "一根很长的电缆"], ["Failed batteries, reasons", "电池失效原因"], ["Body heat recovery, corridor B", "B 走廊体温回收"]],
    STRU: [["Protein atlas", "蛋白质图谱"], ["Crystal growth in tissue, slides", "组织内结晶生长切片"], ["Cell walls under load", "受力状态下的细胞壁"], ["Blood substitute, shelf life", "代血浆保存期限"], ["Hair as a record of illness", "头发里的病程记录"], ["Scar tissue, two-year follow-up", "疤痕组织两年随访"], ["Microscope alignment", "显微镜校准"], ["Donated samples, source unclear", "捐赠样本，来源不明"]],
    ORIG: [["Arts unit for untrained hands", "给未受训者的施术单元"], ["Dust filter, sandstorm grade", "沙暴级防尘滤网"], ["Resonance in brick walls", "砖墙里的共振"], ["Volunteer feedback, spring", "春季志愿者反馈"], ["Quiet room, noise floor", "静室本底噪声"], ["A lamp that runs on a whisper", "靠低语点亮的灯"], ["Safe handling, children’s version", "安全操作说明，儿童版"], ["Low-grade originium, disposal", "低品位源石处置"]],
    ECO: [["Duckweed in a closed tank", "密闭水箱里的浮萍"], ["Salt-tolerant wheat", "耐盐小麦"], ["River water after a city passes", "移动城市驶过后的河水"], ["Moss on the north stair", "北侧楼梯的苔藓"], ["Pollinators, indoor", "室内传粉昆虫"], ["Soil delivery, two tons", "两吨土壤到货"], ["Fish that sleep in turns", "轮流睡觉的鱼"], ["Greenhouse 1, heating fault", "一号温室供暖故障"]],
    SCIEN: [["Depot 7, stock list", "七号补给站库存"], ["Map of a coast that moved", "一段移动过的海岸线"], ["Snow blindness, field notes", "雪盲，野外笔记"], ["Sledge runners, wear test", "雪橇滑板磨损测试"], ["Sargon heat, instrument failures", "萨尔贡高温下的仪器故障"], ["Six hours without bearings", "失去方位的六小时"], ["Letters home, delayed", "迟到的家书"], ["Ice core, 40 meters", "四十米冰芯"]],
    ENG: [["Robotter, left front paw", "咪波，左前爪"], ["Cold room door seal", "冷库门密封"], ["Stairwell echo, complaint", "楼梯间回声投诉"], ["Crane for one operator", "单人操作吊车"], ["Lens housing", "镜头外壳"], ["Vibration from elevator 3", "三号电梯的振动"], ["Roof load test", "楼顶承重测试"], ["Spare parts nobody ordered", "没有人订过的备件"]],
    DEF: [["Keys, annual count", "钥匙年度清点"], ["Night round, new route", "夜间巡查新路线"], ["Visitor left behind, found", "滞留访客，已找到"], ["Fire doors, level 12", "十二层防火门"], ["Protective vest, heat rating", "防护背心耐热等级"], ["False alarm, greenhouse", "温室误报"], ["Lost property, autumn", "秋季失物"], ["Drill: building cleared in 11 min", "疏散演习，十一分钟清空"]],
    BSN: [["License, cold storage patent", "冷藏专利授权"], ["Press questions, answered", "已答复的媒体提问"], ["Press questions, not answered", "未答复的媒体提问"], ["Trimounts trade fair", "特里蒙商展"], ["Robotters returned by customers", "客户退回的咪波"], ["Brochure, reprint", "宣传册重印"], ["Suppliers we no longer use", "已停用的供应商"], ["Exchange rates, one year", "全年汇率"]],
    HRI: [["Interview notes, intake", "入职面谈记录"], ["Reasons for leaving, summary", "离职原因汇总"], ["Birthdays", "生日"], ["Sleep survey, night staff", "夜班人员睡眠调查"], ["References, checked twice", "推荐信，已核对两遍"], ["Staff who know each other", "互相认识的员工"], ["Handwriting samples", "笔迹样本"], ["Canteen seating", "食堂座位"]]
  };

  const FILES = {
    "X-001": { lv: 5, title: ["Height of the sky", "天空的高度"], pages: 1, rev: [
      { d: "1083", by: "0001", lv: 5, text: ["Is there anything above it?", "它上面还有东西吗？"] },
      { d: "1099.11.21, 23:52", by: "0001", lv: 5, text: ["Yes.", "有。"], note: ["Entered from: no terminal", "录入终端：无"] }], see: ["CTRL-001", "DEF-098"] },
    "CTRL-001": { lv: 1, title: ["Founding papers", "成立文件"], pages: 9, pub: "P-1083-01", rev: [
      { d: "1083", by: "0001", lv: 1, text: ["Two founders, equal shares. One apartment near the Institute, rent paid six months ahead. Equipment: one microscope, one kettle, one oscilloscope, second-hand.\nPurpose of the company: to find out.", "两名创始人，股份均等。理工学院附近公寓一间，预付六个月租金。设备：显微镜一台，水壶一把，二手示波器一台。\n公司宗旨：弄明白。"] },
      { d: "1090", by: "0001", lv: 1, text: ["Purpose rewritten by the lawyers. The original wording stays on file at the request of both founders.", "宗旨由律师改写。应两位创始人要求，原句存档保留。"] }], see: ["BSN-001", "X-001"] },
    "CTRL-071": { lv: 1, title: ["Light above the city, November 21", "十一月二十一日，城市上空的光"], pages: 312, pub: "P-1099-37", rev: [
      { d: "1099.11.22", by: "0033", lv: 1, text: ["Experiment at high altitude. Complete. Nobody on the ground was hurt.", "高空试验，已完成。地面无人受伤。"] },
      { d: "1099.11.23", by: "0002", lv: 5, text: ["An opening was made in the barrier at 6,152 m. Ahrens Parvis died that night. Kristen Wright went up with the vehicle.\nWe have no record of her coming down.", "阻隔层在 6,152 米处被打开。阿伦茨·帕尔维斯当晚去世。克丽斯腾·莱特随载具上升。\n没有她下来的记录。"] }], see: ["DEF-098", "NRG-049", "ECO-084"] },
    "CTRL-072": { lv: 1, title: ["Trimounts declaration", "特里蒙宣言"], pages: 14, pub: "P-1099-40", rev: [
      { d: "1099.12.05", by: "0087", lv: 1, text: ["Signed today. I had one condition before coming back: nothing in this archive may be overwritten. Corrections are added. The old text stays where people can read it.", "今天签署。我回来之前提了一个条件：这座档案库里的任何内容都不得覆盖。更正只能添加，旧的文字留在人们读得到的地方。"] }], see: ["STRU-023"] },
    "BSN-001": { lv: 1, title: ["Two investors", "两位投资人"], pages: 46, pub: "P-1085-01", rev: [
      { d: "1085", by: "0006", lv: 1, text: ["Two private investors. Neither has a say in research.", "两位民间投资人，均不干预研究。"] },
      { d: "1092", by: "0033", lv: 3, text: ["First investor: the Maylander Foundation. Second investor: a venture agency spending military money. Every weapons contract since then can be traced to this page.", "第一位：梅兰德基金会。第二位：一家使用军方资金的风投机构。此后的每一份武器合同，都能追到这一页。"] }], see: ["CTRL-001", "NRG-049"] },
    "BSN-058": { lv: 1, title: ["Word list, 1102", "1102 年用词表"], pages: 3, rev: [
      { d: "1102.01", by: "0033", lv: 1, text: ["For anything a customer, a journalist or a relative may read.", "适用于客户、记者和家属可能读到的一切文字。"], table: { head: [["Do not write", "不要写"], ["Write", "写"]], rows: [
        [["subject", "受试者"], ["participant", "参与者"]], [["fire", "火灾"], ["incident", "事件"]], [["stopped", "中止"], ["ended", "结束"]], [["weapon", "武器"], ["application", "应用"]], [["hole", "洞"], ["opening", "开口"]], [["did not return", "没有回来"], ["on leave", "休假"]], [["we do not know", "我们不知道"], ["under study", "研究中"]]] } }] },
    "SCIEN-004": { lv: 1, title: ["Northern survey, first season", "北境考察，第一季"], pages: 128, rev: [
      { d: "1092", by: "0031", lv: 1, text: ["Supply line opened north of Sami. Eleven weeks on the ice. No specimens.", "在萨米以北开通补给线。冰上十一周。未采得标本。"] },
      { d: "1092", by: "0003", lv: 2, text: ["One specimen. A flower with no root, found standing on bare ice. Alive on arrival. Moved to Greenhouse 2, see ECO-031.", "标本一件。一朵没有根的花，发现时立在裸露的冰面上。送达时存活。已移交二号温室，见 ECO-031。"] }], see: ["ECO-031"] },
    "ECO-031": { lv: 2, title: ["Greenhouse 2, night log", "二号温室夜间记录"], pages: 240, pub: "P-1102-04", rev: [
      { d: "1102.02", by: "0003", lv: 2, table: { head: [["Date", "日期"], ["Entry", "记录"]], rows: [
        ["1092", ["Placed in a dish. No soil, no water. Growing.", "放在培养皿里。没有土，没有水。在长。"]], ["1096", ["Has leaves now. Nobody saw the first one open.", "有叶子了。没有人见过第一片是什么时候展开的。"]], ["1099.11.22", ["All leaves face straight up. They stayed that way for nine days.", "所有叶片朝向正上方，保持了九天。"]], ["1101", ["Leans toward the street after dark. Put down to the street lamps.", "天黑后倒向街道一侧。暂归因于路灯。"]], ["1102", ["Street lamps switched off for a week as a test. It leaned toward the corridor, where the night staff sit.", "试关路灯一周。它倒向走廊，夜班的人坐在那里。"]]] } },
      { d: "1102.02.20", by: "0003", lv: 3, text: ["It is not leaning toward light.", "它追的不是光。"] }], see: ["SCIEN-004"] },
    "ECO-084": { lv: 1, title: ["Observation station, Mount Karlan", "喀兰山观测站"], pages: 402, pub: "P-1101-26", rev: [
      { d: "1101.10", by: "0003", lv: 1, text: ["Station complete. Warning system working.", "观测站完工，预警系统运行正常。"] },
      { d: "1101.12", by: "0163", lv: 3, text: ["Two of five warning units were installed. The November readings were changed with badge 0188. On the day of the catastrophe we sent no warning.", "五台预警装置只装了两台。十一月的读数被 0188 号工牌改过。天灾当天，我们没有发出预警。"] }], see: ["CTRL-071"] },
    "STRU-023": { lv: 2, title: ["Chimeric treatment, one participant", "嵌合治疗，一名参与者"], pages: 517, pub: "P-1095-11", rev: [
      { d: "1095", by: "0005", lv: 2, text: ["Project taken over from Haydn Pharmaceuticals. Trial ended at 14 min, as planned. Participant moved to long-term observation.", "课题自海顿制药接手。试验于第 14 分钟按计划结束。参与者转入长期观察。"], chart: 14 },
      { d: "1095", by: "0002", lv: 4, text: ["What ended at 14 min was the instrument, not the trial. The whole floor burned. The participant is a child.", "第 14 分钟结束的是仪器，不是试验。整层楼烧毁。参与者是一个孩子。"], chart: 31 },
      { d: "1099.12", by: "0087", lv: 4, text: ["Her name is Ifrit. She is not in this building and will not be brought back to it. File closed.", "她叫伊芙利特。她不在这栋楼里，也不会再被带回来。本档案关闭。"] }], see: ["HRI-022", "CTRL-072"] },
    "ENG-036": { lv: 2, title: ["Ground beneath the city", "城市地下勘察"], pages: 266, pub: "P-1096-08", rev: [
      { d: "1096", by: "0032", lv: 2, text: ["Cavity found under Trimounts during a survey for foundations. Entrance sealed.", "地基勘察时在特里蒙地下发现空腔。入口已封闭。"] },
      { d: "1096", by: "0031", lv: 3, text: ["Not a cavity. It was built, long before us, and it still has power.", "不是空腔。它是建造出来的，远早于我们，而且仍有供能。"] },
      { d: "1099.11", by: "0032", lv: 4, text: ["Since it was sealed, the entrance has been opened 214 times. Every time with badge 0001.", "封闭以来，入口开启过 214 次，每次都用 0001 号工牌。"] }], see: ["NRG-049"] },
    "ENG-090": { lv: 1, title: ["Propeller Paradise", "螺旋桨天堂"], pages: 188, pub: "P-1101-17", rev: [
      { d: "1101", by: "0033", lv: 1, text: ["Experimental plot. Closed early.", "实验地块，提前结束展示。"] },
      { d: "1101", by: "0002", lv: 3, text: ["It fell. The damage to drive 4 was done with tools. After talks with the government, ours are the only facilities still in the air above Trimounts.", "它坠落了。四号驱动器是被人用工具弄坏的。与联邦谈判之后，特里蒙上空只剩下我们的设施。"] }] },
    "NRG-049": { lv: 2, title: ["Horizon Arc", "地平弧光"], pages: 640, pub: "P-1097-05", rev: [
      { d: "1097", by: "0004", lv: 2, text: ["Energy at high altitude. Partner: Department of Defense. Both sides want the same thing.", "高空能源项目。合作方：国防部。双方目标一致。"] },
      { d: "1098", by: "0032", lv: 4, text: ["The drawings give forty times the output in the contract. I asked Control what it is for. The answer was one word: up.", "按图纸算，输出是合同要求的四十倍。我问总辖它是做什么用的。答复只有两个字：向上。"] }], see: ["CTRL-071", "ENG-036", "BSN-001"] },
    "NRG-061": { lv: 2, title: ["Site 359", "三五九号基地"], pages: 94, pub: "P-1099-29", rev: [
      { d: "1099.10", by: "0004", lv: 2, text: ["Outdoor testing finished. Site closed on schedule.", "外场试验结束，基地按计划关闭。"] },
      { d: "1099.10", by: "0112", lv: 3, text: ["It was not on schedule. The transmitter was being made into a weapon and the volunteers had not been told. Their names are attached. Please read them.", "不在计划之内。递质正被做成武器，志愿者没有被告知。名单附后，请读一遍。"] },
      { d: "1099.11", by: "0074", lv: 3, text: ["Director suspended in October. Director reinstated in November.", "十月，主任停职。十一月，主任复职。"] }] },
    "DEF-098": { lv: 1, title: ["Door log, November 21, 1099", "1099 年 11 月 21 日门禁记录"], pages: 2, rev: [
      { d: "1099.11.22", by: "0061", lv: 3, table: { head: [["Time", "时间"], ["Door", "位置"], ["Badge", "工牌"]], rows: [
        ["20:41", ["Level 12, out", "十二层，出"], "0005"], ["20:44", ["Elevator 3, up", "三号电梯，上行"], "0005"], ["20:58", ["Level 19, out", "十九层，出"], "0001"], ["21:03", ["Roof, out", "楼顶，出"], "0001"], ["21:47", ["Roof door held open", "楼顶门未关"], ["none", "无"]], ["23:52", ["X-001, new entry", "X-001，新增记录"], "0001"], [["after", "此后"], ["No further reads", "无刷卡记录"], "0001"]] } }], see: ["CTRL-071", "X-001"] },
    "DEF-119": { lv: 1, title: ["Elevator 3, trips nobody called", "三号电梯，无人呼叫的行程"], pages: 6, rev: [
      { d: "1101", by: "0061", lv: 1, text: ["Elevator 3 goes up to level 19 at night, empty. Average four times a week.", "三号电梯夜间空载升至十九层，平均每周四次。"] },
      { d: "1102.01", by: "0032", lv: 1, text: ["Inspected twice. No fault. The calls are logged against badge 0001.", "检修两次，无故障。呼叫记录在 0001 号工牌名下。"] }], see: ["DEF-098"] },
    "HRI-022": { lv: 1, title: ["Exit interview, director of Defense", "防卫科主任离职面谈"], pages: 4, rev: [
      { d: "1095", by: "0006", lv: 3, table: { head: [["Question", "提问"], ["Answer", "回答"]], rows: [
        [["Reason for leaving?", "离职原因？"], ["Ask Structural.", "去问结构科。"]], [["Was there anything we could have done?", "我们原本能做些什么吗？"], ["Yes.", "能。"]], [["Would you come back?", "你还会回来吗？"], ["Not to this.", "不会回到这样的地方。"]], [["Badge", "工牌"], ["Returned with a hole through it.", "归还时上面多了一个孔。"]]] } }], see: ["STRU-023", "HRI-023"] },
    "CTRL-055": { lv: 2, only: ["0001", "0002", "0005"], title: ["Objection to the chimeric trial", "对嵌合试验的反对意见"], pages: 1, rev: [ /* only：按分发名单开放，不看等级 */
      { d: "1095", by: "0002", lv: 2, text: ["Defense objects. The trial must not go on. Copies to Control and to the director of Structural. The physician in charge of the participant is not on this list. She should be.", "防卫科反对。试验不能继续。抄送总辖及结构科主任。参与者的主治医师不在名单上。她应该在。"] }], see: ["STRU-023"] },
    "HRI-023": { lv: 1, title: ["Vacancy, director of Defense", "防卫科主任职位空缺"], pages: 2, rev: [
      { d: "1095", by: "0006", lv: 1, text: ["Post open.", "岗位开放招聘。"] },
      { d: "1099.11", by: "0074", lv: 2, text: ["Post filled after four years. Applications received: 31. Interviews held: 0.", "四年后补上。收到申请 31 份，安排面谈 0 次。"] }], see: ["HRI-022"] },
    "HRI-071": { lv: 1, title: ["Staff observation, 4127", "员工观察，4127"], pages: 1, rev: [
      { d: "1102", by: "0074", lv: 4, live: true }] }
  };

  /* 不在架上的：谁借走的，什么时候。以及此刻正被人打开着的，在几层 */
  const LENT = { "ECO-077": ["4127"], "CTRL-052": ["0001", "1099.11.20"], "CTRL-070": ["0001", "1099.11.20"], "STRU-058": ["0005", "1099.11.19"], "STRU-059": ["0005", "1099.11.19"], "SCIEN-071": ["0151", "1101.09.02"], "SCIEN-030": ["0031", "1101.08.30"], "ENG-044": ["0192", "1102.02.11"], "ENG-081": ["0140", "1098.06.10"],
    "ORIG-029": ["0112", "1102.02.24"], "NRG-066": ["0163", "1101.10.02"], "DEF-101": ["0002", "1100.01.14"], "DEF-064": ["0002", "1095.12.01"], "HRI-052": ["0061", "1102.01.07"], "CTRL-080": ["0087", "1102.02.26"], "BSN-041": ["0033", "1101.12.23"], "ECO-052": ["0003", "1096.05.03"], "ECO-040": ["0003", "1096.05.03"] };
  /* 开站以前就还回来的：[工牌, 借出, 应还, 归还]。夜班日志 1102.12.24-N 里写的是同一次 */
  const BACK = { "ECO-068": [["4127", "1102.12.09", "1102.12.23", "1102.12.24, 20:17"]] };
  const OPEN = { "ECO-031": 14, "STRU-023": 19, "HRI-071": 4, "ENG-093": 6, "ORIG-041": 10, "NRG-070": 8, "DEF-124": 1, "SCIEN-079": 16, "CTRL-086": 19, "BSN-060": 3 };
  const yearOf = (sec, n) => { const a = YEARS[sec]; let i = 1; while (i < a.length - 1 && n > a[i][0]) i++; const [p, y] = a[i - 1], [q, z] = a[i]; return Math.min(1102, Math.floor(y + (z - y) * (n - p) / (q - p) + 1e-6)); };
  const pad = n => String(n).padStart(3, "0"), cache = {};
  function make(sec, n) {
    const id = `${sec}-${pad(n)}`; if (cache[id]) return cache[id];
    const R = RL.rng(id), f = FILES[id], year = yearOf(sec, n);
    if (f) return cache[id] = Object.assign({ id, sec, n, year, keeper: KEEPER[sec], file: true, see: [], open: OPEN[id] }, f);
    const pool = TITLES[sec], k = (n * 5 + (n / 8 | 0) * 3) % pool.length, part = 1 + (n / 8 | 0), t = pool[k], u = R(), lv = LENT[id] || u < .8 ? 1 : u < .94 ? 2 : 3;
    return cache[id] = { id, sec, n, year, keeper: KEEPER[sec], file: false, lv, see: [], open: OPEN[id], lent: LENT[id], back: BACK[id], pages: 3 + Math.floor(R() ** 2.4 * 420),
      title: part > 1 ? [`${t[0]}, part ${part}`, `${t[1]}（${part}）`] : t,
      rev: [{ d: String(year), by: KEEPER[sec], lv, text: ["Routine. Nothing to report.", "例行记录，无特别事项。"] }] };
  }
  const order = ["DEF", "BSN", "HRI", "ENG", "NRG", "ORIG", "STRU", "ECO", "SCIEN", "CTRL", "X"]; /* 按楼层从低到高 */
  /* 开站以前谁调阅过：[工牌, 日期]。之后的调阅记在浏览器里 */
  RL.SEEN = { "STRU-023": [["0087", "1100.11.23"], ["0087", "1101.11.23"]], "X-001": [["0002", "1100.11.21"], ["0002", "1101.11.21"]], "CTRL-071": [["0033", "1100.01.04"], ["0002", "1101.11.21"]], "ECO-031": [["0003", "1102.02.20"]], "DEF-098": [["0002", "1099.11.22"], ["0087", "1099.12.05"]],
    "CTRL-001": [["0001", "1099.11.20"], ["0002", "1099.12.01"]], "BSN-001": [["0170", "1099.11.18"]], "ENG-036": [["0170", "1099.11.20"]], "ECO-084": [["0188", "1101.11.30"]], "HRI-022": [["0087", "1095.12.02"]], "HRI-071": [], "NRG-061": [["0112", "1099.10.30"]], "NRG-049": [["0032", "1098.07.14"], ["0170", "1099.11.19"]] };
  /* STRU-023 的温度读数：[分钟, 摄氏度]，第 21 分钟以后没有读数 */
  RL.TEMP = [[0, 22], [2, 30], [4, 52], [6, 96], [8, 148], [10, 196], [12, 238], [14, 262], [16, 301], [18, 344], [20, 382], [21, 400]];
  let list = null; const extra = {}; /* 不在架上编号里的卷，例如 RL-IF-023 */
  RL.records = {
    order, count: COUNT, files: Object.keys(FILES), make,
    all() { return list || (list = order.flatMap(s => Array.from({ length: COUNT[s] }, (_, i) => make(s, i + 1)))); },
    norm(q) { const m = /^\s*([A-Za-z]+)[\s\-_.#]*0*(\d{1,4})\s*$/.exec(q || ""); return m ? `${m[1].toUpperCase()}-${pad(+m[2])}` : null; },
    add(files) { for (const f of files) extra[f.id] = Object.assign({ file: true, see: [], lv: 1 }, f); },
    extra() { return Object.values(extra); },
    get(id) { if (extra[id]) return extra[id]; const m = /^([A-Z]+)-(\d+)$/.exec(id || ""); return m && COUNT[m[1]] && +m[2] >= 1 && +m[2] <= COUNT[m[1]] ? make(m[1], +m[2]) : null; },
    find(q, max = 8, name = r => r.title) { /* name：当前这张工牌看得到的标题 */
      q = (q || "").trim().toLowerCase(); if (!q) return [];
      const digits = /^0*(\d{1,3})$/.exec(q), id = this.norm(q), exact = this.get(id), all = [...this.extra(), ...this.all()], out = [];
      if (exact) out.push(exact);
      const words = q.split(/\s+/), hit = r => { const t = name(r), s = `${r.id} ${r.id.replace("-", " ")} ${t[0]} ${t[1]} ${r.year}`.toLowerCase(); return words.every(w => s.includes(w)); };
      const add = r => { if (!out.includes(r)) out.push(r); };
      all.filter(r => r.file && hit(r)).forEach(add); all.filter(r => !r.file && hit(r)).forEach(add);
      if (digits && out.length < max) all.filter(r => r.n === +digits[1]).forEach(add);
      return out.slice(0, max);
    }
  };
})();
