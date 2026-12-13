from common import *
import street
from street import M, FONT, SHOP

HALF = 6.6
IW = 4.3
BACK = SHOP + 13.2
TOP = 4.0


def materials():
    m, n, l, b = base("honey")
    b.inputs["Base Color"].default_value = srgb("#ffc935")
    put(b, trans=1.0, rough=0.04, ior=1.46)
    M["honey"] = m
    m, n, l, b = base("honey2")
    b.inputs["Base Color"].default_value = srgb("#ffb728")
    put(b, trans=1.0, rough=0.05, ior=1.46)
    M["honey2"] = m
    m, n, l, b = base("honey3")
    b.inputs["Base Color"].default_value = srgb("#ffdc60")
    put(b, trans=1.0, rough=0.06, ior=1.46)
    M["honey3"] = m
    M["clear"] = plain("clear", "#ffffff", trans=1.0, rough=0.0, ior=1.45)
    M["label"] = plain("label", "#fbf3df", rough=0.7)
    M["ink"] = plain("ink", "#1a2c55", rough=0.6)
    M["lemon"] = plain("lemon", "#f4c31a", rough=0.38, bump=0.6, bump_scale=260, sss=0.15, sss_scale=0.01, coat=0.3)
    M["cloth"] = plain("cloth", "#8c0c14", rough=0.95, sheen=0.5)
    M["strip"] = emitter("strip", "#ffc98a", 9)
    M["comb"] = plain("comb", "#e2951a", rough=0.28, sss=0.5, sss_scale=0.02, coat=0.6)
    M["bread"] = plain("bread", "#e8bf7e", rough=0.9, bump=0.8, bump_scale=120, sss=0.2)
    M["crust"] = plain("crust", "#a9642a", rough=0.8, bump=0.5, bump_scale=60)
    M["china"] = plain("china", "#fbfaf5", rough=0.08, coat=1.0)
    M["marble"] = marble()


def marble():
    m, n, l, b = base("marble")
    put(b, rough=0.09, coat=0.5)
    co = n.new("ShaderNodeTexCoord")
    a = n.new("ShaderNodeTexNoise")
    a.inputs["Scale"].default_value = 1.6
    a.inputs["Detail"].default_value = 12
    a.inputs["Distortion"].default_value = 1.4
    r = n.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.42, srgb("#f4f2ee")
    e[1].position, e[1].color = 0.56, srgb("#f4f2ee")
    k = e.new(0.49)
    k.color = srgb("#a9abb2")
    l.new(co.outputs["Object"], a.inputs["Vector"])
    l.new(a.outputs["Fac"], r.inputs["Fac"])
    l.new(r.outputs["Color"], b.inputs["Base Color"])
    return m


def jar(name, body, lid, r=0.05, h=0.13, cap="gold", label=True, word=None):
    c = collection(name, True)
    b = Builder(name, c, 0.001)
    b.lathe(body, [(r * 0.86, 0), (r * 0.97, 0.006), (r, 0.016), (r, h * 0.74), (r * 0.95, h * 0.83), (r * 0.76, h * 0.9), (r * 0.74, h * 0.93)], (0, 0, 0), 28)
    if cap == "cloth":
        b.lathe(lid, [(r * 0.8, h * 0.93), (r * 0.82, h * 1.04), (r * 0.5, h * 1.06), (0.001, h * 1.065)], (0, 0, 0), 24)
        v, f = [], []
        n = 48
        for i in range(n):
            a = i / n * 2 * math.pi
            w = 1 + 0.07 * math.sin(a * 12)
            v += [(r * 0.8 * math.cos(a), r * 0.8 * math.sin(a), h * 0.97), (r * 1.22 * w * math.cos(a), r * 1.22 * w * math.sin(a), h * (0.84 + 0.02 * math.sin(a * 12)))]
        for i in range(n):
            j = (i + 1) % n
            f.append((2 * i, 2 * j, 2 * j + 1, 2 * i + 1))
        b.poly(lid, v, f, smooth=True)
    else:
        b.lathe(lid, [(r * 0.83, h * 0.91), (r * 0.85, h * 0.92), (r * 0.85, h * 1.03), (r * 0.81, h * 1.05), (0.001, h * 1.05)], (0, 0, 0), 32)
    if label:
        v, f = [], []
        n = 12
        for i in range(n + 1):
            a = -math.pi / 2 + (i / n - 0.5) * 1.9
            v += [((r + 0.0008) * math.cos(a), (r + 0.0008) * math.sin(a), h * 0.2), ((r + 0.0008) * math.cos(a), (r + 0.0008) * math.sin(a), h * 0.64)]
        for i in range(n):
            f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        b.poly(M["label"], v, f, smooth=True)
        if not word:
            for z, w in ((0.5, 0.55), (0.42, 0.75), (0.3, 0.4)):
                q = r * w * 0.55
                y = -(r + 0.0016)
                b.box(M["ink"], -q, q, y, y + 0.0006 + r * 0.02, h * z, h * (z + (0.05 if z == 0.42 else 0.018)), True)
    b.build()
    if word:
        for s, z, t in ((0.15, 0.45, word), (0.07, 0.33, "LINDEN AND CLOVER")):
            o = text(t, FONT + "Baskerville.ttc", r * s * 1.45, 0.0002, M["ink"], (0, -r - 0.0016, h * z), (math.pi / 2, 0, 0), c, 1.05)
            md = o.modifiers.new("w", "SIMPLE_DEFORM") if False else None
    return c


