import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

FONT = "/System/Library/Fonts/Supplemental/"
M = {}
OBJ = {}


def ease(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def materials():
    def glass(name, color, density, rough=0.0, ior=1.45, coat=0.0):
        m, n, l, b = base(name)
        b.inputs["Base Color"].default_value = (1, 1, 1, 1)
        put(b, trans=1.0, rough=rough, ior=ior)
        if density:
            a = n.new("ShaderNodeVolumeAbsorption")
            a.inputs["Color"].default_value = srgb(color)
            a.inputs["Density"].default_value = density
            l.new(a.outputs[0], n["Material Output"].inputs["Volume"])
        M[name] = m
    glass("glass", "#a9d8ff", 0.16)
    glass("aqua", "#5fb4ff", 0.32)
    glass("frost", "#cfe9ff", 0.1, 0.16)
    glass("blue", "#3f9dff", 1.5)
    glass("ice", "#a6dcff", 0.8)
    M["gold"] = plain("gold", "#ffa628", metal=1, rough=0.26)
    M["dial"] = plain("dial", "#fffdf6", rough=0.25, coat=0.6, emit=0.0)
    M["ink"] = plain("ink", "#16305f", rough=0.3)
    M["royal"] = plain("royal", "#0b46c8", rough=0.2, coat=1.0)
    M["pearl"] = plain("pearl", "#f3f8fd", rough=0.12, coat=1.0)
    M["red"] = plain("red", "#c4101c", rough=0.14, coat=1.0, coat_rough=0.03)
    M["oak"] = plain("oak", "#b98a52", rough=0.5)
    M["black"] = plain("black", "#0f1218", rough=0.2, coat=0.6)
    M["pane"] = plain("pane", "#1b2c44", rough=0.03, coat=1.0)
    M["warm"] = emitter("warm", "#ffd59a", 6)


def water():
    m, n, l, b = base("water")
    b.inputs["Base Color"].default_value = srgb("#1273c9")
    put(b, rough=0.02, ior=1.4, spec=0.9)
    co = n.new("ShaderNodeTexCoord")
    prev = None
    for sc, st, di in ((0.09, 0.7, 1.1), (0.42, 0.75, 0.36), (1.7, 0.5, 0.07), (6.0, 0.25, 0.014)):
        mp = n.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (sc, sc * 1.9, sc)
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Detail"].default_value = 3
        t.inputs["Scale"].default_value = 1
        u = n.new("ShaderNodeBump")
        u.inputs["Strength"].default_value = st
        u.inputs["Distance"].default_value = di
        l.new(co.outputs["Object"], mp.inputs["Vector"])
        l.new(mp.outputs["Vector"], t.inputs["Vector"])
        l.new(t.outputs["Fac"], u.inputs["Height"])
        if prev:
            l.new(prev.outputs["Normal"], u.inputs["Normal"])
        prev = u
    l.new(prev.outputs["Normal"], b.inputs["Normal"])
    M["water"] = m
    g = Builder("water", None, 0)
    g.quad(m, (-1800, -300, 0), (1800, -300, 0), (1800, 3000, 0), (-1800, 3000, 0))
    g.build()


def ring(b, mat, c, R, r, n=96, plane="xz", seg=12):
    pts = []
    for k in range(n + 1):
        a = 2 * math.pi * k / n
        if plane == "xz":
            pts.append((c[0] + R * math.cos(a), c[1], c[2] + R * math.sin(a)))
        else:
            pts.append((c[0], c[1] + R * math.cos(a), c[2] + R * math.sin(a)))
    v, f = [], []
    for k in range(n):
        a = 2 * math.pi * k / n
        d = Vector((math.cos(a), 0, math.sin(a))) if plane == "xz" else Vector((0, math.cos(a), math.sin(a)))
        e = Vector((0, 1, 0)) if plane == "xz" else Vector((1, 0, 0))
        p = Vector(c) + d * R
        for j in range(seg):
            q = 2 * math.pi * j / seg
            v.append(tuple(p + d * math.cos(q) * r + e * math.sin(q) * r))
    for k in range(n):
        for j in range(seg):
            f.append((k * seg + j, ((k + 1) % n) * seg + j, ((k + 1) % n) * seg + (j + 1) % seg, k * seg + (j + 1) % seg))
    b.poly(mat, v, f, smooth=True)


def frustum(b, mat, h0, h1, z0, z1, cx=0, cy=0, flat=False):
    v = [(cx + sx * h, cy + sy * h, z) for h, z in ((h0, z0), (h1, z1)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    b.poly(mat, v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], flat)


def pinnacle(b, x, y, z, s=1.0):
    frustum(b, M["glass"], 0.2 * s, 0.2 * s, z, z + 0.7 * s, x, y)
    frustum(b, M["gold"], 0.25 * s, 0.25 * s, z + 0.7 * s, z + 0.77 * s, x, y)
    frustum(b, M["aqua"], 0.2 * s, 0.02 * s, z + 0.77 * s, z + 2.1 * s, x, y)
    b.lathe(M["gold"], [(0.001, -0.08 * s), (0.07 * s, -0.04 * s), (0.08 * s, 0.0), (0.07 * s, 0.05 * s), (0.02 * s, 0.1 * s), (0.012 * s, 0.4 * s), (0.001, 0.44 * s)], (x, y, z + 2.12 * s), 16)


def rotated(b, fn):
    for d in range(4):
        rot = Matrix.Rotation(d * math.pi / 2, 4, "Z")
        t = Builder("t")
        fn(t)
        for (mn, fl), (v, f, _) in t.data.items():
            b.poly(bpy.data.materials[mn], [tuple(rot @ Vector(q)) for q in v], f, fl if fl != "smooth" else False, fl == "smooth")


def bigben():
    c = collection("bigben", True)
    b = Builder("bb", c, 0.035)
    H = 17.0
    b.box(M["glass"], -1.3, 1.3, -1.3, 1.3, -6, H)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.lathe(M["frost"], [(0.34, -6), (0.34, H + 0.1)], (sx * 1.34, sy * 1.34, 0), 8, smooth=False)

    def side(t):
        for k in range(-3, 4):
            x = k * 0.33
            t.box(M["frost"], x - 0.045, x + 0.045, -1.4, -1.3, -6, H - 0.2)
        for j in range(8):
            z = -2.6 + j * 2.4
            t.box(M["pearl"], -1.62, 1.62, -1.47, -1.3, z, z + 0.16)
            t.box(M["gold"], -1.63, 1.63, -1.49, -1.45, z + 0.06, z + 0.1)
            for k in range(6):
                x = -0.83 + k * 0.33
                pts = [(x + 0.12 * math.cos(a), -1.36, z - 0.42 + 0.22 * math.sin(a)) for a in [math.pi * q / 8 for q in range(9)]]
                t.tube(M["pearl"], pts, 0.02, 6)
        z0 = H + 0.2
        t.box(M["pearl"], -1.78, 1.78, -1.8, -1.5, z0, z0 + 0.22)
        t.box(M["gold"], -1.8, 1.8, -1.83, -1.79, z0 + 0.08, z0 + 0.13)
        cz = z0 + 2.0
        t.lathe(M["dial"], [(1.27, 0.0), (1.27, -0.05), (0.001, -0.06)], (0, -1.62, cz), 72, "y")
        ring(t, M["gold"], (0, -1.69, cz), 1.32, 0.07)
        ring(t, M["gold"], (0, -1.69, cz), 0.92, 0.018)
        ring(t, M["ink"], (0, -1.69, cz), 1.22, 0.014)
        for q in range(60):
            a = q * math.pi / 30
            r0, r1, w = (0.95, 1.2, 0.034) if q % 5 == 0 else (1.13, 1.2, 0.01)
            d, e = Vector((math.sin(a), 0, math.cos(a))), Vector((math.cos(a), 0, -math.sin(a)))
            o = Vector((0, -1.69, cz))
            p = [o + d * r0 - e * w, o + d * r0 + e * w, o + d * r1 + e * w, o + d * r1 - e * w]
            g = Vector((0, -0.012, 0))
            t.poly(M["ink"], [tuple(x) for x in p] + [tuple(x + g) for x in p], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], True)
        for a, L, w in ((math.radians(305), 0.72, 0.055), (math.radians(60), 1.08, 0.035)):
            d, e = Vector((math.sin(a), 0, math.cos(a))), Vector((math.cos(a), 0, -math.sin(a)))
            o = Vector((0, -1.72, cz))
            p = [o - d * 0.2 - e * w, o - d * 0.2 + e * w, o + d * L * 0.75 + e * w * 1.2, o + d * L, o + d * L * 0.75 - e * w * 1.2]
            g = Vector((0, -0.025, 0))
            t.poly(M["ink"], [tuple(x) for x in p] + [tuple(x + g) for x in p], [(0, 1, 2, 3, 4), (9, 8, 7, 6, 5)] + [(k, k + 5, (k + 1) % 5 + 5, (k + 1) % 5) for k in range(5)], True)
        t.lathe(M["gold"], [(0.07, 0), (0.07, -0.06), (0.001, -0.08)], (0, -1.72, cz), 20, "y")
        for sx in (-1, 1):
            for sz in (-1, 1):
                t.lathe(M["gold"], [(0.13, 0), (0.1, -0.05), (0.001, -0.07)], (sx * 1.26, -1.6, cz + sz * 1.26), 6, "y")
        zt = z0 + 4.0
        t.box(M["pearl"], -1.82, 1.82, -1.84, -1.5, zt, zt + 0.24)
        t.box(M["gold"], -1.85, 1.85, -1.87, -1.83, zt + 0.1, zt + 0.15)
        for k in range(7):
            x = -1.32 + k * 0.44
            t.box(M["pearl"], x - 0.05, x + 0.05, -1.5, -1.4, zt + 0.24, zt + 1.7)
            if k < 6:
                t.tube(M["gold"], [(x + 0.22 + 0.17 * math.cos(a), -1.45, zt + 1.42 + 0.22 * math.sin(a)) for a in [math.pi * q / 8 for q in range(9)]], 0.02, 6)
        t.box(M["pearl"], -1.62, 1.62, -1.64, -1.3, zt + 1.7, zt + 1.9)
        t.box(M["gold"], -1.64, 1.64, -1.66, -1.62, zt + 1.78, zt + 1.83)
        for k in range(-1, 2):
            frustum(t, M["pearl"], 0.2, 0.2, zt + 2.2, zt + 2.6, k * 0.62, -1.18 + abs(k) * 0.0)
            frustum(t, M["gold"], 0.23, 0.01, zt + 2.6, zt + 3.05, k * 0.62, -1.18)
    rotated(b, side)
    for k in range(5):
        w = 4.6 - k * 0.5
        b.box(M["pearl"], -w, w, -w, w, 0.0 + k * 0.28 - 0.6, 0.0 + k * 0.28 - 0.32)
        b.box(M["gold"], -w - 0.02, w + 0.02, -w - 0.02, w + 0.02, 0.0 + k * 0.28 - 0.4, 0.0 + k * 0.28 - 0.37)
    z0 = H + 0.2
    zt = z0 + 4.0
    b.box(M["aqua"], -1.55, 1.55, -1.55, 1.55, z0, zt)
    b.box(M["frost"], -1.2, 1.2, -1.2, 1.2, zt + 0.24, zt + 1.7)
    frustum(b, M["aqua"], 1.5, 0.78, zt + 1.9, zt + 4.2)
    b.box(M["pearl"], -0.86, 0.86, -0.86, 0.86, zt + 4.2, zt + 4.34)
    b.box(M["gold"], -0.88, 0.88, -0.88, 0.88, zt + 4.25, zt + 4.29)
    for sx in (-1, 0, 1):
        for sy in (-1, 0, 1):
            if sx or sy:
                b.box(M["gold"], sx * 0.7 - 0.035, sx * 0.7 + 0.035, sy * 0.7 - 0.035, sy * 0.7 + 0.035, zt + 4.34, zt + 5.3)
    b.box(M["warm"], -0.22, 0.22, -0.22, 0.22, zt + 4.4, zt + 5.1)
    b.box(M["pearl"], -0.86, 0.86, -0.86, 0.86, zt + 5.3, zt + 5.44)
    frustum(b, M["aqua"], 0.84, 0.06, zt + 5.44, zt + 9.4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.tube(M["gold"], [(sx * 1.5, sy * 1.5, zt + 1.9), (sx * 0.78, sy * 0.78, zt + 4.2)], 0.035, 8)
            b.tube(M["gold"], [(sx * 0.84, sy * 0.84, zt + 5.44), (sx * 0.06, sy * 0.06, zt + 9.4)], 0.03, 8)
            pinnacle(b, sx * 1.72, sy * 1.72, zt + 0.24, 1.0)
    b.lathe(M["gold"], [(0.06, 0), (0.14, 0.08), (0.2, 0.22), (0.14, 0.36), (0.04, 0.44), (0.03, 1.2), (0.001, 1.3)], (0, 0, zt + 9.36), 24)
    b.box(M["gold"], -0.26, 0.26, -0.025, 0.025, zt + 10.25, zt + 10.31)
    b.build()
    return c


def bridgetower(b, x):
    s = 2.7
    top = 19.0
    for dy in (-1, 1):
        b.box(M["glass"], x - s, x + s, dy * 2.4 - 0.5, dy * 2.4 + 0.5, -6, 5.2) if False else None
    for sx in (-1, 1):
        b.box(M["glass"], x + sx * 2.1 - 0.6, x + sx * 2.1 + 0.6, -2.4, 2.4, -6, 9.0)
    b.box(M["glass"], x - s, x + s, -2.4, 2.4, 9.0, top)
    for z in (4.2, 9.0, 12.2, 15.4, top):
        b.box(M["pearl"], x - s - 0.12, x + s + 0.12, -2.52, 2.52, z - 0.12, z + 0.14) if z > 8 else None
        b.box(M["gold"], x - s - 0.14, x + s + 0.14, -2.54, 2.54, z - 0.02, z + 0.04) if z > 8 else None
    for sy in (-1, 1):
        for k in range(-1, 2):
            for z0, h in ((9.7, 1.7), (12.9, 1.7), (16.1, 1.9)):
                xx = x + k * 1.25
                y = sy * 2.46
                b.box(M["pane"], xx - 0.3, xx + 0.3, y - 0.03, y + 0.03, z0, z0 + h)
                for q in (-0.34, 0, 0.34):
                    b.box(M["pearl"], xx + q - 0.04, xx + q + 0.04, y - 0.08, y + 0.08, z0 - 0.05, z0 + h)
                b.tube(M["gold"], [(xx + 0.36 * math.cos(a), y + sy * 0.04, z0 + h + 0.36 * math.sin(a)) for a in [math.pi * q / 10 for q in range(11)]], 0.04, 6)
        b.tube(M["gold"], [(x + 1.5 * math.cos(a), sy * 2.45, 6.8 + 2.0 * math.sin(a)) for a in [math.pi * q / 16 for q in range(17)]], 0.09, 8)
    for sx in (-1, 1):
        for sy in (-1, 1):
            cx, cy = x + sx * s, sy * 2.4
            b.lathe(M["frost"], [(0.62, -6), (0.62, top + 1.4)], (cx, cy, 0), 8, smooth=False)
            for z in (4.2, 9.0, 12.2, 15.4, top, top + 1.4):
                b.lathe(M["gold"], [(0.66, -0.06), (0.72, 0), (0.72, 0.06), (0.66, 0.12)], (cx, cy, z), 16)
            b.lathe(M["aqua"], [(0.68, 0), (0.04, 3.6)], (cx, cy, top + 1.5), 8, smooth=False)
            b.lathe(M["gold"], [(0.04, 0), (0.12, 0.1), (0.12, 0.2), (0.03, 0.3), (0.02, 0.9), (0.001, 1)], (cx, cy, top + 5.0), 14)
    b.lathe(M["pearl"], [(5.4, -1.5), (5.4, 2.2), (5.1, 2.5), (4.4, 2.6)], (x, 0, 0), 8, smooth=False)
    b.lathe(M["gold"], [(5.42, 1.85), (5.46, 1.9), (5.46, 2.0), (5.42, 2.05)], (x, 0, 0), 8, smooth=False)
    frustum(b, M["aqua"], 2.3, 0.5, top + 0.14, top + 4.4, x, 0)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.tube(M["gold"], [(x + sx * 2.3, sy * 2.3, top + 0.14), (x + sx * 0.5, sy * 0.5, top + 4.4)], 0.06, 8)
    b.lathe(M["gold"], [(0.5, 0), (0.55, 0.1), (0.2, 0.3), (0.1, 1.0), (0.001, 2.0)], (x, 0, top + 4.4), 16)


def towerbridge():
    c = collection("bridge", True)
    b = Builder("tb", c, 0.04)
    X = 10.5
    for s in (-1, 1):
        bridgetower(b, s * X)
    for sy in (-1, 1):
        y = sy * 1.5
        for z in (15.6, 17.4):
            b.box(M["pearl"], -X + 2.6, X - 2.6, y - 0.16, y + 0.16, z - 0.12, z + 0.12)
            b.box(M["gold"], -X + 2.6, X - 2.6, y - 0.18, y + 0.18, z - 0.025, z + 0.025)
        n = 12
        w = (2 * X - 5.2) / n
        for k in range(n):
            a = -X + 2.6 + k * w
            b.tube(M["pearl"], [(a, y, 15.6), (a + w, y, 17.4)], 0.05, 8)
            b.tube(M["pearl"], [(a, y, 17.4), (a + w, y, 15.6)], 0.05, 8)
        b.box(M["aqua"], -X + 2.6, X - 2.6, y - 0.05, y + 0.05, 15.7, 17.3)
    b.box(M["glass"], -60, 60, -2.0, 2.0, 3.4, 3.95)
    for sy in (-1, 1):
        b.box(M["gold"], -60, 60, sy * 2.05 - 0.05, sy * 2.05 + 0.05, 3.9, 4.0)
        b.box(M["pearl"], -60, 60, sy * 2.02 - 0.03, sy * 2.02 + 0.03, 4.6, 4.68)
        for k in range(160):
            x = -60 + k * 0.75
            b.box(M["pearl"], x - 0.025, x + 0.025, sy * 2.02 - 0.025, sy * 2.02 + 0.025, 3.95, 4.6)
        for s in (-1, 1):
            pts = []
            for k in range(41):
                t = k / 40
                pts.append((s * (X + 2.7 + t * 34), sy * 2.1, 17.2 - 12.6 * (1 - (1 - t) ** 2.1)))
            b.tube(M["pearl"], pts, 0.17, 10)
            b.tube(M["gold"], [(p[0], p[1] + sy * 0.02, p[2] + 0.19) for p in pts], 0.05, 8)
            for k in range(2, 40, 2):
                p = pts[k]
                b.tube(M["gold"], [(p[0], p[1], 4.0), p], 0.035, 6)
    b.build()
    return c


def eye():
    c = collection("eye", True)
    b = Builder("eye", c, 0.02)
    R = 15.0
    for y in (-0.8, 0.8):
        ring(b, M["pearl"], (0, y, 0), R, 0.17, 128)
    ring(b, M["glass"], (0, 0, 0), R - 1.3, 0.3, 128)
    n = 64
    for k in range(n):
        a, a2 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        p = [(R * math.cos(a), -0.8, R * math.sin(a)), (R * math.cos(a), 0.8, R * math.sin(a))]
        q = ((R - 1.3) * math.cos(a2), 0, (R - 1.3) * math.sin(a2))
        b.tube(M["pearl"], p, 0.05, 6)
        b.tube(M["pearl"], [p[0], q], 0.045, 6)
        b.tube(M["pearl"], [p[1], q], 0.045, 6)
        b.tube(M["gold"], [((R - 1.3) * math.cos(a), 0, (R - 1.3) * math.sin(a)), (0.5 * math.cos(a), 1.4 if k % 2 else -1.4, 0.5 * math.sin(a))], 0.022, 6)
    b.lathe(M["gold"], [(0.001, -2.0), (0.5, -1.9), (0.7, -1.5), (0.55, -1.2), (0.55, 1.2), (0.7, 1.5), (0.5, 1.9), (0.001, 2.0)], (0, 0, 0), 32, "y")
    for s in (-1, 1):
        b.tube(M["pearl"], [(0, 1.9, 0), (s * 7.5, 9, -R - 7)], [0.35, 0.6], 16)
    b.build()
    cap = collection("capsule", True)
    q = Builder("cap", cap, 0)
    pts = [(max(0.002, 0.78 * math.sin(math.pi * k / 16)), -1.35 * math.cos(math.pi * k / 16)) for k in range(17)]
    q.lathe(M["glass"], pts, (0, 0, 0), 32, "y")
    q.lathe(M["pearl"], [(0.5, -0.8), (0.55, -0.7), (0.55, 0.7), (0.5, 0.8)], (0, 0, -0.3), 4, "y", False)
    for y in (-0.62, 0.62):
        ring(q, M["gold"], (0, y, 0), 0.755, 0.045, 48)
    q.build()
    return c, cap, R


def bubble(word, w, h, mat, flip=False):
    c = collection("bubble-" + word, True)
    cu = bpy.data.curves.new("b", "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = 0.02
    cu.bevel_depth = h * 0.16
    cu.bevel_resolution = 12
    r = h * 0.46
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180)):
        for k in range(13):
            a = math.radians(a0 + 90 * k / 12)
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    pts += [(-w * 0.2, -h / 2), (-w * 0.28, -h / 2 - h * 0.2), (-w * 0.34, -h / 2 - h * 0.36), (-w * 0.2, -h / 2 - h * 0.25), (-w * 0.03, -h / 2)]
    for k in range(13):
        a = math.radians(270 + 90 * k / 12)
        pts.append((w / 2 - r + r * math.cos(a), -h / 2 + r + r * math.sin(a)))
    if flip:
        pts = [(-x, y) for x, y in pts][::-1]
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts):
        p.co = (q[0], q[1], 0, 1)
    sp.use_cyclic_u = True
    cu.materials.append(mat)
    o = bpy.data.objects.new("bub", cu)
    o.rotation_euler = (math.pi / 2, 0, 0)
    c.objects.link(o)
    text(word, FONT + "Didot.ttc", h * 0.54, 0.05, M["royal"], (0, 0, 0.0), (math.pi / 2, 0, 0), c, 1.0, 0.012)
    return c


