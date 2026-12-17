"""Corbi Grotesk generator — original geometric grotesk built with FontForge.

Run with FontForge's Python:
  ffpython tools/font/generate_corbi_grotesk.py [output_dir]

Outputs four weights (Regular 400, Medium 500, SemiBold 600, Bold 700) as
TTF + WOFF2. Glyph centerlines are expanded with FontForge's circular stroke
pen (butt caps, miter joins), unioned with removeOverlap(), and corrected.
"""

import math
import os
import sys

import fontforge

CH = 700.0
XH = 520.0
ASC = 730.0
DESC = -190.0
OV = 10.0
UPM = 1000

INNER = 0.5522847498


def lerp(a, b, t):
    return a + (b - a) * t


def pt(cx, cy, rx, ry, deg):
    a = math.radians(deg)
    return (cx + rx * math.cos(a), cy + ry * math.sin(a))


def arc_to(ops, cx, cy, rx, ry, a1, a2, k=INNER):
    total = a2 - a1
    steps = max(1, int(math.ceil(abs(total) / 90.0 - 1e-9)))
    for i in range(1, steps + 1):
        t1 = math.radians(a1 + total * (i - 1) / steps)
        t2 = math.radians(a1 + total * i / steps)
        d = t2 - t1
        kk = (4.0 / 3.0) * math.tan(d / 4.0)
        p0 = (cx + rx * math.cos(t1), cy + ry * math.sin(t1))
        p3 = (cx + rx * math.cos(t2), cy + ry * math.sin(t2))
        c1 = (p0[0] - kk * rx * math.sin(t1), p0[1] + kk * ry * math.cos(t1))
        c2 = (p3[0] + kk * rx * math.sin(t2), p3[1] - kk * ry * math.cos(t2))
        ops.append(("C", c1[0], c1[1], c2[0], c2[1], p3[0], p3[1]))
    return ops


def arc_path(cx, cy, rx, ry, a1, a2):
    x, y = pt(cx, cy, rx, ry, a1)
    ops = [("M", x, y)]
    arc_to(ops, cx, cy, rx, ry, a1, a2)
    return ops


def oval_ops(cx, cy, rx, ry):
    ops = arc_path(cx, cy, rx, ry, 0, 360)
    ops.append(("Z",))
    return ops


def oval_hole_ops(cx, cy, rx, ry):
    ops = arc_path(cx, cy, rx, ry, 360, 0)
    ops.append(("Z",))
    return ops


def signed_area(points):
    total = 0.0
    n = len(points)
    for i in range(n):
        x0, y0 = points[i]
        x1, y1 = points[(i + 1) % n]
        total += x0 * y1 - x1 * y0
    return total / 2.0


def poly(points):
    pts = list(points)
    if signed_area(pts) < 0:
        pts.reverse()
    ops = [("M", pts[0][0], pts[0][1])]
    for x, y in pts[1:]:
        ops.append(("L", x, y))
    ops.append(("Z",))
    return ops


def rect_ops(x0, y0, x1, y1):
    return poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])


def band_h(x0, y0, x1, y1, thickness):
    """Diagonal band with horizontal cuts at y0 and y1."""
    dx = x1 - x0
    dy = y1 - y0
    length = math.hypot(dx, dy)
    ux = dx / length
    uy = dy / length
    nx = -uy
    ny = ux
    h = thickness / 2.0

    def cap(px, py):
        out = []
        for s in (1, -1):
            ex = px + s * h * nx
            ey = py + s * h * ny
            t = (py - ey) / uy
            out.append((ex + t * ux, py))
        return out

    p0 = cap(x0, y0)
    p1 = cap(x1, y1)
    return poly([p0[0], p0[1], p1[1], p1[0]])


def band_butt(x0, y0, x1, y1, thickness):
    dx = x1 - x0
    dy = y1 - y0
    length = math.hypot(dx, dy)
    ux = dx / length
    uy = dy / length
    nx = -uy
    ny = ux
    h = thickness / 2.0
    return poly(
        [
            (x0 + h * nx, y0 + h * ny),
            (x0 - h * nx, y0 - h * ny),
            (x1 - h * nx, y1 - h * ny),
            (x1 + h * nx, y1 + h * ny),
        ]
    )


def band_halfwidth(dx, dy, thickness):
    return thickness * math.hypot(dx, dy) / (2.0 * abs(dy))


def solve_edge_hw(w, thickness, y_span, x_start_is_left=True):
    """Horizontal half-width of a full-width diagonal band between y=0..y_span."""
    hw = thickness / 2.0
    for _ in range(24):
        dx = w - 2.0 * hw
        if dx <= 1.0:
            dx = 1.0
        nxt = thickness * math.hypot(dx, y_span) / (2.0 * y_span)
        if abs(nxt - hw) < 0.01:
            hw = nxt
            break
        hw = nxt
    return hw


def loop_right(xs, xr, yt, yb, r_tr, r_br):
    ops = [("M", xs, yt)]
    if r_tr > 0:
        ops.append(("L", xr - r_tr, yt))
        arc_to(ops, xr - r_tr, yt - r_tr, r_tr, r_tr, 90, 0)
    else:
        ops.append(("L", xr, yt))
    if r_br > 0:
        ops.append(("L", xr, yb + r_br))
        arc_to(ops, xr - r_br, yb + r_br, r_br, r_br, 0, -90)
    else:
        ops.append(("L", xr, yb))
    ops.append(("L", xs, yb))
    return ops


def mirror_x_ops(ops, w):
    out = []
    for op in ops:
        if op[0] == "M":
            out.append(("M", w - op[1], op[2]))
        elif op[0] == "L":
            out.append(("L", w - op[1], op[2]))
        elif op[0] == "C":
            out.append(
                (
                    "C",
                    w - op[1],
                    op[2],
                    w - op[3],
                    op[4],
                    w - op[5],
                    op[6],
                )
            )
        else:
            out.append(op)
    return out


def mirror_y_ops(ops, total):
    out = []
    for op in ops:
        if op[0] == "M":
            out.append(("M", op[1], total - op[2]))
        elif op[0] == "L":
            out.append(("L", op[1], total - op[2]))
        elif op[0] == "C":
            out.append(
                (
                    "C",
                    op[1],
                    total - op[2],
                    op[3],
                    total - op[4],
                    op[5],
                    total - op[6],
                )
            )
        else:
            out.append(op)
    return out