def jars():
    return [
        jar("j1", M["honey"], M["lid"]),
        jar("j2", M["honey2"], M["lid"], 0.046, 0.15),
        jar("j3", M["honey3"], M["cloth"], 0.054, 0.12, "cloth"),
        jar("j4", M["honey2"], M["cloth"], 0.05, 0.135, "cloth"),
        jar("j5", M["honey"], M["white"], 0.06, 0.16),
    ]


def shelf(b, J, x, y0, y1, side, rng, z0=0.95, z1=3.35, depth=0.36, step=0.4):
    o = M["walnut"]
    s = -side
    xb = x
    xf = x + s * depth
    b.quad(M["glow"], (xb + s * 0.012, y0, 0.9), (xb + s * 0.012, y1, 0.9), (xb + s * 0.012, y1, z1 + 0.1), (xb + s * 0.012, y0, z1 + 0.1))
    b.box(o, xb, xb + s * (depth + 0.14), y0, y1, 0.0, 0.08)
    b.box(M["navy"], xb, xb + s * (depth + 0.1), y0, y1, 0.08, 0.86)
    b.box(M["marble"], xb, xb + s * (depth + 0.16), y0, y1, 0.86, 0.9)
    n = max(1, round((y1 - y0) / 0.62))
    for i in range(n):
        a, e = y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n
        b.box(M["navy"], xb + s * (depth + 0.1), xb + s * (depth + 0.12), a + 0.03, e - 0.03, 0.12, 0.82)
        b.lathe(M["gold"], [(0.008, 0), (0.008, 0.012), (0.016, 0.018), (0.014, 0.03), (0.001, 0.034)] if s > 0 else [(0.008, 0), (0.008, -0.012), (0.016, -0.018), (0.014, -0.03), (0.001, -0.034)], (xb + s * (depth + 0.12), a + 0.09, 0.62), 14, "x")
    k = max(1, round((y1 - y0) / 1.25))
    for i in range(k + 1):
        y = y0 + (y1 - y0) * i / k
        b.box(o, xb, xf + s * 0.02, y - 0.025, y + 0.025, 0.9, z1 + 0.1)
    z = z0 + 0.34
    levels = [0.9]
    while z < z1 + 0.05:
        b.box(o, xb, xf, y0, y1, z - 0.028, z)
        b.box(M["brass"], xf, xf + s * 0.006, y0, y1, z - 0.026, z - 0.004)
        b.box(M["strip"], xb + s * 0.03, xb + s * 0.05, y0 + 0.03, y1 - 0.03, z - 0.036, z - 0.029)
        levels.append(z)
        z += step
    b.box(o, xb, xf + s * 0.06, y0, y1, z1 + 0.1, z1 + 0.22)
    b.profile(o, [(0, 0), (s * (depth + 0.06), 0), (s * (depth + 0.1), 0.05), (s * (depth + 0.16), 0.12), (0, 0.12)], y0, y1, (xb, z1 + 0.22))
    for li, z in enumerate(levels[:-1]):
        for i in range(k):
            a, e = y0 + (y1 - y0) * i / k + 0.07, y0 + (y1 - y0) * (i + 1) / k - 0.07
            j = J[rng.randrange(len(J))]
            for row in (0, 1):
                y = a + (0.06 if row else 0)
                while y < e:
                    if rng.random() > 0.05:
                        sc = 1.55
                        place(j, (xb + s * (0.23 if row == 0 else 0.11), y + 0.03, z), (math.pi / 2 if s > 0 else -math.pi / 2) + rng.uniform(-0.2, 0.2), sc, INNER)
                    y += 0.172


INNER = None


