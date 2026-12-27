"""把字体裁剪到本站用到的字符。内网可以写笔记，所以中文另外带上 3755 个一级常用字。
日文和繁体只有官网用，只带译文里的字和标点，原始字体在上一级的 Font_Sources/。
用法：python tools/subset_fonts.py <放有原始 TTF 的目录> [只要重做的文件名，如 noto-jp、noto-hk]
改动页面文字后若出现缺字，重新运行一次即可（需要 fonttools 与 brotli）。"""
import pathlib
import re
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1])
ONLY = sys.argv[2:]
JP = ROOT.parent / "Font_Sources" / "NotoSansJP" / "NotoSansJP[wght].ttf"
HK = ROOT.parent / "Font_Sources" / "NotoSansHK" / "NotoSansHK[wght].ttf"
OUT = ROOT / "assets" / "fonts"
LATIN = set(map(chr, range(0x20, 0x7F))) | set("±×−→←↑↓°·′″–—‘’“”…©")
# 官网的各种语言：重音字母、引号、不换行的空格
EUROPE = set(map(chr, range(0xA0, 0x180))) | set("„‚‹›№ẞ\u2009\u2011")
CYRILLIC = set(map(chr, range(0x400, 0x460)))

# GB 2312 第一级汉字
COMMON = {bytes((h, l)).decode("gb2312") for h in range(0xB0, 0xD8) for l in range(0xA1, 0xFF) if h < 0xD7 or l < 0xFA}

text = set()
for pattern in ("*.html", "staff/*.html", "staff/archive/*.html", "staff/archive/*.js", "assets/js/*.js", "assets/lang/*.js"):
    for f in ROOT.glob(pattern):
        if f.name not in ("ja.js", "zh-HK.js"):
            text |= set(f.read_text("utf-8"))
cjk = {c for c in text if ord(c) >= 0x20} - (EUROPE - LATIN) - CYRILLIC | COMMON | LATIN | set("，。、；：？！“”‘’（）《》〈〉【】—…·「」％")


def own(code, more):
    """一种语言的译文里用到的字，加上常用标点和菜单里的名字"""
    s = re.sub(r"/\*.*?\*/", "", (ROOT / f"assets/lang/{code}.js").read_text("utf-8"), flags=re.S)
    return {c for c in s if ord(c) > 0x7F} | set(more)


kana = own("ja", map(chr, [*range(0x3041, 0x3097), *range(0x30A1, 0x30FD)])) | set("\u3000、。・「」『』（）！？：；〜～…―々〇％日本語")
hant = own("zh-HK", "\u3000，。、；：？！「」『』（）《》〈〉—…·％繁體中文炎國龍門")


def run(src, dst, chars, features):
    if ONLY and dst.stem not in ONLY:
        return
    o = subset.Options()
    o.flavor = "woff2"
    o.layout_features = features
    o.name_IDs = [0, 1, 2, 13, 14]
    o.notdef_outline = True
    font = TTFont(src)
    s = subset.Subsetter(o)
    s.populate(text="".join(sorted(chars)))
    s.subset(font)
    subset.save_font(font, str(dst), o)
    print(f"{dst.name:16} {dst.stat().st_size / 1024:6.0f} KB")


OUT.mkdir(parents=True, exist_ok=True)
run(SRC / "noto/NotoSansSC.ttf", OUT / "noto-sc.woff2", cjk, ["kern", "palt", "halt", "chws", "locl"])
run(JP, OUT / "noto-jp.woff2", kana, ["kern", "palt", "halt", "chws", "locl"])
run(HK, OUT / "noto-hk.woff2", hant, ["kern", "palt", "halt", "chws", "locl"])
run(SRC / "noto/NotoSansSC.ttf", OUT / "noto-cyrillic.woff2", CYRILLIC, ["kern"])
run(SRC / "archivo/Archivo.ttf", OUT / "archivo.woff2", LATIN | EUROPE, ["kern", "tnum", "lnum", "case", "locl"])
print("chars:", len(cjk))