def draw_ops(pen, ops):
    for op in ops:
        if op[0] == "M":
            pen.moveTo((op[1], op[2]))
        elif op[0] == "L":
            pen.lineTo((op[1], op[2]))
        elif op[0] == "C":
            pen.curveTo((op[1], op[2]), (op[3], op[4]), (op[5], op[6]))
        elif op[0] == "Z":
            pen.closePath()


class Face:
    def __init__(self, style, weight, stroke):
        self.style = style
        self.weight = weight
        self.S = float(stroke)
        self.a = self.S / 2.0
        self.sb = round(self.S * 0.5)

    def __getattr__(self, name):
        if name == "SK":
            return self.S
        raise AttributeError(name)


class Glyph:
    def __init__(self, font, face, ch, w, sb=1.0, advance=None):
        self.font = font
        self.face = face
        self.ch = ch
        self.w = float(w)
        self.sb = sb
        self.advance = advance
        self.skels = []
        self.solids = []
        self.g = font.createChar(ord(ch))

    def sk(self, ops):
        self.skels.append(ops)

    def solid(self, ops):
        self.solids.append(ops)

    def circle(self, cx, cy, r):
        self.solids.append(oval_ops(cx, cy, r, r))

    def finalize(self):
        g = self.g
        if self.skels:
            pen = g.glyphPen()
            for ops in self.skels:
                draw_ops(pen, ops)
                if ops[-1][0] != "Z":
                    pen.endPath()
            pen = None
            g.stroke("circular", self.face.S, "butt", "miter")
        if self.solids:
            if self.skels:
                scratch_font = fontforge.font()
                scratch = scratch_font.createChar(65)
                pen = scratch.glyphPen()
                for ops in self.solids:
                    draw_ops(pen, ops)
                    if ops[-1][0] != "Z":
                        pen.endPath()
                pen = None
                g.layers[1] = g.layers[1] + scratch.layers[1]
                scratch_font.close()
            else:
                pen = g.glyphPen()
                for ops in self.solids:
                    draw_ops(pen, ops)
                    if ops[-1][0] != "Z":
                        pen.endPath()
                pen = None
        g.removeOverlap()
        g.correctDirection()
        if self.advance is None:
            adv = round(self.w + 2.0 * round(self.face.sb * self.sb))
        else:
            adv = round(self.advance)
        left = (adv - self.w) / 2.0
        if abs(left) > 1e-6:
            g.transform((1, 0, 0, 1, left, 0))
        g.width = round(adv)
        return g


def make_font(face):
    font = fontforge.font()
    font.encoding = "UnicodeFull"
    font.em = UPM
    font.ascent = 800
    font.descent = 200
    font.familyname = "Corbi Grotesk"
    font.fontname = "CorbiGrotesk-" + face.style
    font.fullname = "Corbi Grotesk " + face.style
    font.weight = face.style
    font.version = "1.0"
    font.copyright = "Corbi Grotesk - original typeface for Corbi, generated with FontForge."
    try:
        font.appendSFNTName("English (US)", "Family", "Corbi Grotesk")
        font.appendSFNTName("English (US)", "SubFamily", face.style)
        font.appendSFNTName("English (US)", "Fullname", "Corbi Grotesk " + face.style)
        font.appendSFNTName("English (US)", "PostScript", "CorbiGrotesk-" + face.style)
        font.appendSFNTName("English (US)", "Preferred Family", "Corbi Grotesk")
        font.appendSFNTName("English (US)", "Preferred SubFamily", face.style)
        font.appendSFNTName("English (US)", "UniqueID", "Corbi Grotesk " + face.style + " 1.0")
    except Exception:
        pass
    return font


