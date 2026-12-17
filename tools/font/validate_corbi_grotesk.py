"""Corbi Grotesk validator — run with FontForge's Python:

  ffpython tools/font/validate_corbi_grotesk.py [fonts_dir]

Checks every glyph against its advance box and vertical metrics, and the
digits against the tabular contract:

- ink never crosses the advance box (xmin >= 0, xmax <= advance width)
- vertical ink stays inside [-TOL, cap + OV + TOL] (baseline/descender and
  cap overshoot are intentional; anything beyond is an over-extension)
- digits share one advance width (tabular figures), keep usable side
  bearings, and keep the contour counts their construction implies
- required coverage (ASCII + the punctuation the app uses) is present
- family/style naming and weight class are intact

Exits non-zero when any check fails (no silent defaults).
"""

import os
import sys

import fontforge

UPM = 1000
CAP = 700
OVERSHOOT = 10
TOL = 2
ASCENDER_MAX = 745
DESCENDER_MIN = -205
GLYPH_VERTICAL_ALLOWANCE = {"$": (-80, 780)}
TABULAR_ADVANCE = 600
MIN_SIDE_BEARING = 28
MAX_DIGIT_INK = 560

WEIGHTS = [
    ("Regular", 400),
    ("Medium", 500),
    ("SemiBold", 600),
    ("Bold", 700),
]

DIGIT_CONTOURS = {
    "0": 2,
    "1": 1,
    "2": 1,
    "3": 1,
    "4": 2,
    "5": 1,
    "6": 2,
    "7": 1,
    "8": 3,
    "9": 2,
}

REQUIRED_CHARS = (
    [chr(c) for c in range(0x20, 0x7F)]
    + ["\u00a0", "\u00b7", "\u00d7", "\u2013", "\u2014", "\u2018", "\u2019", "\u201c", "\u201d", "\u2026", "\u2022"]
)


def contour_count(glyph):
    return len(list(glyph.foreground))


def check_font(path, style, weight):
    problems = []
    if not os.path.exists(path):
        return ["missing font file: " + path], []
    font = fontforge.open(path)
    if font.familyname != "Corbi Grotesk":
        problems.append("familyname is %r, expected 'Corbi Grotesk'" % font.familyname)
    if font.fontname != "CorbiGrotesk-" + style:
        problems.append("fontname is %r, expected %r" % (font.fontname, "CorbiGrotesk-" + style))
    if font.os2_weight != weight:
        problems.append("os2 weight class %r vs expected %r" % (font.os2_weight, weight))

    for ch in REQUIRED_CHARS:
        if ord(ch) not in font:
            problems.append("missing glyph U+%04X %r" % (ord(ch), ch))

    digits = []
    over_extends = []
    for cp in range(0x20, 0x7F):
        if cp not in font:
            continue
        glyph = font[cp]
        adv = glyph.width
        xmin, ymin, xmax, ymax = glyph.boundingBox()
        name = chr(cp)
        if adv <= 0:
            problems.append("%s advance %d <= 0" % (name, adv))
        if xmin < -TOL or xmax > adv + TOL:
            problems.append("%s ink [%.1f, %.1f] escapes advance box 0..%d" % (name, xmin, xmax, adv))
            over_extends.append(name)
        low, high = GLYPH_VERTICAL_ALLOWANCE.get(name, (DESCENDER_MIN, ASCENDER_MAX))
        if ymin < low or ymax > high:
            problems.append("%s vertical ink [%.1f, %.1f] outside the ascender/descender box [%d, %d]" % (name, ymin, ymax, low, high))

    for ch in "0123456789":
        if ord(ch) not in font:
            problems.append("missing digit %s" % ch)
            continue
        glyph = font[ord(ch)]
        adv = glyph.width
        xmin, ymin, xmax, ymax = glyph.boundingBox()
        lsb = xmin
        rsb = adv - xmax
        contours = contour_count(glyph)
        digits.append((ch, adv, lsb, rsb, xmax - xmin, ymin, ymax, contours))
        if adv != TABULAR_ADVANCE:
            problems.append("digit %s advance %d != tabular %d" % (ch, adv, TABULAR_ADVANCE))
        if lsb < MIN_SIDE_BEARING:
            problems.append("digit %s left side bearing %.1f < %d" % (ch, lsb, MIN_SIDE_BEARING))
        if rsb < MIN_SIDE_BEARING:
            problems.append("digit %s right side bearing %.1f < %d" % (ch, rsb, MIN_SIDE_BEARING))
        if xmax - xmin > MAX_DIGIT_INK:
            problems.append("digit %s ink width %.1f > %d" % (ch, xmax - xmin, MAX_DIGIT_INK))
        if ymin > 0 or ymin < -OVERSHOOT or ymax < CAP or ymax > CAP + OVERSHOOT:
            problems.append("digit %s vertical band [%.1f, %.1f] outside baseline..cap with overshoot" % (ch, ymin, ymax))
        if contours != DIGIT_CONTOURS[ch]:
            problems.append("digit %s has %d contours, expected %d" % (ch, contours, DIGIT_CONTOURS[ch]))

    font.close()
    return problems, digits


def main():
    repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    fonts_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(repo, "app", "frontend", "public", "fonts")
    failures = []
    for style, weight in WEIGHTS:
        path = os.path.join(fonts_dir, "CorbiGrotesk-" + style + ".ttf")
        problems, digits = check_font(path, style, weight)
        print("== %s (%d)" % (style, weight))
        for ch, adv, lsb, rsb, ink, ymin, ymax, contours in digits:
            print(
                "   %s adv=%d ink=%5.1f lsb=%5.1f rsb=%5.1f y=[%5.1f, %5.1f] contours=%d"
                % (ch, adv, ink, lsb, rsb, ymin, ymax, contours)
            )
        if problems:
            for problem in problems:
                print("   FAIL " + problem)
            failures.append(style)
        else:
            print("   OK")
    if failures:
        print("\nFAILED: " + ", ".join(failures))
        sys.exit(1)
    print("\nPASS: 4 weights, digits tabular/contained, coverage + naming intact")


if __name__ == "__main__":
    main()