def hexwall(b, J, rng):
    cx, cz, R = 0.0, 2.42, 0.46
    y = BACK - 0.02
    dx, dz = R * math.sqrt(3), R * 1.5
    items = []
    for j in range(-1, 2):
        for i in range(-3, 4):
            x = cx + i * dx + (dx / 2 if j % 2 else 0)
            if abs(x) > 2.9:
                continue
            items.append((x, cz + j * dz, i, j))
    for x, z, i, j in items:
        outer, inner = [], []
        for k in range(6):
            a = math.pi / 6 + k * math.pi / 3
            outer.append((x + R * 0.985 * math.cos(a), z + R * 0.985 * math.sin(a)))
            inner.append((x + R * 0.9 * math.cos(a), z + R * 0.9 * math.sin(a)))
        v = []
        for p in outer:
            v += [(p[0], y - 0.34, p[1]), (p[0], y, p[1])]
        for p in inner:
            v += [(p[0], y - 0.34, p[1]), (p[0], y - 0.03, p[1])]
        f = []
        for k in range(6):
            q = (k + 1) % 6
            f += [(2 * k, 2 * q, 2 * q + 1, 2 * k + 1), (12 + 2 * k, 12 + 2 * k + 1, 12 + 2 * q + 1, 12 + 2 * q), (2 * k, 12 + 2 * k, 12 + 2 * q, 2 * q)]
        b.poly(M["brass"] if False else M["oak"], v, f, True)
        b.poly(M["comblight"], [(p[0], y - 0.028, p[1]) for p in inner], [(0, 1, 2, 3, 4, 5)], True)
    return items, y, R


def tabletop(c, loc, rot=0.0, scale=1.0):
    return place(c, loc, rot, scale, INNER)


def toast():
    c = collection("toast", True)
    b = Builder("sw", c, 0.004)
    b.lathe(M["china"], [(0.06, 0), (0.07, 0.004), (0.115, 0.014), (0.12, 0.018), (0.112, 0.018), (0.07, 0.009), (0.001, 0.008)], (0, 0, 0), 48)
    for k, (dx, r, z) in enumerate(((-0.02, 0.3, 0.012), (0.028, -0.5, 0.012), (0.0, 1.9, 0.066))):
        rot = Matrix.Translation((dx, 0.01 * k, z)) @ Matrix.Rotation(r, 4, "Z")
        for mat, h0, h1, g in ((M["bread"], 0, 0.02, 0), (M["honey3"], 0.02, 0.027, -0.003), (M["bread"], 0.027, 0.047, 0)):
            s = 0.062 + g
            tri = [(-s, -s * 0.6), (s, -s * 0.6), (0, s * 0.95)]
            v = [tuple(rot @ Vector((p[0], p[1], h))) for h in (h0, h1) for p in tri]
            b.poly(mat, v, [(2, 1, 0), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)])
    b.build()
    return c


def honeypot():
    c = collection("honeypot", True)
    b = Builder("hp", c, 0.001)
    prof = [(0.06, 0), (0.085, 0.004)]
    for k in range(9):
        t = k / 8
        r = 0.085 + 0.05 * math.sin(math.pi * (0.12 + 0.8 * t))
        z = 0.012 + t * 0.17
        prof += [(r - 0.004, z), (r, z + 0.008), (r - 0.004, z + 0.017)]
    prof += [(0.08, 0.202), (0.001, 0.204)]
    b.lathe(M["comb"], prof, (0, 0, 0), 48)
    b.lathe(M["comb"], [(0.088, 0.202), (0.09, 0.21), (0.06, 0.235), (0.02, 0.245), (0.001, 0.246)], (0, 0, 0), 48)
    b.lathe(M["gold"], [(0.001, 0.244), (0.012, 0.25), (0.018, 0.262), (0.012, 0.274), (0.001, 0.278)], (0, 0, 0), 24)
    b.build()
    return c


def crate_lemons(rng):
    c = collection("lemons", True)
    b = Builder("or", c, 0.004)
    w, d, h = 0.36, 0.26, 0.22
    for z in (0.02, 0.09, 0.16):
        for s in (-1, 1):
            b.box(M["oak"], -w, w, s * d - 0.008, s * d + 0.008, z, z + 0.055)
            b.box(M["oak"], s * w - 0.008, s * w + 0.008, -d, d, z, z + 0.055)
    for sx in (-1, 1):
        for sy in (-1, 1):
            b.box(M["oak"], sx * (w - 0.03), sx * (w - 0.005), sy * (d - 0.03), sy * (d - 0.01), 0, h)
    b.box(M["oak"], -w, w, -d, d, 0.0, 0.015)
    r = 0.045
    for lay, z in enumerate((0.1, 0.17, 0.235)):
        for i in range(8 - lay):
            for j in range(6 - lay):
                x = (i - (7 - lay) / 2) * 0.088 + rng.uniform(-0.008, 0.008)
                y = (j - (5 - lay) / 2) * 0.086 + rng.uniform(-0.008, 0.008)
                ball(b, M["lemon"], (x, y, z + rng.uniform(-0.008, 0.008)), r * rng.uniform(0.92, 1.08))
        for q in range(3):
            x, y = rng.uniform(-0.25, 0.25), rng.uniform(-0.16, 0.16)
            b.poly(M["leaf"], [(x, y, z + 0.05), (x + 0.04, y + 0.02, z + 0.06), (x + 0.085, y, z + 0.045), (x + 0.04, y - 0.025, z + 0.055)], [(0, 1, 2, 3)], smooth=True)
    b.build()
    return c