def add_uppercase(font, F):
    a = F.a
    S = F.S
    capY = CH - a
    baseY = a
    waist = CH / 2.0

    def g(ch, w, sb=1.0, advance=None):
        return Glyph(font, F, ch, w, sb, advance)

    # A
    q = g("A", 600)
    target = 300.0
    hw = S / 2.0
    x0 = hw
    for _ in range(32):
        hw = S * math.hypot(target - x0, CH) / (2.0 * CH)
        x0 = hw
    q.solid(band_h(x0, 0, target, CH, S))
    q.solid(band_h(600 - x0, 0, target, CH, S))
    y_cb = round(CH * 0.21)
    y_mid = y_cb + S / 2.0
    x_left_mid = x0 + (target - x0) * (y_mid / CH)
    q.solid(rect_ops(x_left_mid, y_cb, 600 - x_left_mid, y_cb + S))
    q.finalize()

    # B
    q = g("B", 560)
    r_main = min(150.0, (CH / 2.0 - a) * 0.62)
    r_waist = 36.0
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk(loop_right(a, 560 - a, capY, waist, r_main, r_waist))
    q.sk(loop_right(a, 560 - a, waist, baseY, r_waist, r_main))
    q.finalize()

    # C
    q = g("C", 620)
    cy = CH / 2.0
    rx = 620 / 2.0 - a
    ry = CH / 2.0 + OV - a
    q.sk(arc_path(620 / 2.0, cy, rx, ry, 42, 318))
    q.finalize()

    # D
    q = g("D", 620)
    r = min(150.0, (CH - 2 * a) * 0.48)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk(loop_right(a, 620 - a, capY, baseY, r, r))
    q.finalize()

    # E
    q = g("E", 520)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", a, capY), ("L", 520, capY)])
    q.sk([("M", a, CH / 2.0), ("L", 520 * 0.84, CH / 2.0)])
    q.sk([("M", a, baseY), ("L", 520, baseY)])
    q.finalize()

    # F
    q = g("F", 500)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", a, capY), ("L", 500, capY)])
    q.sk([("M", a, round(CH * 0.54)), ("L", 500 * 0.86, round(CH * 0.54))])
    q.finalize()

    # G
    q = g("G", 620)
    cx = 620 / 2.0
    rx = cx - a
    ry = CH / 2.0 + OV - a
    ops = arc_path(cx, CH / 2.0, rx, ry, 42, 360)
    ops.append(("L", round(620 * 0.50), CH / 2.0))
    q.sk(ops)
    q.finalize()

    # H
    q = g("H", 560)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", 560 - a, 0), ("L", 560 - a, CH)])
    q.sk([("M", a, CH / 2.0), ("L", 560 - a, CH / 2.0)])
    q.finalize()

    # I
    q = g("I", S)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.finalize()

    # J
    q = g("J", 460)
    r = min(140.0, (460 - 2 * a) * 0.46)
    ops = [("M", 460 - a, CH), ("L", 460 - a, baseY + r)]
    arc_to(ops, 460 - a - r, baseY + r, r, r, 0, -90)
    ops.append(("L", a + r, baseY))
    arc_to(ops, a + r, baseY + r, r, r, 270, 180)
    ops.append(("L", a, baseY + r))
    q.sk(ops)
    q.finalize()

    # K
    q = g("K", 560)
    q.sk([("M", a, 0), ("L", a, CH)])
    yj = round(CH * 0.46)
    xj = S
    hw = S / 2.0
    xt = 560.0 - hw
    for _ in range(32):
        hw = S * math.hypot(xt - xj, CH - yj) / (2.0 * (CH - yj))
        xt = 560.0 - hw
    q.solid(band_h(xj, yj, xt, CH, S))
    hw = S / 2.0
    xb = 560.0 - hw
    for _ in range(32):
        hw = S * math.hypot(xb - xj, yj) / (2.0 * yj)
        xb = 560.0 - hw
    q.solid(band_h(xj, yj, xb, 0, S))
    q.finalize()

    # L
    q = g("L", 480)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", a, baseY), ("L", 480, baseY)])
    q.finalize()

    # M
    q = g("M", 760)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", 760 - a, 0), ("L", 760 - a, CH)])
    hw = S / 2.0
    x_top = hw
    for _ in range(32):
        hw = S * math.hypot(380.0 - x_top, CH) / (2.0 * CH)
        x_top = hw
    q.solid(band_h(x_top, CH, 380, 0, S))
    q.solid(band_h(760 - x_top, CH, 380, 0, S))
    q.finalize()

    # N
    q = g("N", 600)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk([("M", 600 - a, 0), ("L", 600 - a, CH)])
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(600 - 2 * hw, CH) / (2.0 * CH)
    q.solid(band_h(hw, CH, 600 - hw, 0, S))
    q.finalize()

    # O
    q = g("O", 620, sb=0.78)
    cx = 310.0
    q.sk(oval_ops(cx, CH / 2.0, cx - a, CH / 2.0 + OV - a))
    q.finalize()

    # P
    q = g("P", 560, sb=0.92)
    y_bb = 300.0 + a
    r = min(140.0, (capY - y_bb) * 0.48)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk(loop_right(a, 560 - a, capY, y_bb, r, r))
    q.finalize()

    # Q
    q = g("Q", 640, sb=0.75)
    cx = 320.0
    rxy = CH / 2.0 + OV - a
    rxx = cx - a
    q.sk(oval_ops(cx, CH / 2.0, rxx, rxy))
    qx0, qy0 = pt(cx, CH / 2.0, rxx, rxy, -45)
    y1 = -35.0
    hw = S / 2.0
    x1 = 640.0 - hw
    for _ in range(32):
        hw = S * math.hypot(x1 - qx0, qy0 - y1) / (2.0 * (qy0 - y1))
        x1 = 640.0 - hw
    q.solid(band_h(qx0, qy0, x1, y1, S))
    q.finalize()

    # R
    q = g("R", 620)
    y_bb = 290.0 + a
    r = min(140.0, (capY - y_bb) * 0.48)
    q.sk([("M", a, 0), ("L", a, CH)])
    q.sk(loop_right(a, 620 - a, capY, y_bb, r, r))
    x0 = round(620 * 0.38)
    hw = S / 2.0
    x1 = 620.0 - hw
    for _ in range(32):
        hw = S * math.hypot(x1 - x0, y_bb) / (2.0 * y_bb)
        x1 = 620.0 - hw
    q.solid(band_h(x0, y_bb, x1, 0, S))
    q.finalize()

    # S
    q = g("S", 560, sb=0.86)
    cx = 280.0
    rx = cx - a
    y_mid = CH / 2.0
    top = CH + OV - a
    bot = -OV + a
    cy_t = (top + y_mid) / 2.0
    ry_t = (top - y_mid) / 2.0
    cy_l = (y_mid + bot) / 2.0
    ry_l = (y_mid - bot) / 2.0
    x0, y0 = pt(cx, cy_t, rx, ry_t, 25)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, cy_t, rx, ry_t, 25, 270)
    arc_to(ops, cx, cy_l, rx, ry_l, 90, -155)
    q.sk(ops)
    q.finalize()

    # T
    q = g("T", 580, sb=0.92)
    q.sk([("M", 0, capY), ("L", 580, capY)])
    q.sk([("M", 290, 0), ("L", 290, capY)])
    q.finalize()

    # U
    q = g("U", 620)
    r = min(160.0, (620 - 2 * a) * 0.42)
    ops = [("M", a, CH), ("L", a, baseY + r)]
    arc_to(ops, a + r, baseY + r, r, r, 180, 270)
    ops.append(("L", 620 - a - r, baseY))
    arc_to(ops, 620 - a - r, baseY + r, r, r, 270, 360)
    ops.append(("L", 620 - a, CH))
    q.sk(ops)
    q.finalize()

    # V
    q = g("V", 600, sb=0.7)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(300.0 - hw, CH) / (2.0 * CH)
    q.solid(band_h(hw, CH, 300, 0, S))
    q.solid(band_h(600 - hw, CH, 300, 0, S))
    q.finalize()

    # W
    q = g("W", 820, sb=0.7)
    l_bot = round(820 * 0.24)
    r_bot = 820 - l_bot
    m_top = 410.0
    hw1 = S / 2.0
    x_lt = hw1
    for _ in range(32):
        hw1 = S * math.hypot(l_bot - x_lt, CH) / (2.0 * CH)
        x_lt = hw1
    q.solid(band_h(x_lt, CH, l_bot, 0, S))
    q.solid(band_h(820 - x_lt, CH, r_bot, 0, S))
    q.solid(band_h(m_top, CH, l_bot, 0, S))
    q.solid(band_h(m_top, CH, r_bot, 0, S))
    q.finalize()

    # X
    q = g("X", 560, sb=0.74)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(560 - 2 * hw, CH) / (2.0 * CH)
    q.solid(band_h(hw, CH, 560 - hw, 0, S))
    q.solid(band_h(560 - hw, CH, hw, 0, S))
    q.finalize()

    # Y
    q = g("Y", 580, sb=0.78)
    yj = round(CH * 0.42)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(290 - hw, CH - yj) / (2.0 * (CH - yj))
    q.solid(band_h(hw, CH, 290, yj, S))
    q.solid(band_h(580 - hw, CH, 290, yj, S))
    q.sk([("M", 290, 0), ("L", 290, yj)])
    q.finalize()

    # Z
    q = g("Z", 540)
    q.solid(rect_ops(0, CH - S, 540, CH))
    q.solid(rect_ops(0, 0, 540, S))
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(540 - 2 * hw, CH) / (2.0 * CH)
    q.solid(band_h(540 - hw, CH, hw, 0, S))
    q.finalize()