def letter(ch, size, mat, font="Arial Rounded Bold.ttf"):
    font = "Arial Bold.ttf" if ch in "łż" else font
    c = collection("letter-" + ch, True)
    text(ch, FONT + font, size, size * 0.05, mat, (0, 0, 0), (math.pi / 2, 0, 0), c, 1.0, size * 0.062)
    return c


def bus():
    c = collection("bus", True)
    b = Builder("bus", c, 0.09)
    L, W2 = 3.6, 0.85
    b.box(M["red"], -L, L, -W2, W2, 0.35, 3.1)
    for sy in (-1, 1):
        for z0, z1 in ((1.0, 1.68), (2.14, 2.78)):
            b.box(M["pane"], -L + 0.25, L - 0.3, sy * W2 - 0.015, sy * W2 + 0.02, z0, z1)
            for k in range(8):
                x = -L + 0.25 + k * (2 * L - 0.55) / 7
                b.box(M["red"], x - 0.04, x + 0.04, sy * W2 - 0.02, sy * W2 + 0.04, z0, z1)
        b.box(M["pearl"], -L + 0.1, L - 0.1, sy * W2, sy * W2 + 0.025, 1.83, 1.9)
    for s in (-1, 1):
        for z0, z1 in ((0.95, 1.7), (2.12, 2.8)):
            b.box(M["pane"], s * L - 0.02, s * L + 0.025, -W2 + 0.14, W2 - 0.14, z0, z1)
        for sy in (-1, 1):
            b.box(M["warm"], s * L, s * L + 0.04, sy * 0.6 - 0.1, sy * 0.6 + 0.1, 0.56, 0.7)
    for x in (-2.3, 2.2):
        for sy in (-1, 1):
            b.lathe(M["black"], [(0.3, -0.12), (0.42, -0.1), (0.42, 0.1), (0.3, 0.12)], (x, sy * 0.78, 0.4), 32, "y")
            b.lathe(M["pearl"], [(0.2, -0.13), (0.2, 0.13)], (x, sy * 0.78, 0.4), 24, "y")
    b.build()
    return c