def ball(b, mat, c, r, n=16):
    pts = [(max(0.0005, r * math.sin(math.pi * k / 10)), -r * math.cos(math.pi * k / 10)) for k in range(11)]
    b.lathe(mat, pts, c, n)


def front(rng, J):
    c = collection("front", True)
    b = Builder("front", c, 0.005)
    nv, gd = M["navy"], M["gold"]
    H = HALF
    door = 1.05
    b.wall(M["brick"], 0, -H, H, 4.25, 10.6, [(y - 0.6, y + 0.6, z, z + h) for y in (-4.7, -1.6, 1.6, 4.7) for z, h in ((4.95, 1.95), (7.75, 1.7))], 0.2, M["white"])
    for y in (-4.7, -1.6, 1.6, 4.7):
        street.sash(b, y, 4.95, 1.2, 1.95, rng, 2, cols=3, box=True, lit=rng.random() < 0.6)
        street.sash(b, y, 7.75, 1.2, 1.7, rng, 1, cols=3, box=abs(y) < 2, lit=rng.random() < 0.5)
    for s in (-1, 1):
        for k in range(16):
            w = 0.46 if k % 2 else 0.3
            b.box(M["white"], 0, 0.05, s * H, s * (H - w), 4.3 + k * 0.4, 4.68 + k * 0.4)
    b.profile(M["white"], [(0, 0), (0.1, 0), (0.12, 0.1), (0.26, 0.18), (0.42, 0.24), (0.48, 0.36), (0.5, 0.46), (0, 0.5)], -H, H, (0, 10.4))
    b.box(M["white"], -0.3, 0.05, -H, H, 10.85, 11.5)
    for k in range(50):
        b.box(M["white"], 0.04, 0.3, -H + 0.06 + k * 0.265, -H + 0.18 + k * 0.265, 10.32, 10.5)
    b.poly(M["slate"], [(-0.3, -H, 11.4), (-0.3, H, 11.4), (-2.4, H, 14.2), (-2.4, -H, 14.2)], [(0, 1, 2, 3)], True)
    for y in (-3.6, 0, 3.6):
        b.box(M["white"], -2, -0.5, y - 0.65, y + 0.65, 11.6, 13.5)
        b.profile(M["white"], [(0, 0), (1.7, 0), (1.7, 0.1), (0, 0.1)], y - 0.75, y + 0.75, (-2, 13.5))
        street.sash(b, y, 11.95, 0.9, 1.35, rng, 0, -0.48)
    for p in (-H + 0.2, -4.0, -door - 0.22, door + 0.22, 4.0, H - 0.2):
        b.box(nv, -0.1, 0.16, p - 0.2, p + 0.2, 0.1, 3.3)
        b.box(nv, -0.1, 0.2, p - 0.23, p + 0.23, 0.1, 0.5)
        b.box(nv, 0.16, 0.18, p - 0.13, p + 0.13, 0.62, 2.9)
        b.box(gd, 0.16, 0.186, p - 0.1, p + 0.1, 3.02, 3.06)
        b.profile(nv, [(0, 0), (0.2, 0), (0.22, 0.05), (0.3, 0.12), (0.32, 0.26), (0, 0.26)], p - 0.24, p + 0.24, (0, 3.14))
    b.box(nv, -0.1, 0.18, -H, H, 3.4, 4.1)
    b.profile(nv, [(0, 0), (0.2, 0), (0.24, 0.05), (0.42, 0.1), (0.46, 0.2), (0, 0.24)], -H - 0.05, H + 0.05, (0, 4.08))
    b.box(gd, 0.18, 0.186, -H + 0.2, H - 0.2, 3.47, 3.485)
    b.box(gd, 0.18, 0.186, -H + 0.2, H - 0.2, 4.0, 4.015)
    for s in (-1, 1):
        for a, e in ((door + 0.42, 3.8), (4.2, H - 0.4)):
            y0, y1 = (a, e) if s > 0 else (-e, -a)
            b.box(nv, -0.1, 0.1, y0, y1, 0.1, 0.66)
            b.box(nv, 0.1, 0.125, y0 + 0.12, y1 - 0.12, 0.2, 0.56)
            b.box(nv, -0.14, 0.2, y0, y1, 0.66, 0.73)
            b.box(nv, -0.1, 0.08, y0, y1, 3.1, 3.42)
            b.box(nv, -0.02, 0.05, y0, y1, 2.55, 2.61)
            n = 3 if y1 - y0 > 2 else 2
            for k in range(n + 1):
                y = y0 + (y1 - y0) * k / n
                b.box(nv, -0.02, 0.05, y - 0.022, y + 0.022, 0.73, 3.12)
            for k in range(n):
                q0, q1 = y0 + (y1 - y0) * k / n, y0 + (y1 - y0) * (k + 1) / n
                b.tube(nv, [(0.015, q0 + (q1 - q0) * (0.5 - 0.5 * math.cos(t / 12 * math.pi)), 2.6 + 0.44 * math.sin(t / 12 * math.pi)) for t in range(13)], 0.016, 8)
            b.quad(M["glass"], (0.015, y0, 0.73), (0.015, y1, 0.73), (0.015, y1, 3.1), (0.015, y0, 3.1))
    b.box(nv, -0.1, 0.08, -door, door, 2.75, 2.84)
    b.box(nv, -0.1, 0.08, -door, door, 3.2, 3.42)
    b.quad(M["glass"], (0, -door, 2.84), (0, door, 2.84), (0, door, 3.2), (0, -door, 3.2))
    for s in (-1, 1):
        x0, x1 = -1.0, -0.06
        y = s * (door - 0.03)
        b.box(M["red"], x0, x1, y - 0.028, y + 0.028, 0.12, 0.85)
        b.box(M["red"], x0, x0 + 0.12, y - 0.028, y + 0.028, 0.85, 2.72)
        b.box(M["red"], x1 - 0.12, x1, y - 0.028, y + 0.028, 0.85, 2.72)
        b.box(M["red"], x0, x1, y - 0.028, y + 0.028, 2.6, 2.72)
        b.box(M["red"], x0, x1, y - 0.024, y + 0.024, 1.7, 1.74)
        b.quad(M["glass"], (x0, y, 0.85), (x1, y, 0.85), (x1, y, 2.6), (x0, y, 2.6))
        b.tube(gd, [(x0 + 0.06, y - s * 0.028, 1.05), (x0 + 0.06, y - s * 0.09, 1.08), (x0 + 0.06, y - s * 0.09, 1.5), (x0 + 0.06, y - s * 0.028, 1.53)], 0.012, 10)
    for y in (-5.3, -2.7, 0, 2.7, 5.3):
        b.tube(M["brass"], [(0.1, y, 4.36), (0.3, y, 4.62), (0.62, y, 4.6), (0.72, y, 4.4)], 0.014, 10)
        b.lathe(M["brass"], [(0.03, 0.1), (0.05, 0.07), (0.15, 0.0), (0.15, -0.012), (0.04, 0.06)], (0.74, y, 4.31), 24)
        b.lathe(M["warm"], [(0.001, -0.02), (0.035, 0.0), (0.04, 0.03), (0.001, 0.05)], (0.74, y, 4.31), 14)
    b.box(M["iron"], 0.1, 1.15, 5.55, 5.58, 4.75, 4.78) if False else None
    b.build()
    for st, sz, y, z in (("THE  HONEY  HOUSE", 0.5, 0, 3.73),):
        text(st, FONT + "Didot.ttc", sz, 0.018, gd, (0.2, y, z), (math.pi / 2, 0, math.pi / 2), c, 1.12, 0.004)
    for s in (-1, 1):
        text("EST. 1999", FONT + "Didot.ttc", 0.17, 0.008, gd, (0.19, s * 5.1, 3.73), (math.pi / 2, 0, math.pi / 2), c, 1.2, 0.002)
    return c


