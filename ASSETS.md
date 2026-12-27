# 莱茵生命联合版 · 素材与来源

这是《明日方舟》非官方同人网站的素材登记表。路径以本文件所在的 `RhineLab/` 为基准。官网和内网共用本清单。文末另列工作区中的研究资料与演示片，它们不随站点运行。

原作角色、机构标识、游戏美术和设定的相关权利归鹰角网络及相应权利人所有。表中的镜像链接用于追溯具体文件。下载来源、创作参考、项目加工和许可记录分别列出。下文的“待核”表示本地未找到相应的公开分发许可记录。

## 发布前优先核对

| 项目 | 当前记录 | 准备公开仓库时的建议 |
|---|---|---|
| 游戏图片与标识 | 主标识及其导出件、5 张剧情图、8 张旧头像 | 核对官方同人使用说明与分发范围。旧头像可优先从发布副本排除 |
| 字体 | 站点加载 8 个字体文件，另存 1 个旧字体 | 补齐 Archivo 与 Noto 各字体的版权和许可文本，单独确认萨卡兹字体来源及许可 |
| 萨卡兹语 | 网站包含自编译文与字形，工作区另有整份词典 | 分开处理译文、词典数据和字体，尤其注意嵌入 HTML 的字体副本 |
| 演示与制作资料 | 原始音频、混音、生成语音和录屏均在站点外 | 发布网站可只选联合版目录。演示可优先选无声第三版，另核画面素材 |

## 1　标识与剧情原画

### 机构标识