def add_lowercase(font, F):
    a = F.a
    S = F.S
    baseY = a
    top_x = XH + OV - a
    arch_cy = round(XH * 0.45)
    arch_ry = top_x - arch_cy

    def g(ch, w, sb=0.92, advance=None):
        return Glyph(font, F, ch, w, sb, advance)

    # a
    q = g("a", 500, sb=0.9)
    arch_w = 500.0
    arch_rx = arch_w / 2.0 - a
    stem_x = arch_w - a
    ops = [("M", stem_x, 0), ("L", stem_x, arch_cy)]
    arc_to(ops, arch_w / 2.0, arch_cy, arch_rx, arch_ry, 0, 165)
    q.sk(ops)
    bowl_top_outer = round(XH * 0.58)
    cy_b = (bowl_top_outer - OV) / 2.0
    ry_b = cy_b - a + OV
    q.sk(oval_ops(arch_w / 2.0, cy_b, arch_rx, ry_b))
    q.finalize()

    # b
    q = g("b", 520)
    rx = 260.0 - a
    ry = XH / 2.0 + OV - a
    q.sk([("M", a, 0), ("L", a, ASC)])
    q.sk(oval_ops(260.0, XH / 2.0, rx, ry))
    q.finalize()

    # c
    q = g("c", 500, sb=0.9)
    q.sk(arc_path(250.0, XH / 2.0, 250.0 - a, XH / 2.0 + OV - a, 42, 318))
    q.finalize()

    # d
    q = g("d", 520, sb=0.9)
    q.sk([("M", 520 - a, 0), ("L", 520 - a, ASC)])
    q.sk(oval_ops(260.0, XH / 2.0, 260.0 - a, XH / 2.0 + OV - a))
    q.finalize()

    # e
    q = g("e", 520, sb=0.88)
    cx = 260.0
    cy = XH / 2.0
    ell_h = XH / 2.0 + OV - a
    rx = cx - a
    x0, y0 = pt(cx, cy, rx, ell_h, 0)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, cy, rx, ell_h, 0, 325)
    q.sk(ops)
    q.sk([("M", a, cy), ("L", 520 - a, cy)])
    q.finalize()

    # f
    q = g("f", 380, sb=1.0)
    rx = (380.0 - 2 * a) / 2.0
    top_outer = ASC + OV
    top_cy = top_outer - a - rx
    ops = [("M", a, 0), ("L", a, top_cy)]
    arc_to(ops, a + rx, top_cy, rx, rx, 180, 20)
    q.sk(ops)
    q.sk([("M", a, XH - a), ("L", 380, XH - a)])
    q.finalize()

    # g
    q = g("g", 520, sb=0.9)
    cx = 260.0
    rx = cx - a
    ry = XH / 2.0 + OV - a
    q.sk(oval_ops(cx, XH / 2.0, rx, ry))
    hook_cy = 80.0
    hook_ry = hook_cy - (DESC - OV + a)
    ops = [("M", 520 - a, XH / 2.0), ("L", 520 - a, hook_cy)]
    arc_to(ops, cx, hook_cy, rx, hook_ry, 0, -195)
    q.sk(ops)
    q.finalize()

    # h
    q = g("h", 500, sb=0.95)
    q.sk([("M", a, 0), ("L", a, ASC)])
    ops = [("M", a, 0), ("L", a, arch_cy)]
    arc_to(ops, 250.0, arch_cy, 250.0 - a, arch_ry, 180, 0)
    ops.append(("L", 500 - a, 0))
    q.sk(ops)
    q.finalize()

    # i
    gap = round(XH * 0.13)
    qi = g("i", S, sb=0.85)
    qi.sk([("M", a, 0), ("L", a, XH)])
    qi.circle(a, XH + gap + a, a)
    qi.finalize()

    # j
    q = g("j", 360, sb=0.85)
    rx = 180.0 - a
    hook_cy = 90.0
    hook_ry = hook_cy - (DESC - OV + a)
    ops = [("M", 360 - a, XH), ("L", 360 - a, hook_cy)]
    arc_to(ops, 180.0, hook_cy, rx, hook_ry, 0, -180)
    q.sk(ops)
    q.circle(360 - a, XH + gap + a, a)
    q.finalize()

    # k
    q = g("k", 480, sb=1.0)
    q.sk([("M", a, 0), ("L", a, ASC)])
    yj = round(XH * 0.46)
    xj = S
    hw = S / 2.0
    xt = 480.0 - hw
    for _ in range(32):
        hw = S * math.hypot(xt - xj, XH - yj) / (2.0 * (XH - yj))
        xt = 480.0 - hw
    q.solid(band_h(xj, yj, xt, XH, S))
    hw = S / 2.0
    xb = 480.0 - hw
    for _ in range(32):
        hw = S * math.hypot(xb - xj, yj) / (2.0 * yj)
        xb = 480.0 - hw
    q.solid(band_h(xj, yj, xb, 0, S))
    q.finalize()

    # l
    q = g("l", S, sb=0.85)
    q.sk([("M", a, 0), ("L", a, ASC)])
    q.finalize()

    # m
    q = g("m", 780, sb=0.95)
    rx = (390.0 - a) / 2.0
    ops = [("M", a, 0), ("L", a, arch_cy)]
    arc_to(ops, (a + 390.0) / 2.0, arch_cy, rx, arch_ry, 180, 0)
    arc_to(ops, (390.0 + 780.0 - a) / 2.0, arch_cy, rx, arch_ry, 180, 0)
    ops.append(("L", 780 - a, 0))
    q.sk(ops)
    q.sk([("M", 390.0, arch_cy), ("L", 390.0, 0)])
    q.finalize()

    # n
    q = g("n", 500, sb=0.92)
    ops = [("M", a, 0), ("L", a, arch_cy)]
    arc_to(ops, 250.0, arch_cy, 250.0 - a, arch_ry, 180, 0)
    ops.append(("L", 500 - a, 0))
    q.sk(ops)
    q.finalize()

    # o
    q = g("o", 520, sb=0.86)
    q.sk(oval_ops(260.0, XH / 2.0, 260.0 - a, XH / 2.0 + OV - a))
    q.finalize()

    # p
    q = g("p", 520, sb=0.92)
    q.sk([("M", a, XH), ("L", a, DESC)])
    q.sk(oval_ops(260.0, XH / 2.0, 260.0 - a, XH / 2.0 + OV - a))
    q.finalize()

    # q
    q = g("q", 520, sb=0.92)
    q.sk([("M", 520 - a, XH), ("L", 520 - a, DESC)])
    q.sk(oval_ops(260.0, XH / 2.0, 260.0 - a, XH / 2.0 + OV - a))
    q.finalize()

    # r
    q = g("r", 360, sb=1.05)
    rx = (360.0 - 2 * a) / 2.0
    cy = top_x - rx
    ops = [("M", a, 0), ("L", a, cy)]
    arc_to(ops, a + rx, cy, rx, rx, 180, 20)
    q.sk(ops)
    q.finalize()

    # s
    q = g("s", 440, sb=0.9)
    cx = 220.0
    rx = cx - a
    y_mid = XH / 2.0
    top = XH + OV - a
    bot = -OV + a
    cy_t = (top + y_mid) / 2.0
    ry_t = (top - y_mid) / 2.0
    cy_l = (y_mid + bot) / 2.0
    ry_l = (y_mid - bot) / 2.0
    x0, y0 = pt(cx, cy_t, rx, ry_t, 25)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, cy_t, rx, ry_t, 25, 270)
    arc_to(ops, cx, cy_l, rx, ry_l, 90, -155)
    q.sk(ops)
    q.finalize()

    # t
    q = g("t", 360, sb=0.96)
    r = min(90.0, (360.0 - a) * 0.42)
    top_y = round(ASC - 50)
    ops = [("M", a, top_y), ("L", a, baseY + r)]
    arc_to(ops, a + r, baseY + r, r, r, 180, 270)
    ops.append(("L", 360, baseY))
    q.sk(ops)
    q.sk([("M", a, XH - a), ("L", 360, XH - a)])
    q.finalize()

    # u
    q = g("u", 500, sb=0.92)
    r = min(150.0, (500 - 2 * a) * 0.42)
    ops = [("M", a, XH), ("L", a, baseY + r)]
    arc_to(ops, a + r, baseY + r, r, r, 180, 270)
    ops.append(("L", 500 - a - r, baseY))
    arc_to(ops, 500 - a - r, baseY + r, r, r, 270, 360)
    ops.append(("L", 500 - a, XH))
    q.sk(ops)
    q.finalize()

    # v
    q = g("v", 480, sb=0.86)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(240.0 - hw, XH) / (2.0 * XH)
    q.solid(band_h(hw, XH, 240, 0, S))
    q.solid(band_h(480 - hw, XH, 240, 0, S))
    q.finalize()

    # w
    q = g("w", 720, sb=0.86)
    l_bot = round(720 * 0.24)
    r_bot = 720 - l_bot
    m_top = 360.0
    hw1 = S / 2.0
    x_lt = hw1
    for _ in range(32):
        hw1 = S * math.hypot(l_bot - x_lt, XH) / (2.0 * XH)
        x_lt = hw1
    q.solid(band_h(x_lt, XH, l_bot, 0, S))
    q.solid(band_h(720 - x_lt, XH, r_bot, 0, S))
    q.solid(band_h(m_top, XH, l_bot, 0, S))
    q.solid(band_h(m_top, XH, r_bot, 0, S))
    q.finalize()

    # x
    q = g("x", 480, sb=0.86)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(480 - 2 * hw, XH) / (2.0 * XH)
    q.solid(band_h(hw, XH, 480 - hw, 0, S))
    q.solid(band_h(480 - hw, XH, hw, 0, S))
    q.finalize()

    # y
    q = g("y", 480, sb=0.86)
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(240.0 - hw, XH) / (2.0 * XH)
    q.solid(band_h(hw, XH, 240, 0, S))
    q.solid(band_h(480 - hw, XH, 240, 0, S))
    q.solid(band_h(240, 0, round(480 * 0.28), DESC, S))
    q.finalize()

    # z
    q = g("z", 440, sb=0.92)
    q.solid(rect_ops(0, XH - S, 440, XH))
    q.solid(rect_ops(0, 0, 440, S))
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(440 - 2 * hw, XH) / (2.0 * XH)
    q.solid(band_h(440 - hw, XH, hw, 0, S))
    q.finalize()