def display(rng, J):
    b = Builder("display", INNER, 0.004)
    for s in (-1, 1):
        for a, e in ((1.5, 3.8), (4.2, 6.2)):
            x0, x1 = (a, e) if s > 0 else (-e, -a)
            for k, (z, d) in () if a > 4 else enumerate(((0.78, 0.2), (1.05, 0.46), (1.32, 0.72))):
                b.box(M["walnut"], x0, x1, SHOP + d - 0.1, SHOP + 1.0, z - 0.04 if k else 0.1, z)
                x = x0 + 0.1
                j = J[(k * 2 + (s > 0)) % len(J)]
                while x < x1 - 0.06:
                    place(j, (x, SHOP + d + 0.02, z), rng.uniform(-0.15, 0.15), 1.6, INNER)
                    x += 0.185
            b.box(M["strip"], x0, x1, SHOP + 0.14, SHOP + 0.17, 3.02, 3.035)
        b.box(M["navy"], s * 4.28, s * 6.4, SHOP + 1.0, SHOP + 1.06, 0.1, 3.4)
        x0, x1 = (4.2, 6.2) if s > 0 else (-6.2, -4.2)
        b.box(M["walnut"], x0, x1, SHOP + 0.1, SHOP + 1.0, 0.1, 0.78)
        b.box(M["strip"], x0, x1, SHOP + 0.14, SHOP + 0.17, 3.02, 3.035)
        b.quad(M["glow"], (x0, SHOP + 0.98, 0.78), (x1, SHOP + 0.98, 0.78), (x1, SHOP + 0.98, 3.1), (x0, SHOP + 0.98, 3.1))
        for k in range(4):
            place(J[(k + 2) % 5], (x0 + 0.35 + k * 0.42, SHOP + 0.4 + 0.12 * (k % 2), 0.78), 0, 2.6, INNER)
        for q, z in enumerate((1.62, 2.12, 2.6)):
            b.box(M["walnut"], x0, x1, SHOP + 0.55, SHOP + 0.98, z - 0.03, z)
            for k in range(9):
                place(J[(q + (s > 0)) % 5], (x0 + 0.17 + k * 0.21, SHOP + 0.68, z), 0, 1.6, INNER)
    b.build()


