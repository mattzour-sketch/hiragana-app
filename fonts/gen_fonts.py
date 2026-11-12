"""Builds the bundled web fonts in this folder.

The app ships its own fonts (no request to a font service): Klee One for the
Japanese text to study and M PLUS 2 for the UI. M PLUS 2 was chosen because it
has both the Czech letters and the Japanese characters, so no word mixes two
typefaces. The full fonts have several megabytes each, so they are cut down to
the characters the app uses: everything found in data.js, i18n.js, index.html,
app.js and style.css, plus all kana and the Latin ranges. Klee One keeps only
Japanese characters (it lacks some Czech letters); Latin text next to it comes
from the UI font.

Run from the project root after new kanji were added to data.js (the test
tests/fonts.test.js says when):

    pip install fonttools brotli
    python fonts/gen_fonts.py

The source TTFs are downloaded from the google/fonts repository into fonts/src/
(ignored by git) when they are not there yet.
"""

import pathlib
import sys
import urllib.parse
import urllib.request

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "fonts"
SRC = OUT / "src"
BASE_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/"

# (source file in google/fonts, output file, Japanese characters only?)
FONTS = [
    ("kleeone/KleeOne-Regular.ttf", "klee-one-400.woff2", True),
    ("kleeone/KleeOne-SemiBold.ttf", "klee-one-600.woff2", True),
    # Variable font; cut down to the weights the UI uses.
    ("mplus2/MPLUS2[wght].ttf", "m-plus-2.woff2", False),
]
UI_WEIGHTS = (400, 700)
LICENSES = [
    ("kleeone/OFL.txt", "OFL-KleeOne.txt"),
    ("mplus2/OFL.txt", "OFL-MPLUS2.txt"),
]

# Files whose characters the fonts must cover.
TEXT_FILES = ["data.js", "i18n.js", "index.html", "app.js", "style.css"]

# Always included, whether used today or not.
BASE_RANGES = [
    (0x0020, 0x007E),  # ASCII
    (0x00A0, 0x017F),  # Latin-1 and Latin Extended-A (Czech)
    (0x2010, 0x2027),  # dashes, quotes, ellipsis
    (0x3000, 0x303F),  # CJK punctuation
    (0x3041, 0x309F),  # hiragana
    (0x30A0, 0x30FF),  # katakana
    (0xFF01, 0xFF5E),  # full-width forms
]

# What counts as Japanese: the same ranges are the unicode-range of Klee One
# in style.css.
JAPANESE_RANGES = [
    (0x3000, 0x30FF),
    (0x3400, 0x4DBF),
    (0x4E00, 0x9FFF),
    (0xFF01, 0xFF5E),
]

# Characters from the text files are taken from these ranges only. Emoji,
# arrows and the check marks are not in these fonts; the system draws them.
TEXT_RANGES = BASE_RANGES + [
    (0x3400, 0x4DBF),  # CJK extension A
    (0x4E00, 0x9FFF),  # kanji
]


def in_ranges(cp, ranges):
    return any(lo <= cp <= hi for lo, hi in ranges)


def wanted_codepoints():
    cps = {cp for lo, hi in BASE_RANGES for cp in range(lo, hi + 1)}
    for name in TEXT_FILES:
        text = (ROOT / name).read_text(encoding="utf-8")
        cps.update(ord(ch) for ch in text if in_ranges(ord(ch), TEXT_RANGES))
    return cps


def fetch(rel, dest):
    if dest.exists():
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    print("downloading", rel)
    with urllib.request.urlopen(BASE_URL + urllib.parse.quote(rel), timeout=60) as response:
        data = response.read()
    # Written under another name first, so an interrupted run leaves no
    # half file that the next run would take for a finished download.
    partial = dest.with_name(dest.name + ".part")
    partial.write_bytes(data)
    partial.replace(dest)


def build(source, target, cps):
    options = subset.Options()
    options.flavor = "woff2"
    options.hinting = False
    # Keep the copyright and licence entries of the name table.
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    font = TTFont(source)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=sorted(cps))
    subsetter.subset(font)
    covered = set(font.getBestCmap())
    # After subsetting: the other order trips over glyphs that lose all their
    # variation data.
    if "fvar" in font:
        instancer.instantiateVariableFont(font, {"wght": UI_WEIGHTS}, inplace=True)
    subset.save_font(font, str(target), options)
    return covered


def main():
    cps = wanted_codepoints()
    japanese = {cp for cp in cps if in_ranges(cp, JAPANESE_RANGES)}
    # A character is covered when the UI font has it and, if it is Japanese,
    # Klee One has it too.
    covered_by_all = set(cps)
    for rel, out_name, japanese_only in FONTS:
        source = SRC / pathlib.PurePosixPath(rel).name
        fetch(rel, source)
        wanted = japanese if japanese_only else cps
        covered = build(source, OUT / out_name, wanted)
        covered_by_all &= covered | (cps - wanted)
        missing = sorted(wanted - covered)
        size_kb = (OUT / out_name).stat().st_size / 1024
        print(f"{out_name}: {len(covered)} characters, {size_kb:.0f} kB, {len(missing)} not in the font")
        if missing:
            # Code points, not the characters: a Windows console can't print them.
            print("   ", " ".join(f"U+{cp:04X}" for cp in missing))
    for rel, out_name in LICENSES:
        fetch(rel, OUT / out_name)

    # tests/fonts.test.js compares the app's texts with this list.
    chars = "".join(chr(cp) for cp in sorted(covered_by_all) if cp > 0x20)
    (OUT / "charset.txt").write_text(chars + "\n", encoding="utf-8", newline="\n")
    print(f"charset.txt: {len(chars)} characters covered")


if __name__ == "__main__":
    sys.exit(main())