def add_digits(font, F):
    a = F.a
    S = F.S
    ADV = 600.0

    def g(ch, w):
        return Glyph(font, F, ch, w, 1.0, ADV)

    # 0
    q = g("0", 520)
    q.sk(oval_ops(260.0, CH / 2.0, 260.0 - a, CH / 2.0 + OV - a))
    q.finalize()

    # 1
    q = g("1", 520)
    cx = 260.0
    q.sk([("M", cx, 0), ("L", cx, CH)])
    q.sk([("M", cx - 125, round(CH * 0.80)), ("L", cx, CH - a)])
    q.finalize()

    # 2
    q = g("2", 520)
    cx = 260.0
    rx = cx - a
    cy_t = 470.0
    ry_t = CH + OV - a - cy_t
    x0, y0 = pt(cx, cy_t, rx, ry_t, 170)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, cy_t, rx, ry_t, 170, -35)
    ex, ey = pt(cx, cy_t, rx, ry_t, -35)
    x_bl = round(a * 1.2)
    ops.append(("L", x_bl, a))
    q.sk(ops)
    q.sk([("M", 0, a), ("L", 520, a)])
    q.finalize()

    # 3 — cubic skeleton with a mid nub
    def ops_three(cx, a_):
        p0 = (round(cx - 165), round(CH * 0.82))
        p1 = (round(cx + 200), round(CH * 0.74))
        pn = (round(cx - 40), round(CH * 0.51))
        p2 = (round(cx + 205), round(CH * 0.30))
        p3 = (round(cx - 185), round(CH * 0.16))
        ops = [("M", p0[0], p0[1])]
        ops.append(
            (
                "C",
                round(cx - 150),
                round(CH * 0.99),
                round(cx + 190),
                round(CH * 0.99),
                p1[0],
                p1[1],
            )
        )
        ops.append(
            (
                "C",
                round(cx + 200),
                round(CH * 0.63),
                round(cx + 130),
                round(CH * 0.55),
                pn[0],
                pn[1],
            )
        )
        ops.append(
            (
                "C",
                round(cx + 130),
                round(CH * 0.47),
                round(cx + 220),
                round(CH * 0.40),
                p2[0],
                p2[1],
            )
        )
        ops.append(
            (
                "C",
                round(cx + 195),
                round(CH * 0.18),
                round(cx - 130),
                round(CH * 0.10),
                p3[0],
                p3[1],
            )
        )
        return [ops]

    q = g("3", 520)
    for ops in ops_three(260.0, a):
        q.sk(ops)
    q.finalize()

    # 4
    q = g("4", 520)
    x_stem = 520.0 - a - 60.0
    q.solid(rect_ops(x_stem - a, 0, x_stem + a, CH))
    y_cb = round(CH * 0.30)
    q.solid(rect_ops(0, y_cb - a, 520, y_cb + a))
    hw = S / 2.0
    for _ in range(32):
        hw = S * math.hypot(x_stem - hw, CH - y_cb) / (2.0 * (CH - y_cb))
    q.solid(band_h(hw, y_cb, x_stem, CH, S))
    q.finalize()

    # 5
    q = g("5", 480)
    cx = 240.0
    rx = cx - a
    cy_b = 210.0
    ry_b = cy_b - a + OV
    q.sk([("M", 480.0, CH - a), ("L", a, CH - a), ("L", a, cy_b)])
    ops = arc_path(cx, cy_b, rx, ry_b, 180, -150)
    q.sk(ops)
    q.finalize()

    # 6
    def ops_six(cx, a_):
        w = 520.0
        rx = 260.0 - a_
        bowl_cy = 230.0
        bowl_ry = bowl_cy - a_ + OV
        ring = oval_ops(cx, bowl_cy, rx, bowl_ry)
        top_cy = 470.0
        top_ry = CH + OV - a_ - top_cy
        x0, y0 = pt(cx, top_cy, rx, top_ry, 25)
        arc = [("M", x0, y0)]
        arc_to(arc, cx, top_cy, rx, top_ry, 25, 225)
        return [ring, arc]

    q = g("6", 520)
    for ops in ops_six(260.0, a):
        q.sk(ops)
    q.finalize()

    # 7
    q = g("7", 520)
    q.solid(rect_ops(0, CH - S, 520, CH))
    x1 = round(520 * 0.30)
    hw = S / 2.0
    x0 = 520.0 - hw
    for _ in range(32):
        hw = S * math.hypot(x0 - x1, CH) / (2.0 * CH)
        x0 = 520.0 - hw
    q.solid(band_h(x0, CH, x1, 0, S))
    q.finalize()

    # 8
    q = g("8", 520)
    cx = 260.0
    rx_b = 260.0 - a
    rx_t = rx_b * 0.94
    bottom_ct = a - OV
    top_ct = CH + OV - a
    y_mid = CH / 2.0
    cy_t = (top_ct + (y_mid - 10)) / 2.0
    ry_t = (top_ct - (y_mid - 10)) / 2.0
    cy_b = ((y_mid + 10) + bottom_ct) / 2.0
    ry_b = ((y_mid + 10) - bottom_ct) / 2.0
    q.sk(oval_ops(cx, cy_t, rx_t, ry_t))
    q.sk(oval_ops(cx, cy_b, rx_b, ry_b))
    q.finalize()

    # 9 — vertical mirror of 6
    q = g("9", 520)
    for ops in ops_six(260.0, a):
        q.sk(mirror_y_ops(ops, CH))
    q.finalize()