def interior(rng, J):
    b = Builder("inner", INNER, 0.004)
    y0 = SHOP + 0.1
    b.quad(M["parquet"], (-IW, y0, 0.11), (IW, y0, 0.11), (IW, BACK, 0.11), (-IW, BACK, 0.11))
    b.box(M["brass"], -1.1, 1.1, SHOP - 0.1, SHOP + 0.12, 0.1, 0.118)
    for s in (-1, 1):
        b.quad(M["plaster"], (s * IW, y0, 0), (s * IW, BACK, 0), (s * IW, BACK, TOP), (s * IW, y0, TOP))
    b.quad(M["navy"], (-IW, BACK, 0), (IW, BACK, 0), (IW, BACK, TOP), (-IW, BACK, TOP))
    b.quad(M["plaster"], (-IW, y0, TOP), (IW, y0, TOP), (IW, BACK, TOP), (-IW, BACK, TOP))
    for k in range(1, 6):
        y = y0 + (BACK - y0) * k / 6
        b.box(M["walnut"], -IW, IW, y - 0.07, y + 0.07, TOP - 0.2, TOP)
    for s in (-1, 1):
        shelf(b, J, s * IW, SHOP + 1.2, BACK - 1.3, s, rng)
    hexes = hexwall(b, J, rng)
    cy = SHOP + 10.0
    b.box(M["navy"], -2.3, 2.3, cy - 0.36, cy + 0.36, 0.11, 1.0)
    b.box(M["walnut"], -2.34, 2.34, cy - 0.4, cy + 0.4, 0.11, 0.22)
    b.box(M["marble"], -2.42, 2.42, cy - 0.46, cy + 0.46, 1.0, 1.045)
    for k in range(6):
        x = -2.3 + 4.6 * (k + 0.5) / 6
        b.box(M["navy"], x - 0.32, x + 0.32, cy - 0.385, cy - 0.36, 0.32, 0.92)
        b.box(M["gold"], x - 0.25, x + 0.25, cy - 0.389, cy - 0.384, 0.39, 0.398)
        b.box(M["gold"], x - 0.25, x + 0.25, cy - 0.389, cy - 0.384, 0.842, 0.85)
        b.box(M["gold"], x - 0.25, x - 0.242, cy - 0.389, cy - 0.384, 0.39, 0.85)
        b.box(M["gold"], x + 0.242, x + 0.25, cy - 0.389, cy - 0.384, 0.39, 0.85)
    t = 1.045
    b.lathe(M["brass"], [(0.12, 0), (0.12, 0.02), (0.03, 0.03), (0.022, 0.05), (0.022, 0.2), (0.11, 0.215), (0.11, 0.225)], (-1.55, cy, t), 36)
    b.lathe(M["honey"], [(0.12, 0.23), (0.15, 0.25), (0.155, 0.3), (0.155, 0.56), (0.15, 0.6), (0.12, 0.63)], (-1.55, cy, t), 48)
    b.lathe(M["brass"], [(0.125, 0.62), (0.13, 0.65), (0.1, 0.68), (0.02, 0.7), (0.02, 0.73), (0.03, 0.745), (0.001, 0.76)], (-1.55, cy, t), 36)
    b.tube(M["brass"], [(-1.55, cy - 0.14, t + 0.3), (-1.55, cy - 0.21, t + 0.3), (-1.55, cy - 0.215, t + 0.27)], 0.014, 12)
    b.build()
    tabletop(asset("tea_set_01"), (1.35, cy + 0.0, t), 0.3, 1.0)
    tabletop(toast(), (0.62, cy - 0.16, t), 0.5, 1.1)
    tabletop(asset("mantel_clock_01", ["mantel_clock_01"]), (-0.85, cy + 0.2, t), 0.1, 1.1)
    for k, (x, y) in enumerate(((-0.62, 0.12), (-0.5, -0.1), (-0.3, 0.16), (0.95, 0.22))):
        tabletop(J[k], (x, cy + y, t), 0.2 * k, 1.5)
    hero(cy, t)
    items, y, R = hexes
    things = {}
    pot2 = honeypot()
    lamp, books, pot, case, plant = asset("vintage_oil_lamp"), asset("book_encyclopedia_set_01", ["book0", "book1"]), asset("brass_pot_01"), asset("decorative_book_set_01"), asset("potted_plant_04")
    specials = {(-1, 0): "honeypot", (1, 0): "jars", (0, 1): "pot", (0, 0): "big", (-2, 0): "lamp", (2, 0): "plant", (-1, 1): "jars", (1, 1): "jars", (0, -1): "jars"}
    for x, z, i, j in items:
        zb = z - R * 0.9
        kind = specials.get((i, j), "jars")
        yy = y - 0.18
        zf = z - R * 0.62
        b2 = Builder(f"hx{i}{j}", INNER, 0.003)
        w = R * 0.62 * math.tan(math.radians(60)) * 0.62
        b2.box(M["walnut"], x - 0.385, x + 0.385, y - 0.32, y - 0.03, zf - 0.02, zf)
        b2.build()
        if kind == "honeypot":
            place(pot2, (x, yy, zf), 0.5, 1.75, INNER)
        elif kind == "books":
            place(case, (x, yy, zf), 0.15, 1.3, INNER)
        elif kind == "pot":
            place(pot, (x, yy, zf), 0.4, 0.9, INNER)
        elif kind == "lamp":
            place(lamp, (x, yy, zf), 0.2, 1.1, INNER)
        elif kind == "plant":
            place(plant, (x, yy, zf), 0.2, 1.7, INNER)
        elif kind == "big":
            place(J[4], (x, yy, zf), 0, 3.4, INNER)
        else:
            q = J[(i * 2 + j + 5) % 5]
            for k in range(-1, 2):
                place(q, (x + k * 0.21, yy, zf), 0.1 * k, 1.75, INNER)
    ch = asset("lantern_chandelier_01")
    for yy in (SHOP + 3.6, SHOP + 7.4):
        place(ch, (0, yy, TOP - 0.05), 0.3, 0.8, INNER)