def berlin():
    c = collection("berlin", True)
    b = Builder("bg", c, 0.04)
    W, H = 15.0, 13.0
    for k in range(4):
        w = W + 2.4 - k * 0.5
        d = 6.4 - k * 0.5
        b.box(M["pearl"], -w, -2.9, -d, d, -0.6 + k * 0.3, -0.3 + k * 0.3)
        b.box(M["pearl"], 2.9, w, -d, d, -0.6 + k * 0.3, -0.3 + k * 0.3)
    xs = [-13.6, -9.0, -4.4, 4.4, 9.0, 13.6]
    for x in xs:
        b.box(M["glass"], x - 0.5, x + 0.5, -3.2, 3.2, 0.6, H)
        for y in (-4.3, 4.3):
            b.lathe(M["gold"], [(1.16, 0.6), (1.2, 0.68), (1.2, 0.8), (1.12, 0.88)], (x, y, 0), 40)
            b.lathe(M["aqua"], [(1.0, 0.86), (0.98, 3.0), (0.84, H - 1.1)], (x, y, 0), 20, smooth=False)
            b.lathe(M["gold"], [(0.86, H - 1.1), (0.92, H - 1.04), (0.92, H - 0.9), (0.86, H - 0.84)], (x, y, 0), 40)
            b.lathe(M["pearl"], [(0.86, H - 0.84), (1.16, H - 0.42), (1.16, H - 0.3)], (x, y, 0), 40)
            b.box(M["pearl"], x - 1.2, x + 1.2, y - 1.2, y + 1.2, H - 0.3, H)
    b.box(M["glass"], -W, W, -5.4, 5.4, H, H + 1.5)
    b.box(M["pearl"], -W - 0.3, W + 0.3, -5.8, 5.8, H + 1.5, H + 1.8)
    b.box(M["gold"], -W - 0.34, W + 0.34, -5.84, 5.84, H + 1.62, H + 1.7)
    b.box(M["gold"], -W - 0.05, W + 0.05, -5.45, 5.45, H + 0.1, H + 0.2)
    for k in range(30):
        x = -W + 0.5 + k * (2 * W - 1) / 29
        b.box(M["pearl"], x - 0.16, x + 0.16, -5.5, -5.38, H + 0.4, H + 1.3)
    b.box(M["aqua"], -8.6, 8.6, -4.4, 4.4, H + 1.8, H + 3.9)
    b.box(M["pearl"], -8.9, 8.9, -4.7, 4.7, H + 3.9, H + 4.2)
    b.box(M["gold"], -8.94, 8.94, -4.74, 4.74, H + 4.0, H + 4.08)
    for k in range(3):
        w = 4.6 - k * 0.8
        b.box(M["pearl"], -w, w, -3.0 + k * 0.4, 3.0 - k * 0.4, H + 4.2 + k * 0.4, H + 4.6 + k * 0.4)
    z = H + 5.4
    b.lathe(M["gold"], [(0.5, 0), (0.62, 0.1), (0.3, 0.4), (0.24, 2.6), (0.4, 2.8), (0.001, 2.95)], (0, 0, z), 32)
    ring(b, M["gold"], (0, 0, z + 4.2), 1.15, 0.16, 64)
    for k in range(18):
        t = 2 * math.pi * k / 18
        b.lathe(M["gold"], [(0.001, -0.3), (0.14, -0.1), (0.14, 0.1), (0.001, 0.3)], (1.15 * math.cos(t), 0, z + 4.2 + 1.15 * math.sin(t)), 8)
    b.lathe(M["glass"], [(max(0.002, 0.72 * math.sin(math.pi * k / 16)), -0.72 * math.cos(math.pi * k / 16)) for k in range(17)], (0, 0, z + 4.2), 32)
    b.build()
    return c