def add_punctuation(font, F):
    a = F.a
    S = F.S
    D = round(S)

    def g(ch, w, sb=0.75, advance=None):
        return Glyph(font, F, ch, w, sb, advance)

    # space + nbsp
    for code in (32, 160):
        glyph = font.createChar(code)
        glyph.width = round(250 + S * 0.35)

    # period
    q = g(".", D)
    q.circle(D / 2.0, D / 2.0, D / 2.0)
    q.finalize()

    # comma
    q = g(",", D)
    cx = D / 2.0
    q.circle(cx, D / 2.0, D / 2.0)
    q.solid(band_butt(cx, D * 0.35, cx - D * 0.12, DESC * 0.55, D * 0.5))
    q.finalize()

    # colon
    q = g(":", D)
    q.circle(D / 2.0, D / 2.0, D / 2.0)
    q.circle(D / 2.0, XH - D / 2.0, D / 2.0)
    q.finalize()

    # semicolon
    q = g(";", D)
    cx = D / 2.0
    q.circle(cx, XH - D / 2.0, D / 2.0)
    q.circle(cx, D / 2.0, D / 2.0)
    q.solid(band_butt(cx, D * 0.35, cx - D * 0.12, DESC * 0.55, D * 0.5))
    q.finalize()

    # exclamation
    q = g("!", S, sb=0.85)
    cx = a
    stem_bottom = D + round(S * 0.5)
    q.sk([("M", cx, stem_bottom), ("L", cx, CH)])
    q.circle(cx, D / 2.0, D / 2.0)
    q.finalize()

    # question
    q = g("?", 420, sb=0.78)
    cx = 210.0
    rx = cx - a
    top_cy = 470.0
    top_ry = CH - a - top_cy
    x0, y0 = pt(cx, top_cy, rx, top_ry, 180)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, top_cy, rx, top_ry, 180, -45)
    stem_top = round(CH * 0.46)
    ops.append(
        (
            "C",
            round(cx + rx * 0.35),
            round(CH * 0.43),
            cx,
            round(CH * 0.50),
            cx,
            stem_top,
        )
    )
    ops.append(("L", cx, 205))
    q.sk(ops)
    q.circle(cx, D / 2.0, D / 2.0)
    q.finalize()

    # quotes
    def quote_mark(q, cx, top, width, height, lean):
        pts = [
            (cx - width / 2.0, top),
            (cx + width / 2.0, top),
            (cx + width * 0.28 + lean, top - height),
            (cx - width * 0.22 - lean, top - height),
        ]
        q.solid(poly(pts))

    q = g("'", round(S * 0.55), sb=1.0)
    quote_mark(q, q.w / 2.0, CH, round(S * 0.36), round(S * 1.25), 0)
    q.finalize()

    q = g('"', round(S * 1.15), sb=1.0)
    quote_mark(q, q.w * 0.27, CH, round(S * 0.36), round(S * 1.25), 0)
    quote_mark(q, q.w * 0.73, CH, round(S * 0.36), round(S * 1.25), 0)
    q.finalize()

    q = g("\u2018", round(S * 0.55), sb=1.0)
    quote_mark(q, q.w / 2.0, CH, round(S * 0.36), round(S * 1.15), -round(S * 0.08))
    q.finalize()

    q = g("\u2019", round(S * 0.55), sb=1.0)
    quote_mark(q, q.w / 2.0, CH, round(S * 0.36), round(S * 1.15), round(S * 0.08))
    q.finalize()

    q = g("\u201C", round(S * 1.15), sb=1.0)
    quote_mark(q, q.w * 0.27, CH, round(S * 0.36), round(S * 1.15), -round(S * 0.08))
    quote_mark(q, q.w * 0.73, CH, round(S * 0.36), round(S * 1.15), -round(S * 0.08))
    q.finalize()

    q = g("\u201D", round(S * 1.15), sb=1.0)
    quote_mark(q, q.w * 0.27, CH, round(S * 0.36), round(S * 1.15), round(S * 0.08))
    quote_mark(q, q.w * 0.73, CH, round(S * 0.36), round(S * 1.15), round(S * 0.08))
    q.finalize()

    # backtick
    q = g("`", round(S * 0.55), sb=1.0)
    quote_mark(q, q.w / 2.0, CH, round(S * 0.34), round(S * 1.0), round(S * 0.1))
    q.finalize()

    # hyphen / dashes
    q = g("-", round(S * 1.8), sb=0.8)
    cy = round(CH * 0.34)
    q.solid(rect_ops(0, cy - a, q.w, cy + a))
    q.finalize()

    q = g("\u2013", round(S * 3.0), sb=0.75)
    q.solid(rect_ops(0, cy - a, q.w, cy + a))
    q.finalize()

    q = g("\u2014", round(S * 4.6), sb=0.7)
    q.solid(rect_ops(0, cy - a, q.w, cy + a))
    q.finalize()

    # underscore
    q = g("_", round(S * 3.6), sb=0.7)
    q.solid(rect_ops(0, -round(S * 0.75), q.w, -round(S * 0.75) + S))
    q.finalize()

    # parentheses
    def paren(ch, w, mirror):
        qp = g(ch, w, sb=1.05)
        rx = (w - a) / 1.342
        cx = rx + a
        cy = CH / 2.0
        ry = (CH / 2.0 - a) / math.sin(math.radians(70))
        ops = arc_path(cx, cy, rx, ry, 70, 290)
        qp.sk(mirror_x_ops(ops, w) if mirror else ops)
        qp.finalize()

    paren("(", 300, False)
    paren(")", 300, True)

    # brackets
    q = g("[", 250, sb=1.0)
    q.sk([("M", 250, CH - a), ("L", a, CH - a), ("L", a, a), ("L", 250, a)])
    q.finalize()

    q = g("]", 250, sb=1.0)
    q.sk([("M", 0, CH - a), ("L", 250 - a, CH - a), ("L", 250 - a, a), ("L", 0, a)])
    q.finalize()

    # braces
    def brace(ch, w, mirror):
        qb = g(ch, w, sb=1.0)
        xs = round(w * 0.58)
        x_tip = a + 8
        yt = CH - a
        yb = a
        ops = [("M", w, yt)]
        ops.append(("L", round(xs + 50), yt))
        ops.append(("C", round(xs + 10), yt, xs, round(yt - 60), xs, round(yt - 110)))
        ops.append(("L", xs, round(CH / 2.0 + 90)))
        ops.append(("C", xs, round(CH / 2.0 + 35), x_tip + 24, round(CH / 2.0 + 18), x_tip, CH / 2.0))
        ops.append(("C", x_tip + 24, round(CH / 2.0 - 18), xs, round(CH / 2.0 - 35), xs, round(CH / 2.0 - 90)))
        ops.append(("L", xs, round(yb + 110)))
        ops.append(("C", xs, round(yb + 60), round(xs + 10), yb, round(xs + 50), yb))
        ops.append(("L", w, yb))
        qb.sk(mirror_x_ops(ops, w) if mirror else ops)
        qb.finalize()

    brace("{", 280, False)
    brace("}", 280, True)

    # pipe
    q = g("|", S, sb=0.9)
    q.sk([("M", a, -120), ("L", a, CH)])
    q.finalize()

    # slash + backslash
    q = g("/", 360, sb=0.8)
    hw = solve_edge_hw(360.0, S, CH)
    q.solid(band_h(hw, 0, 360.0 - hw, CH, S))
    q.finalize()

    q = g("\\", 360, sb=0.8)
    hw = solve_edge_hw(360.0, S, CH)
    q.solid(band_h(360.0 - hw, 0, hw, CH, S))
    q.finalize()

    # plus, minus, equals
    q = g("+", 420, sb=0.82)
    cypt = round(CH * 0.40)
    half = round(q.w * 0.42)
    q.solid(rect_ops(0, cypt - a, q.w, cypt + a))
    q.solid(rect_ops(q.w / 2.0 - a, cypt - half, q.w / 2.0 + a, cypt + half))
    q.finalize()

    q = g("=", 420, sb=0.82)
    cypt = round(CH * 0.40)
    gap = round(S * 0.62)
    q.solid(rect_ops(0, cypt + gap / 2.0 - a, q.w, cypt + gap / 2.0 + a))
    q.solid(rect_ops(0, cypt - gap / 2.0 - a, q.w, cypt - gap / 2.0 + a))
    q.finalize()

    # less / greater
    def chevron(ch, mirror):
        w = 340.0
        qc = g(ch, w, sb=0.9)
        cypt = round(CH * 0.42)
        d = 180.0
        thick = S * 0.85
        m = d / w
        v = thick / 2.0
        xi = 0.0
        for _ in range(40):
            v = thick * math.sqrt(1.0 + m * m) / 2.0
            xi = 2.0 * v / m
            nxt = (d + v) / w
            if abs(nxt - m) < 0.0005:
                m = nxt
                break
            m = nxt
        v = thick * math.sqrt(1.0 + m * m) / 2.0
        xi = 2.0 * v / m
        pts = [
            (0, cypt),
            (w, cypt + d + v),
            (w, cypt + d - v),
            (xi, cypt),
            (w, cypt - d + v),
            (w, cypt - d - v),
        ]
        qc.solid(poly([(w - x, y) for x, y in pts]) if mirror else poly(pts))
        qc.finalize()

    chevron("<", False)
    chevron(">", True)

    # caret
    q = g("^", 360, sb=0.86)
    q.solid(band_butt(30, 190, 180, 430, round(S * 0.8)))
    q.solid(band_butt(330, 190, 180, 430, round(S * 0.8)))
    q.finalize()

    # tilde
    q = g("~", 420, sb=0.86)
    cypt = round(CH * 0.40)
    ops = [("M", a, cypt)]
    ops.append(("C", a + 80, cypt + 90, a + 130, cypt + 90, 210, cypt))
    ops.append(("C", 290, cypt - 90, 340, cypt - 90, 420 - a, cypt))
    q.sk(ops)
    q.finalize()

    # asterisk
    q = g("*", round(S * 2.4), sb=0.85)
    cypt = round(CH * 0.74)
    arm = round(S * 1.45)
    thick = round(S * 0.62)
    cx = q.w / 2.0
    for ang in (90, 30, -30):
        rad = math.radians(ang)
        dx = math.cos(rad) * arm
        dy = math.sin(rad) * arm
        q.solid(band_butt(cx - dx, cypt - dy, cx + dx, cypt + dy, thick))
    q.finalize()

    # ampersand
    q = g("&", 620, sb=0.82)
    cx1 = round(620 * 0.44)
    cy1 = round(CH * 0.75)
    rx1 = round(620 * 0.17)
    ry1 = round(CH * 0.15)
    q.sk(oval_ops(cx1, cy1, rx1, ry1))
    cx2 = round(620 * 0.42)
    cy2 = round(CH * 0.33)
    rx2 = round(620 * 0.26)
    ry2 = cy2 - a + OV
    q.sk(oval_ops(cx2, cy2, rx2, ry2))
    x0 = round(cx2 + rx2 * 0.55)
    y0 = round(CH * 0.44)
    hw = S / 2.0
    x1 = 620.0 - hw
    for _ in range(32):
        hw = S * math.hypot(x1 - x0, y0) / (2.0 * y0)
        x1 = 620.0 - hw
    q.solid(band_h(x0, y0, x1, 0, S))
    q.finalize()

    # at
    q = g("@", 740, sb=0.72)
    cx = 370.0
    cy = CH / 2.0
    rx = cx - a
    ry = cy + OV - a
    q.sk(arc_path(cx, cy, rx, ry, -30, 300))
    ix = 350.0
    iy = round(CH * 0.48)
    irx = round(740 * 0.16)
    iry = round(CH * 0.17)
    q.sk(oval_ops(ix, iy, irx, iry))
    q.sk([("M", ix + irx, round(iy - iry)), ("L", ix + irx, round(iy + iry)), ("L", round(ix + irx + 80), round(iy + iry))])
    q.finalize()

    # hash
    q = g("#", 520, sb=0.82)
    q.sk([("M", round(520 * 0.36), 0), ("L", round(520 * 0.36), CH)])
    q.sk([("M", round(520 * 0.64), 0), ("L", round(520 * 0.64), CH)])
    q.sk([("M", 0, round(CH * 0.34)), ("L", 520, round(CH * 0.34))])
    q.sk([("M", 0, round(CH * 0.66)), ("L", 520, round(CH * 0.66))])
    q.finalize()

    # dollar
    q = g("$", 460, sb=0.88)
    cx = 230.0
    rx = cx - a
    y_mid = CH / 2.0
    top = CH + OV - a
    bot = -OV + a
    cy_t = (top + y_mid) / 2.0
    ry_t = (top - y_mid) / 2.0
    cy_l = (y_mid + bot) / 2.0
    ry_l = (y_mid - bot) / 2.0
    x0, y0 = pt(cx, cy_t, rx, ry_t, 25)
    ops = [("M", x0, y0)]
    arc_to(ops, cx, cy_t, rx, ry_t, 25, 270)
    arc_to(ops, cx, cy_l, rx, ry_l, 90, -155)
    q.sk(ops)
    q.sk([("M", cx, -70), ("L", cx, CH + 70)])
    q.finalize()

    # percent
    q = g("%", 520, sb=0.84)
    r_out = round(S * 0.95)
    thick = round(S * 0.52)
    inner = r_out - thick
    q.solid(oval_ops(r_out, CH - r_out, r_out, r_out))
    q.solid(oval_hole_ops(r_out, CH - r_out, inner, inner))
    q.solid(oval_ops(520 - r_out, r_out, r_out, r_out))
    q.solid(oval_hole_ops(520 - r_out, r_out, inner, inner))
    q.solid(
        band_butt(
            round(520 * 0.26),
            round(CH * 0.07),
            round(520 * 0.74),
            round(CH * 0.93),
            round(S * 0.58),
        )
    )
    q.finalize()

    # middle dot, bullet, ellipsis, multiply
    q = g("\u00B7", D, sb=0.85)
    q.circle(D / 2.0, round(CH * 0.36), D / 2.0)
    q.finalize()

    q = g("\u2022", round(S * 1.15), sb=1.2)
    q.circle(q.w / 2.0, round(CH * 0.36), round(S * 1.15) / 2.0)
    q.finalize()

    q = g("\u2026", round(S * 3.6), sb=0.7)
    r = round(S * 0.48)
    q.circle(r, r, r)
    q.circle(q.w / 2.0, r, r)
    q.circle(q.w - r, r, r)
    q.finalize()

    q = g("\u00D7", 360, sb=0.9)
    cx = 180.0
    cypt = round(CH * 0.40)
    d = round(360 * 0.30)
    thick = round(S * 0.78)
    q.solid(band_butt(cx - d, cypt - d, cx + d, cypt + d, thick))
    q.solid(band_butt(cx + d, cypt - d, cx - d, cypt + d, thick))
    q.finalize()


def build_weight(style, weight, stroke, out_dir):
    F = Face(style, weight, stroke)
    font = make_font(F)
    add_uppercase(font, F)
    add_lowercase(font, F)
    add_digits(font, F)
    add_punctuation(font, F)
    os.makedirs(out_dir, exist_ok=True)
    ttf = os.path.join(out_dir, "CorbiGrotesk-" + style + ".ttf")
    woff2 = os.path.join(out_dir, "CorbiGrotesk-" + style + ".woff2")
    font.generate(ttf)
    font.close()
    opened = fontforge.open(ttf)
    opened.generate(woff2)
    opened.close()
    return ttf, woff2


def main():
    repo = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    out_dir = sys.argv[1] if len(sys.argv) > 1 else os.path.join(repo, "app", "frontend", "public", "fonts")
    weights = [
        ("Regular", 400, 82),
        ("Medium", 500, 100),
        ("SemiBold", 600, 118),
        ("Bold", 700, 146),
    ]
    for style, weight, stroke in weights:
        ttf, woff2 = build_weight(style, weight, stroke, out_dir)
        print("generated", style, weight, ttf, woff2)


if __name__ == "__main__":
    main()