def hero(cy, t):
    h = jar("herojar", M["honey2"], M["lid"], 0.062, 0.165, "gold", True, "WILD HONEY")
    place(h, (0.2, cy - 0.16, t), -0.25, 1.5, INNER)
    b = Builder("bowl", INNER, 0.002)
    c = (-0.16, cy - 0.2, t)
    b.lathe(M["clear"], [(0.05, 0), (0.085, 0.012), (0.105, 0.05), (0.108, 0.085), (0.103, 0.085), (0.1, 0.05), (0.08, 0.017), (0.001, 0.012)], c, 48)
    b.lathe(M["honey3"], [(0.001, 0.013), (0.078, 0.018), (0.098, 0.05), (0.099, 0.058), (0.001, 0.06)], c, 48)
    d0, d1 = Vector((-0.16, cy - 0.2, t + 0.05)), Vector((-0.05, cy - 0.12, t + 0.27))
    b.tube(M["oak"], [tuple(d0.lerp(d1, k / 4)) for k in range(5)], 0.007, 12)
    b.build()
    c2 = collection("comb", True)
    q = Builder("comb", c2, 0.0015)
    r = 0.0115
    for i in range(-7, 8):
        for j in range(-5, 6):
            x = i * r * math.sqrt(3) + (r * math.sqrt(3) / 2 if j % 2 else 0)
            y = j * r * 1.5
            o, n = [], []
            for k in range(6):
                a = math.pi / 6 + k * math.pi / 3
                o.append((x + r * math.cos(a), y + r * math.sin(a)))
                n.append((x + r * 0.84 * math.cos(a), y + r * 0.84 * math.sin(a)))
            v = [(p[0], p[1], 0.03) for p in o] + [(p[0], p[1], 0.03) for p in n] + [(p[0], p[1], 0.008) for p in n] + [(p[0], p[1], 0.0) for p in o]
            f = []
            for k in range(6):
                m = (k + 1) % 6
                f += [(k, m, 6 + m, 6 + k), (6 + k, 6 + m, 12 + m, 12 + k), (18 + k, 18 + m, m, k)]
            q.poly(M["comb"], v, f, True)
            if (i * 7 + j * 3) % 5:
                q.poly(M["honey3"], [(p[0], p[1], 0.024) for p in n] + [(p[0], p[1], 0.01) for p in n], [(0, 1, 2, 3, 4, 5), (11, 10, 9, 8, 7, 6)] + [(6 + k, 6 + (k + 1) % 6, (k + 1) % 6, k) for k in range(6)], True)
    q.box(M["walnut"], -0.2, 0.2, -0.13, 0.13, -0.02, -0.001)
    q.build()
    place(c2, (-0.3, cy + 0.14, t + 0.02), 0.25, 1.0, INNER, (0.0, 0))