def pisa():
    c = collection("pisa", True)
    b = Builder("ps", c, 0.02)
    tiers = 8
    z = 0.0
    for k in range(3):
        b.lathe(M["pearl"], [(6.2 - k * 0.5, k * 0.3 - 0.6), (6.2 - k * 0.5, k * 0.3 - 0.3)], (0, 0, 0), 96)
    for t in range(tiers):
        R = 3.5 if t < 7 else 2.5
        h = 4.2 if t == 0 else 2.9
        n = 15 if t == 0 else 30 if t < 7 else 12
        b.lathe(M["glass"], [(R * 0.8, z), (R * 0.8, z + h)], (0, 0, 0), 72)
        b.lathe(M["pearl"], [(R * 0.8, z + h - 0.24), (R + 0.16, z + h - 0.2), (R + 0.2, z + h), (R * 0.8, z + h)], (0, 0, 0), 96)
        b.lathe(M["gold"], [(R + 0.17, z + h - 0.13), (R + 0.22, z + h - 0.1), (R + 0.22, z + h - 0.05), (R + 0.17, z + h - 0.02)], (0, 0, 0), 96)
        for k in range(n):
            a = 2 * math.pi * (k + 0.5) / n
            a2 = 2 * math.pi * (k + 1.5) / n
            x, y = R * math.cos(a), R * math.sin(a)
            b.lathe(M["frost"], [(0.12, z), (0.09, z + 0.1), (0.08, z + h * 0.62), (0.13, z + h * 0.7)], (x, y, 0), 12)
            arch = []
            for q in range(9):
                u = q / 8
                g = a + (a2 - a) * u
                arch.append((R * math.cos(g), R * math.sin(g), z + h * 0.7 + (h * 0.2) * math.sin(math.pi * u)))
            b.tube(M["pearl"], arch, 0.06, 6)
        z += h
    b.lathe(M["aqua"], [(2.0, z), (1.7, z + 0.5), (0.9, z + 1.0), (0.001, z + 1.2)], (0, 0, 0), 48)
    b.lathe(M["gold"], [(0.05, z + 1.1), (0.16, z + 1.3), (0.05, z + 1.5), (0.03, z + 2.8), (0.001, z + 2.9)], (0, 0, 0), 16)
    b.build()
    return c