- [Rhine_Lab.webp](assets/brand/Rhine_Lab.webp) 是项目主持人提供的莱茵生命标识。与 Opus 原站同名文件的 SHA-256 一致。原始下载页待补。可对照 [PRTS 阵营标识图](https://media.prts.wiki/b/b4/Logo_莱茵生命.png) 辨认图案。
- [assets/brand/](assets/brand/) 中的 `logo-ink.png`、`logo-white.png`、`mark-ink.png`、`mark-white.png` 和 `icon.png` 由该 WebP 导出，用于不同亮度的背景、工牌和站点图标。
- [旧版 mark.svg](staff/archive/assets/mark.svg) 是 Astra 早期参照上述 PRTS 图案重绘的标志。联合版网页和脚本中未检出对该文件的直接引用。

### 游戏剧情图

原画出自《明日方舟》。文件来源记录沿用 Astra 原版说明，链接指向 [fexli/ArknightsResource](https://github.com/fexli/ArknightsResource) 公开镜像。档案对应关系见 [register-data.js](staff/archive/register-data.js)，彩蛋见 [workspace.js](assets/js/workspace.js)。

| 本地文件 | 原作与资源号 | 出现位置 |
|---|---|---|
| [record.png](staff/archive/assets/record.png) | [《孤星》38_i08](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/38_i08.png) | RL-HA-001，两位创始人 |
| [arc.png](staff/archive/assets/arc.png) | [《孤星》38_i16](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/38_i16.png) | RL-HA-001，特里蒙弧光 |
| [kw.png](staff/archive/assets/kw.png) | [《孤星》38_i04](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/38_i04.png) | RL-HA-001，克丽斯腾。内网「晚安，泰拉」共用此图 |
| [site.png](staff/archive/assets/site.png) | [《绿野幻梦》29_i07](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/29_i07.png) | RL-DV-359，359 号基地与多萝西 |
| [crisis.png](staff/archive/assets/crisis.png) | [《孤星》38_i09](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/38_i09.png) | RL-IF-023，伊芙利特与赫默 |

### 留存在档案目录的 8 张原作头像与立绘

以下文件来自同一资源镜像。属于 Astra 旧版留档。联合版工牌照片单独存放。原始说明及角色编号核对依据见 [portraits.md](staff/archive/notes/portraits.md)。

| 角色 | 文件 | 原图 |
|---|---|---|
| 克丽斯腾·莱特 | [p-kristen.png](staff/archive/assets/p-kristen.png) | [avg_npc_537_1_1_1.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_537_1_1_1.png) |
| 塞雷娅 | [p-saria.png](staff/archive/assets/p-saria.png) | [char_202_demkni.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_202_demkni.png) |
| 淬羽赫默 | [p-silence.png](staff/archive/assets/p-silence.png) | [char_1031_slent2.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_1031_slent2.png) |
| 缪尔赛思 | [p-muelsyse.png](staff/archive/assets/p-muelsyse.png) | [char_249_mlyss.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_249_mlyss.png) |
| 多萝西 | [p-dorothy.png](staff/archive/assets/p-dorothy.png) | [char_4048_doroth.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_4048_doroth.png) |
| 伊芙利特 | [p-ifrit.png](staff/archive/assets/p-ifrit.png) | [char_134_ifrit.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_134_ifrit.png) |
| 白面鸮 | [p-ptilopsis.png](staff/archive/assets/p-ptilopsis.png) | [char_128_plosis.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_128_plosis.png) |
| 娜斯提 | [p-nasti.png](staff/archive/assets/p-nasti.png) | [char_4212_nasti.png](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_4212_nasti.png) |

## 2　工牌、场景与界面绘图

### 工牌照片

[assets/people/](assets/people/) 内 19 张 PNG 均由 Astra 使用图像生成工具绘制。4127 为项目原创人物，其余 18 张参考原作人物形象。0033 和 0140 的虹膜颜色由 Opus 修订。下表最后一列是创作时参照的图片，取自 ArknightsResource 或 Arknights Terra Wiki。详细说明见[人员档案图像出处](staff/archive/notes/portraits.md)。

| 工牌与成片 | 姓名 | 外貌参考 |
|---|---|---|
| [0001](assets/people/0001.png) | 克丽斯腾·莱特 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_537_1_1_1.png) |
| [0002](assets/people/0002.png) | 塞雷娅 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_202_demkni.png) |
| [0003](assets/people/0003.png) | 缪尔赛思 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_249_mlyss.png) |
| [0004](assets/people/0004.png) | 斐尔迪南·克鲁尼 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_890_1_1_1.png) |
| [0005](assets/people/0005.png) | 阿伦茨·帕尔维斯 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_531_1_1_1.png) |
| [0006](assets/people/0006.png) | 雅拉·布克·威尔森 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_893_1_1_1.png) |
| [0031](assets/people/0031.png) | 安德涅特·马里亚姆 | [角色参考](https://raw.githubusercontent.com/akgcc/arkdata/main/assets/avg/characters/avg_npc_2038_1%231%241.png) |
| [0032](assets/people/0032.png) | 娜斯提·鲁诺瑞伊 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_4212_nasti.png) |
| [0033](assets/people/0033.png) | 贾斯汀·菲茨罗伊 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avgs/npcs/avg_npc_892_1_1_1.png) |
| [0087](assets/people/0087.png) | 赫默 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_1031_slent2.png) |
| [0088](assets/people/0088.png) | 白面鸮 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_128_plosis.png) |
| [0112](assets/people/0112.png) | 多萝西·弗兰克斯 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_4048_doroth.png) |
| [0140](assets/people/0140.png) | 梅尔 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_242_otter.png) |
| [0151](assets/people/0151.png) | 麦哲伦 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_248_mgllan.png) |
| [0163](assets/people/0163.png) | 星源 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_135_halo.png) |
| [0170](assets/people/0170.png) | 霍尔海雅 | [角色参考](https://raw.githubusercontent.com/fexli/ArknightsResource/main/avatar/ASSISTANT/char_4027_heyak.png) |
| [0188](assets/people/0188.png) | 卡罗琳 | [角色参考](https://arknights.wiki.gg/images/Carolin_icon.png) |
| [0192](assets/people/0192.png) | 安德鲁 | [角色参考](https://arknights.wiki.gg/images/Sky_Jagger_icon.png) |
| [4127](assets/people/4127.png) | 伊芙琳·默瑟 | 本项目原创 |

### 场景与动态素材

| 文件或路径 | 制作方式与参考 |
|---|---|
| [assets/observations/](assets/observations/) | Astra 使用 ImageGen 制作九个科室的场景。bsn、ctrl、def、eco、eng、hri、nrg、orig、scien 目录共 19 个 PNG 图层，另有 9 份同名 JS 打包图像。更换图像时需要同步处理脚本副本 |
| 防卫科近景 `def/near.png` 与 `def.js` | 以项目主持人提供的两张机场安保新闻照片为服饰和姿态参考，图中署名分别为 AP、Getty Images / Alex Wong（图号 1319981015）。原网页待补。站点使用重绘人物与投影 |
| [scenes.js](assets/js/scenes.js)、[frost.js](assets/js/frost.js) | 温室植物、结构科细胞、磨砂玻璃、交互灯光与视差由代码绘制。视觉参考见第 4 节 |
| `staff/archive/assets/` 中的 `ecology.png`、`trimounts.png`、`horizon.png`、`preserved.png` | ImageGen 场景插画与方形葵标本，见[制作说明及提示词](staff/archive/notes/artwork.md) |
| [orbit.png](staff/archive/assets/orbit.png) | ImageGen 轨道设施想象图，见[原始提示词](staff/archive/notes/orbit.md) |
| [arc-plate.svg](staff/archive/assets/arc-plate.svg)、[plates.js](staff/archive/plates.js)、[overlay-plans.js](staff/archive/overlay-plans.js) | 项目绘制的轨道图、阅片附件及图纸叠合。轨道图与剧情图 `arc.png` 分属不同文件 |

## 3　字体

字体目录为 [assets/fonts/](assets/fonts/)。名称按[裁剪脚本](tools/subset_fonts.py)和实际文件登记。下列上游项目页用来核对字族与许可，原始下载版本未全部留档。

| 站内文件 | 字体与来源 | 使用及许可记录 |
|---|---|---|
| `archivo.woff2` | [Archivo / Omnibus-Type](https://github.com/google/fonts/tree/main/ofl/archivo) | 拉丁字母、数字。由 Archivo.ttf 裁剪。项目记录为 OFL，待补文本 |
| `noto-sc.woff2`、`noto-cyrillic.woff2` | [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) | 简中和西里尔字符均由 NotoSansSC.ttf 裁剪。OFL，待补文本 |
| `noto-jp.woff2` | [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp) | 日文子集。OFL，待补文本 |
| `noto-hk.woff2` | [Noto Sans HK](https://github.com/google/fonts/tree/main/ofl/notosanshk) | 龙门繁中子集。OFL，待补文本 |
| `noto-arabic.ttf` | [Noto Sans Arabic](https://github.com/notofonts/arabic) | 完整字体，已附 [OFL](assets/fonts/notosansarabic-OFL.txt) |
| `noto-runic.ttf` | [Noto Sans Runic](https://github.com/notofonts/runic) | 完整字体，已附 [OFL](assets/fonts/notosansrunic-OFL.txt) |
| `sarkaz.woff2` | [Micfong 词典页面](https://www.micfong.space/zh-Hans/dictionary)所用的 EndfieldSarkaz | 与工作区 `Sarkaz_Dictionary/EndfieldSarkaz.woff2` 文件哈希一致。字体作者、原始发布页和公开分发许可待核 |
| [space-grotesk.woff2](staff/archive/assets/space-grotesk.woff2) | [Space Grotesk](https://github.com/floriankarsten/space-grotesk) | 旧档案字体，未检出联合版直接调用。附[许可文本](staff/archive/assets/space-grotesk.txt) |

工作区 `Font_Sources/` 另存日文、繁中、阿拉伯文和卢恩字母的 TTF 底本。阿拉伯文、卢恩字母两个文件分别与站内版本哈希一致。旧 Opus 站的 B612 Mono 未随联合版收录。

## 4　设定、文字与设计参考

| 来源 | 采用范围 |
|---|---|
| 鹰角网络[阵营介绍](https://ak.hypergryph.com/cvintro)与[制作组通讯第 20 期](https://ak.hypergryph.com/news/2022066980.html) | 机构定位、建筑氛围和美术方向 |
| [特别映像《莱茵生命：访问》](https://www.bilibili.com/video/BV1rr4y1b7sz/) | 暖白色调、实体档案与玻璃质感、X-001 和 Synthesize Information Analysis OS |
| [《罗德岛源石记事——莱茵生命》](https://comic.hypergryph.com/terra-historicus/comic/1421) | 炎魔事件与人物关系 |
| PRTS [莱茵生命](https://prts.wiki/w/泰拉大典:组织/莱茵生命)、[泰拉年表](https://prts.wiki/w/泰拉年表)、[孤星综合调查数据库](https://prts.wiki/w/孤星/综合调查数据库) | 科室、职务、事件时间与调查资料核对 |
| [Arknights Terra Wiki](https://arknights.wiki.gg/wiki/Rhine_Lab)、[ArknightsGameData](https://github.com/Kengxxiao/ArknightsGameData) | 英文术语、角色编号和剧情交叉核对 |

新闻、档案正文、工牌号码、权限流程与官网语言地区对应含同人创作。设定与项目虚构内容的具体划分见 [README](README.md)。

## 5　萨卡兹语与语言研究

联合版的[萨卡兹语包](assets/lang/art-x-sarkaz.js)来自本项目第五版校对稿。下列研究数据保存在联合版的同级目录 `Sarkaz_Dictionary/`，运行网站无需完整研究目录。

| 外部来源 | 本地材料与用途 |
|---|---|
| [Micfong’s Space · 萨卡兹语词典](https://www.micfong.space/zh-Hans/dictionary) | `dictionary.json`、`dictionary.csv`、离线 `index.html` 含 540 条记录。按原站分类为官方 81、析出 30、自造词 429。具体词条链接保留在数据中。整库转载许可待核 |
| [Micfong · 萨卡兹语重构](https://www.micfong.space/zh-Hans/blogs/12) | 构词、时态、语序、否定等规则的参考。项目语法、拟借词和 234 条译文校对记录见 `Translation/Pilot-01/`、`Translation/Review-05/` |
| [Open Scriptures HebrewLexicon](https://github.com/openscriptures/HebrewLexicon/blob/master/HebrewStrong.xml) | `Translation/Hebrew/HebrewStrong-reference.xml`，用于希伯来语词根和 Strong 编号核对 |
| [Kaikki 希伯来语数据](https://kaikki.org/dictionary/Hebrew/index.html)与[英文维基词典](https://en.wiktionary.org/) | `Translation/Hebrew/kaikki-he.jsonl`，查词形、词义。若发布数据副本，单独核对上游署名和许可 |
| [Jewish English Lexicon](https://jel.jewish-languages.org/words/2252)、[近形词](https://jel.jewish-languages.org/words/2257)、[Pealim](https://www.pealim.com/)、[希伯来语维基词典](https://he.wiktionary.org/wiki/קליני) | 责任一词、专业术语和借词比对。逐词出处见 `Translation/Hebrew/` 及第五版审稿表 |

**嵌入副本**　词典首页和 `Translation/` 下 Pilot-01、Review-02 至 Review-05 的五个 `index.html` 均内嵌字体。公开这些页面时要一并核对字体和词条内容。

## 6　演示片与音频（仅工作区 Film 目录）

| 来源 | 使用情况 |
|---|---|
| 项目本地网页、校对稿与自制解说图 | `RhineLab.mp4`、`RhineLab-v2.mp4`、`RhineLab-v3.mp4` 为无声版。画面包含上述游戏图像和字体。制作脚本另调用本机微软雅黑、Arial、Consolas、Times New Roman 等字体 |
| [《孤星 OST》合辑上传页](https://www.bilibili.com/video/BV1VV4y1r79t/) · [曲目索引](https://prts.wiki/w/孤星OST) | 项目主持人提供 M4A。Rhine Lab.LLC（Erik Castro）、特里蒙的天空（一罐盐 / +Bliss+）、Ad astra（Steven Grove）。第四版用到三首，第五至八版使用前两首 |
| [《卫戍协议》Protocol 上传页](https://www.bilibili.com/video/BV1VMSMY5EYQ/) | 项目主持人提供 M4A。第九至十二版视频及相应 FLAC 混音与 Rhine Lab.LLC 合用 |
| [Moon_18 上传页](https://www.bilibili.com/video/BV1FZUrzxEwt/) | 项目主持人提供的声音风格参考。旁白试稿由 Sound 根据文字描述生成，见 `RhineLab-VO.wav`、`RhineLab-VO.mp4`。原录音未直接混入视频 |

三个哔哩哔哩链接根据本地文件名里的 BV 号登记，表示素材获取渠道。原始音轨、混音、带音乐版本的公开发布授权待核。站点自身未加载 Film 目录。

## 清单边界

记录范围为当前联合版及相关外部研究、演示材料。两套旧站、预览缓存、工具运行环境与本地下载的编码器未作为发布包逐文件登记。没有将来源不明的文件推定为项目原创。发布副本若改动目录，请同步更新相对链接。