def lights():
    def area(loc, rot, size, power, color, spread=math.pi):
        d = bpy.data.lights.new("a", "AREA")
        d.shape = "RECTANGLE"
        d.size, d.size_y = size
        d.energy = power
        d.color = srgb(color)[:3]
        d.spread = spread
        o = bpy.data.objects.new("a", d)
        o.location, o.rotation_euler = loc, rot
        o.visible_camera = False
        o.visible_glossy = False
        INNER.objects.link(o)
    area((0, SHOP + 3.2, TOP - 0.25), (0, 0, 0), (5, 4), 210, "#ffd9a6")
    area((0, SHOP + 7.6, TOP - 0.25), (0, 0, 0), (5, 4), 230, "#ffd9a6")
    area((0, SHOP + 9.2, 3.3), (math.radians(35), 0, 0), (3.5, 0.6), 120, "#ffe2b8")
    area((0, SHOP + 11.6, 3.7), (math.radians(-30), 0, 0), (5, 0.4), 60, "#ffd39a")


def shop():
    global INNER
    M["comblight"] = emitter("comblight", "#ffa52a", 1.2)
    M["glow"] = emitter("glow", "#ffb866", 0.42)
    M["lid"] = plain("lid", "#e0a94a", metal=1, rough=0.36, bump=0.15, bump_scale=300)
    M["felt"] = plain("felt", "#a80f16", rough=0.95, sheen=0.08, sheen_rough=0.5, bump=0.35, bump_scale=220, vary=0.12, vary_scale=9)
    rng = random.Random(3)
    INNER = collection("inner")
    J = jars()
    street.PLANTS.clear()
    c = front(rng, J)
    for (bb, x, y0, y1, z, s) in list(street.PLANTS):
        street.plants(None, x, y0, y1, z, s, c)
    place(c, (0, SHOP, 0), -math.pi / 2)
    display(rng, J)
    interior(rng, J)
    lights()
    area2 = bpy.data.lights.new("up", "AREA")
    area2.size = 6
    area2.energy = 110
    area2.color = srgb("#ffe0b5")[:3]
    uo = bpy.data.objects.new("up", area2)
    uo.location, uo.rotation_euler = (0, SHOP + 6, 2.4), (math.pi, 0, 0)
    uo.visible_camera = uo.visible_glossy = False
    INNER.objects.link(uo)
    cr = crate_lemons(rng)
    b = Builder("crates", None, 0.004)
    for s in (-1, 1):
        x = s * 2.55
        for k in range(3):
            b.box(M["walnut"], x - 1.2, x + 1.2, SHOP - 0.95 + k * 0.28, SHOP - 0.3, 0.1 if k == 0 else 0.1, 0.38 + k * 0.24)
            for q in range(3 if k < 2 else 2):
                place(cr, (x - 0.78 + q * 0.78 + (0.39 if k == 2 else 0), SHOP - 0.79 + k * 0.28, 0.38 + k * 0.24), 0, 0.92, None, (0.22, 0)) if k != 1 or q != 1 else [place(J[4], (x - 0.2 + w * 0.2, SHOP - 0.5, 0.62), 0, 1.9) for w in range(3)]
        place(asset("potted_plant_01"), (s * 1.42, SHOP - 0.62, 0.1), s, 1.15)
        place(asset("wicker_basket_01"), (s * 4.25, SHOP - 0.6, 0.1), 0.2 * s, 1.5)
    b.build()