def mill():
    c = collection("mill", True)
    b = Builder("ml", c, 0.03)
    for k in range(3):
        b.lathe(M["pearl"], [(5.0 - k * 0.5, k * 0.3 - 0.6), (5.0 - k * 0.5, k * 0.3 - 0.3)], (0, 0, 0), 64)
    b.lathe(M["glass"], [(2.9, 0.2), (2.75, 2.0), (2.5, 8.6)], (0, 0, 0), 64)
    for z, r in ((0.3, 2.95), (4.6, 2.69), (8.5, 2.56)):
        b.lathe(M["gold"], [(r, z), (r + 0.08, z + 0.04), (r + 0.08, z + 0.16), (r, z + 0.2)], (0, 0, 0), 64)
    b.lathe(M["blue"], [(3.0, 8.7), (2.9, 8.95), (0.12, 12.2)], (0, 0, 0), 64)
    b.lathe(M["gold"], [(0.12, 12.1), (0.22, 12.3), (0.1, 12.5), (0.03, 13.4), (0.001, 13.5)], (0, 0, 0), 20)
    b.box(M["pearl"], -0.75, 0.75, -3.02, -2.6, 0.3, 2.9)
    b.box(M["blue"], -0.55, 0.55, -3.08, -2.98, 0.3, 2.6)
    for x, z in ((-1.1, 6.4), (1.1, 6.4)):
        b.box(M["pearl"], x - 0.42, x + 0.42, -2.6, -2.3, z - 0.5, z + 0.5)
        b.box(M["pane"], x - 0.3, x + 0.3, -2.64, -2.5, z - 0.38, z + 0.38)
    b.tube(M["gold"], [(0, -2.0, 9.6), (0, -3.9, 9.6)], 0.16, 14)
    b.build()
    s = collection("sails", True)
    q = Builder("sl", s, 0.0)
    q.lathe(M["gold"], [(0.001, -0.2), (0.34, -0.14), (0.4, 0.0), (0.34, 0.14), (0.001, 0.2)], (0, 0, 0), 28, "y")
    for k in range(4):
        r = Matrix.Rotation(k * math.pi / 2, 4, "Y")
        t = Builder("t")
        t.box(M["gold"], -0.09, 0.09, -0.09, 0.09, 0.2, 7.6)
        for j in range(12):
            z = 1.5 + j * 0.53
            t.box(M["pearl"], 0, 1.55, -0.035, 0.035, z, z + 0.07)
        for x in (0.5, 1.02, 1.52):
            t.box(M["pearl"], x, x + 0.06, -0.035, 0.035, 1.5, 7.4)
        t.box(M["ice"], 0.1, 1.5, 0.0, 0.03, 1.55, 7.35)
        for (mn, fl), (v, f, _) in t.data.items():
            q.poly(bpy.data.materials[mn], [tuple(r @ Vector(p)) for p in v], f, fl if fl != "smooth" else False, fl == "smooth")
    q.build()
    return c, s


def warsaw():
    c = collection("warsaw", True)
    b = Builder("wr", c, 0.05)
    for k in range(4):
        w = 15 - k * 0.6
        b.box(M["pearl"], -w, w, -w * 0.6, w * 0.6, -0.6 + k * 0.35, -0.25 + k * 0.35)
    parts = [(11.5, 6.0, 0.8, 7.0), (7.4, 5.6, 7.0, 11.5), (4.6, 4.6, 11.5, 30.0), (3.5, 3.5, 30.0, 34.0), (2.5, 2.5, 34.0, 37.5)]
    for hx, hy, z0, z1 in parts:
        b.box(M["glass"] if hx > 5 else M["aqua"], -hx, hx, -hy, hy, z0, z1)
        b.box(M["pearl"], -hx - 0.24, hx + 0.24, -hy - 0.24, hy + 0.24, z1, z1 + 0.4)
        b.box(M["gold"], -hx - 0.28, hx + 0.28, -hy - 0.28, hy + 0.28, z1 + 0.14, z1 + 0.26)
        n = int(hx * 2 / 0.92)
        for k in range(n + 1):
            x = -hx + 0.2 + k * (2 * hx - 0.4) / n
            for s in (-1, 1):
                b.box(M["pearl"], x - 0.1, x + 0.1, s * hy - 0.14, s * hy + 0.14, z0 + 0.3, z1)
        for s in (-1, 1):
            for t in (-1, 1):
                px, py = s * (hx - 0.3), t * (hy - 0.3)
                g = 0.62 if hx > 4 else 0.46
                b.box(M["pearl"], px - g, px + g, py - g, py + g, z1 + 0.4, z1 + 1.1)
                frustum(b, M["blue"], g * 0.8, 0.04, z1 + 1.1, z1 + 3.6, px, py)
                b.lathe(M["gold"], [(0.03, 0), (0.15, 0.1), (0.15, 0.2), (0.03, 0.3), (0.001, 1.1)], (px, py, z1 + 3.5), 14)
    for s in (-1, 1):
        b.lathe(M["dial"], [(1.7, 0.0), (1.7, -0.06), (0.001, -0.08)], (0, -3.5, 32.0), 64, "y") if s < 0 else None
    ring(b, M["gold"], (0, -3.6, 32.0), 1.74, 0.1, 72)
    for q in range(12):
        a = q * math.pi / 6
        b.box(M["ink"], 1.36 * math.sin(a) - 0.06, 1.36 * math.sin(a) + 0.06, -3.64, -3.58, 32 + 1.36 * math.cos(a) - 0.06, 32 + 1.36 * math.cos(a) + 0.06)
    b.box(M["ink"], -0.05, 0.05, -3.66, -3.6, 31.8, 33.2)
    b.box(M["ink"], -0.1, 0.85, -3.66, -3.6, 31.94, 32.06)
    frustum(b, M["blue"], 1.8, 0.5, 37.9, 41.0)
    b.lathe(M["gold"], [(0.5, 40.9), (0.7, 41.2), (0.4, 41.6), (0.24, 44), (0.12, 50), (0.001, 54)], (0, 0, 0), 20)
    for x in (-3.2, 0, 3.2):
        b.box(M["pane"], x - 0.9, x + 0.9, -6.1, -5.9, 1.2, 5.2)
        b.tube(M["gold"], [(x + 0.95 * math.cos(a), -6.1, 5.2 + 0.95 * math.sin(a)) for a in [math.pi * q / 14 for q in range(15)]], 0.09, 8)
    b.build()
    return c


def balloon(name, m1, m2):
    c = collection(name, True)
    b = Builder(name, c, 0)
    n = 16
    R = 2.6
    prof = []
    for k in range(25):
        t = math.pi * (0.0 + 0.86 * k / 24)
        prof.append((max(0.002, R * math.sin(t) * (1 - 0.1 * max(0, t - 1.6))), R * 1.12 * math.cos(t)))
    for g in range(n):
        v, f = [], []
        for (r, z) in prof:
            for q in range(7):
                a = 2 * math.pi * (g + q / 6) / n
                w = 1 + 0.045 * math.sin(math.pi * q / 6)
                v.append((r * w * math.cos(a), r * w * math.sin(a), z))
        for j in range(len(prof) - 1):
            for q in range(6):
                f.append((j * 7 + q, (j + 1) * 7 + q, (j + 1) * 7 + q + 1, j * 7 + q + 1))
        b.poly(m1 if g % 2 else m2, v, f, smooth=True)
    z0 = prof[-1][1]
    b.lathe(M["gold"], [(prof[-1][0], z0 + 0.06), (prof[-1][0] + 0.05, z0), (prof[-1][0], z0 - 0.08)], (0, 0, 0), 40)
    for s in (-1, 1):
        for t in (-1, 1):
            b.tube(M["gold"], [(s * 0.6, t * 0.6, z0), (s * 0.34, t * 0.34, z0 - 1.3)], 0.018, 6)
    b.box(M["oak"], -0.38, 0.38, -0.38, 0.38, z0 - 1.9, z0 - 1.3)
    b.box(M["gold"], -0.41, 0.41, -0.41, 0.41, z0 - 1.36, z0 - 1.28)
    b.build()
    return c


def build():
    reset()
    world("kloofendal_48d_partly_cloudy_puresky", 150, 1.15, 1.5, ("#8ecbff", 0.72))
    materials()
    sc = bpy.context.scene.collection
    water()
    OBJ["ben"] = place(bigben(), (7.6, 26, 0.35), -0.34, 0.56)
    OBJ["bridge"] = place(towerbridge(), (0, 92, 0), 0)
    OBJ["bus"] = place(bus(), (-5.5, 92, 3.95), 0, 1.0)
    e, cap, R = eye()
    OBJ["eye"] = place(e, (-14, 160, 17.6), 0.5)
    OBJ["caps"] = []
    for k in range(32):
        q = place(cap, (0, 0, 0))
        q.parent = OBJ["eye"]
        OBJ["caps"].append((q, k, R))
    place(berlin(), (0, 236, 0.4), 0)
    tower = place(pisa(), (10.5, 304, 0.3), 0)
    tower.rotation_euler = (0, -0.075, 0)
    ml, sl = mill()
    OBJ["sails"] = []
    for x, y, r, k in ((-11, 352, 0.42, 0), (13, 372, -0.36, 1), (-17, 392, 0.5, 2)):
        o = place(ml, (x, y, 0.4), r, 1.0)
        q = place(sl, (0, -4.0, 9.6), 0)
        q.parent = o
        OBJ["sails"].append((q, k))
    place(warsaw(), (0, 462, 0.4), 0, 0.86)
    items = [("A", 2.6, "blue", (2.0, 19, 12.4)), ("b", 2.2, "ice", (15.0, 22, 12.5)), ("C", 2.2, "blue", (-12.5, 36, 13.5)), ("E", 3.0, "ice", (8.5, 60, 13)), ("g", 3.0, "blue", (-9, 64, 8.5)), ("y", 3.2, "ice", (13, 136, 8.6)), ("ß", 3.4, "blue", (-9, 196, 14)), ("Ü", 3.2, "ice", (12, 204, 8)), ("è", 3.2, "blue", (-9, 282, 13)), ("ñ", 3.2, "blue", (8, 338, 14)), ("¿", 3.2, "ice", (-6, 330, 8)), ("ł", 3.4, "blue", (11, 414, 12)), ("ż", 3.0, "ice", (-10, 420, 15))]
    OBJ["float"] = []
    for k, (ch, z, m, p) in enumerate(items):
        OBJ["float"].append((place(letter(ch, z, M[m]), p), p, k))
    for k, (w, ww, h, p, f) in enumerate((("Hello!", 4.6, 2.3, (13.2, 18, 5.6), False), ("Hallo!", 6.4, 3.0, (10.5, 208, 14.5), False), ("Ciao!", 6.0, 3.0, (-9.5, 296, 9.0), True), ("¡Hola!", 6.2, 3.0, (4.2, 358, 12.5), False), ("Cześć!", 6.6, 3.1, (-9.6, 428, 9.5), True))):
        OBJ["float"].append((place(bubble(w, ww, h, M["ice"], f), p), p, k + 20))
    b1, b2 = balloon("bal1", M["blue"], M["pearl"]), balloon("bal2", M["ice"], M["gold"])
    for k, (c, p, z) in enumerate(((b1, (-22, 70, 25), 1.0), (b2, (26, 120, 27), 1.1), (b1, (30, 190, 22), 1.2), (b2, (-30, 232, 33), 1.3), (b1, (-20, 318, 24), 1.0), (b2, (25, 340, 27), 1.1), (b1, (24, 432, 25), 1.2), (b2, (-25, 448, 30), 1.3))):
        o = place(c, p, k, z)
        OBJ["float"].append((o, p, 60 + k))
    for c in bpy.data.collections:
        if c.name.startswith(("letter-", "bubble-", "bal")):
            for o in c.all_objects:
                o.visible_shadow = False
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 5.0
    sun.angle = math.radians(1.2)
    sun.color = srgb("#ffe9c9")[:3]
    so = bpy.data.objects.new("sun", sun)
    so.rotation_euler = (math.radians(58), 0, math.radians(62))
    sc.objects.link(so)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.objects.link(cam)
    bpy.context.scene.camera = cam
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.clip_end = 2000
    return cam


PATH = [(0.0, -8, 0.0, 4.6, 92.5), (0.03, -6, 0.0, 4.6, 92.5), (0.17, 64, 0.6, 8.4, 93.5), (0.25, 92, 0.2, 9.0, 93.0), (0.38, 146, 2.6, 10.4, 94.0), (0.5, 200, 0.4, 9.0, 92.5), (0.58, 236, 0.0, 7.2, 92.0), (0.7, 284, -0.6, 8.6, 94.0), (0.82, 334, 0.2, 8.4, 93.0), (0.94, 404, 0.4, 9.2, 94.5), (1.0, 412, 0.0, 10.0, 96.5)]


def along(u):
    n = len(PATH)
    i = max(0, min(n - 2, sum(1 for p in PATH if p[0] <= u) - 1))
    a, b = PATH[i], PATH[i + 1]
    h = b[0] - a[0]
    t = (u - a[0]) / h
    out = []
    for k in range(1, 5):
        def slope(j):
            if j in (0, n - 1):
                return 0.0
            l, r = (PATH[j][k] - PATH[j - 1][k]) / (PATH[j][0] - PATH[j - 1][0]), (PATH[j + 1][k] - PATH[j][k]) / (PATH[j + 1][0] - PATH[j][0])
            return 0.0 if l * r <= 0 else 2 * l * r / (l + r)
        m0, m1 = slope(i) * h, slope(i + 1) * h
        out.append((2 * t ** 3 - 3 * t ** 2 + 1) * a[k] + (t ** 3 - 2 * t ** 2 + t) * m0 + (3 * t ** 2 - 2 * t ** 3) * b[k] + (t ** 3 - t ** 2) * m1)
    return out


def state(cam, u, tall):
    y, x, z, pitch = along(u)
    cam.location = (x, y, z)
    sway = ease(0.03, 0.12, u) * (1 - ease(0.94, 1, u))
    cam.rotation_euler = (math.radians(pitch), math.radians(1.2 * math.sin(u * 19)) * sway, math.radians(2.2 * math.sin(u * 15 + 0.4)) * sway)
    cam.data.lens = 34 if tall else 30
    cam.data.shift_y = 0.1 if not tall else -0.05
    cam.data.shift_x = 0.0 if not tall else 0.12 * (1 - ease(0.03, 0.1, u))
    for o, p, k in OBJ["float"]:
        a = u * 9 + k * 1.7
        o.location = (p[0], p[1], p[2] + 0.45 * math.sin(a))
        amp = 0.16 if 20 <= k < 60 else 0.5
        o.rotation_euler = (0.1 * math.sin(a * 0.8), 0.08 * math.cos(a), amp * math.sin(a * 0.7 + k))
    for q, k, R in OBJ["caps"]:
        a = 2 * math.pi * k / 32 + u * 1.4
        q.location = ((R + 1.05) * math.cos(a), 0, (R + 1.05) * math.sin(a))
    OBJ["bus"].location.x = -9 + 20 * ease(0.06, 0.27, u)
    for q, k in OBJ["sails"]:
        q.rotation_euler = (0, u * 14 + k * 0.7, 0)


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    out, w, h, spp, total, frames = a[0], int(a[1]), int(a[2]), int(a[3]), int(a[4]), a[5]
    cam = build()
    sc = setup(w, h, spp, "AgX - Medium High Contrast", 0.55)
    if len(a) > 6:
        exec(a[6])
    sc.cycles.transmission_bounces = 10
    sc.cycles.max_bounces = 14
    sc.cycles.volume_bounces = 3
    sc.cycles.volume_max_steps = 256
    os.makedirs(out, exist_ok=True)
    if "-" in frames:
        lo, hi, st = [int(x) for x in frames.split("-")]
        todo = range(lo, hi + 1, st)
    else:
        todo = [int(x) for x in frames.split(",")]
    for f in todo:
        path = os.path.join(out, f"{f:04d}.png")
        if os.path.exists(path):
            continue
        state(cam, f / (total - 1), h > w)
        t = time.time()
        sc.cycles.seed = f
        render(path)
        print("FRAME", f, round(time.time() - t, 1), flush=True)


main()
