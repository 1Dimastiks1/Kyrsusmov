from common import *

FONT = "/System/Library/Fonts/Supplemental/"
M = {}
SHOP = 37.0
W = 5.2


def materials():
    M["white"] = plain("white", "#f4f0e6", bump=0.12, bump_scale=40, vary=0.06, rough=0.42)
    M["stone"] = pbr("stone", "marble_01", value=1.15, sat=0.55, normal=0.35)
    M["cobble"] = pbr("cobble", "cobblestone_floor_08", value=0.95, sat=0.9, normal=1.0, disp=0.05, rough=0.78)
    M["kerb"] = plain("kerb", "#a9a59c", bump=0.5, bump_scale=70, vary=0.2, rough=0.75)
    M["brick"] = pbr("brick", "brick_wall_006", value=0.92, sat=0.82, normal=0.8)
    M["slate"] = pbr("slate", "roof_slates_02", tint="#8a93a3", value=0.8, sat=0.4)
    M["iron"] = plain("iron", "#101216", rough=0.32, coat=0.5)
    M["gold"] = plain("gold", "#f0bd5a", metal=1, rough=0.2)
    M["brass"] = plain("brass", "#c99a4b", metal=1, rough=0.28)
    M["glass"] = pane("glass")
    M["dark"] = plain("dark", "#191a20", rough=0.9)
    M["curtain"] = plain("curtain", "#f2e9d8", rough=0.9, sss=0.2, sss_scale=0.02)
    M["warm"] = emitter("warm", "#ffc67a", 5)
    M["oak"] = pbr("oak", "oak_veneer_01", value=0.82, sat=1.05, normal=0.3, rough=0.75)
    M["walnut"] = pbr("walnut", "oak_veneer_01", tint="#8a5532", value=0.75, normal=0.3, rough=0.6, coat=0.25)
    M["parquet"] = pbr("parquet", "herringbone_parquet", value=1.05, normal=0.4, rough=0.55, coat=0.35, coat_rough=0.12)
    M["navy"] = plain("navy", "#1c3f7e", rough=0.26, coat=0.6, coat_rough=0.08, bump=0.05)
    M["red"] = plain("red", "#b3141f", rough=0.25, coat=0.7, coat_rough=0.06)
    M["leaf"] = plain("leaf", "#3d6b2c", rough=0.6, sss=0.1)
    M["plaster"] = pbr("plaster", "plastered_wall_02", tint="#fff2da", value=1.3, sat=0.4, normal=0.3)
    for k, c in {"pink": "#e9a9a4", "blue": "#8fb7d6", "butter": "#f1d48b", "mint": "#a6cdb4", "cream": "#f2e6cf", "coral": "#dd8468", "lilac": "#b9aed4"}.items():
        M[k] = plain("wall-" + k, c, bump=0.22, bump_scale=26, vary=0.09, rough=0.62)
    for k, c in {"dred": "#a8161f", "dblue": "#173c78", "dgreen": "#12443a", "dblack": "#15161a", "dyellow": "#e0a21c"}.items():
        M[k] = plain("door-" + k, c, rough=0.16, coat=0.9, coat_rough=0.04)


def curtain(b, x, y0, y1, z0, z1, side):
    n = 26
    v, f = [], []
    span = (y1 - y0) * 0.36
    s = y0 if side < 0 else y1 - span
    for i in range(n + 1):
        t = i / n
        d = 0.035 * math.sin(t * math.pi * 9) + 0.012 * math.sin(t * 31)
        v += [(x + d, s + span * t, z0), (x + d * 0.6, s + span * t, z1)]
    for i in range(n):
        f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    b.poly(M["curtain"], v, f, smooth=True)


def sash(b, yc, z0, w, h, rng, hood=0, x=0.0, cols=2, box=False, lit=False, rows=2):
    y0, y1, z1 = yc - w / 2, yc + w / 2, z0 + h
    f = x - 0.12
    wm = M["white"]
    b.box(wm, f, f + 0.08, y0, y0 + 0.06, z0, z1)
    b.box(wm, f, f + 0.08, y1 - 0.06, y1, z0, z1)
    b.box(wm, f, f + 0.08, y0, y1, z1 - 0.07, z1)
    b.box(wm, f, f + 0.08, y0, y1, z0, z0 + 0.08)
    zm = (z0 + z1) / 2
    b.box(wm, f - 0.005, f + 0.065, y0, y1, zm - 0.03, zm + 0.03)
    for i in range(1, cols):
        y = y0 + w * i / cols
        b.box(wm, f + 0.005, f + 0.045, y - 0.012, y + 0.012, z0, z1)
    for k in (0.25, 0.75) if rows == 2 else ():
        z = z0 + h * k
        b.box(wm, f + 0.005, f + 0.045, y0, y1, z - 0.012, z + 0.012)
    b.quad(M["glass"], (f + 0.02, y0, z0), (f + 0.02, y1, z0), (f + 0.02, y1, z1), (f + 0.02, y0, z1))
    r = f - 1.3
    b.quad(M["warm"] if lit else M["dark"], (r, y0 - 0.6, z0 - 0.4), (r, y1 + 0.6, z0 - 0.4), (r, y1 + 0.6, z1 + 0.4), (r, y0 - 0.6, z1 + 0.4))
    curtain(b, f - 0.14, y0, y1, z0, z1, -1)
    curtain(b, f - 0.14, y0, y1, z0, z1, 1)
    a = 0.14
    b.box(wm, x, x + 0.05, y0 - a, y0, z0, z1 + a)
    b.box(wm, x, x + 0.05, y1, y1 + a, z0, z1 + a)
    b.box(wm, x, x + 0.05, y0, y1, z1, z1 + a)
    b.box(wm, x, x + 0.14, y0 - a - 0.04, y1 + a + 0.04, z0 - 0.1, z0)
    if hood:
        b.box(wm, x, x + 0.07, y0 - a, y1 + a, z1 + a, z1 + a + 0.14)
        b.profile(wm, [(0, 0), (0.1, 0), (0.13, 0.04), (0.2, 0.06), (0.22, 0.11), (0, 0.15)], y0 - a - 0.1, y1 + a + 0.1, (x, z1 + a + 0.14))
        if hood > 1:
            p = [(x, y0 - a - 0.1, z1 + a + 0.28), (x, y1 + a + 0.1, z1 + a + 0.28), (x, yc, z1 + a + 0.62)]
            q = [(x + 0.2, c[1], c[2]) for c in p]
            b.poly(wm, p + q, [(3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)])
    if box:
        flowerbox(b, x + 0.02, y0 - 0.04, y1 + 0.04, z0 + 0.0, rng)


def flowerbox(b, x, y0, y1, z, rng):
    b.box(M["dblack"], x + 0.04, x + 0.26, y0, y1, z, z + 0.18)
    PLANTS.append((b, x + 0.15, y0, y1, z + 0.16, rng.random()))


PLANTS = []


def railing(b, x, y0, y1, z, h=0.95, gap=0.115, spear=True):
    im = M["iron"]
    b.box(im, x - 0.02, x + 0.02, y0, y1, z + h - 0.1, z + h - 0.06)
    b.box(im, x - 0.02, x + 0.02, y0, y1, z + 0.08, z + 0.11)
    n = max(1, round((y1 - y0) / gap))
    for i in range(n + 1):
        y = y0 + (y1 - y0) * i / n
        b.box(im, x - 0.009, x + 0.009, y - 0.009, y + 0.009, z, z + h)
        if spear:
            b.lathe(im, [(0.001, 0.1), (0.022, 0.035), (0.008, 0)][::-1], (x, y, z + h - 0.01), 6)


def house(i, wall, door, rng, mirror):
    c = collection(f"house{i}", True)
    b = Builder(f"h{i}", c)
    wm, cm = M["white"], M[wall]
    g = 0.42
    dy = 1.15
    wy = 3.55
    ground = [(dy - 0.5, dy + 0.5, g, g + 2.75), (wy - 0.75, wy + 0.75, 1.0, 3.0)]
    f1 = [(dy - 0.48, dy + 0.48, 4.05, 6.15), (wy - 0.48 - 0.0, wy + 0.48, 4.05, 6.15)]
    f2 = [(dy - 0.45, dy + 0.45, 7.05, 8.55), (wy - 0.45, wy + 0.45, 7.05, 8.55)]
    b.wall(wm, 0.06, 0, W, 0, 3.45, ground, 0.28)
    for z in np.arange(0.42, 3.3, 0.36):
        for a, e in ((0.0, dy - 0.95), (dy + 0.95, wy - 0.98), (wy + 0.98, W)):
            b.box(wm, 0.06, 0.085, a + 0.004, e - 0.004, z + 0.012, z + 0.348)
    b.wall(cm, 0, 0, W, 3.45, 9.2, f1 + f2)
    b.profile(wm, [(0, 0), (0.1, 0), (0.12, 0.08), (0.22, 0.12), (0.24, 0.2), (0, 0.24)], 0, W, (0, 3.4))
    b.box(wm, 0, 0.05, 0, W, 6.72, 6.84)
    b.profile(wm, [(0, 0), (0.08, 0), (0.1, 0.1), (0.2, 0.16), (0.34, 0.2), (0.4, 0.3), (0.42, 0.38), (0, 0.42)], 0, W, (0, 9.05))
    for k in range(int(W / 0.26)):
        b.box(wm, 0.05, 0.24, 0.06 + k * 0.26, 0.16 + k * 0.26, 9.0, 9.17)
    b.box(wm, -0.3, 0.02, 0, W, 9.45, 10.0)
    b.box(wm, -0.34, 0.07, 0, W, 10.0, 10.09)
    for a in (0.0, W - 0.22):
        b.box(wm, 0, 0.05, a, a + 0.22, 3.64, 9.05)
    sash(b, wy, 1.0, 1.5, 2.0, rng, 1, 0.06, cols=3, box=True, lit=rng.random() < 0.5)
    for y in (dy, wy):
        sash(b, y, 4.05, 0.96, 2.1, rng, 2 if i % 2 else 1, lit=rng.random() < 0.3)
        sash(b, y, 7.05, 0.9, 1.5, rng, 0, box=rng.random() < 0.65, lit=rng.random() < 0.2)
    b.box(wm, 0, 0.62, wy - 0.95, wy + 0.95, 3.66, 3.78)
    railing(b, 0.56, wy - 0.9, wy + 0.9, 3.78, 0.72, 0.1, False)
    for a in (wy - 0.9, wy + 0.9):
        b.box(M["iron"], 0, 0.57, a - 0.012, a + 0.012, 4.4, 4.43)
    b.poly(M["slate"], [(-0.3, 0, 9.9), (-0.3, W, 9.9), (-1.5, W, 12.4), (-1.5, 0, 12.4), (-7, 0, 12.6), (-7, W, 12.6)], [(0, 1, 2, 3), (3, 2, 5, 4)], True)
    for y in (W * 0.28, W * 0.72):
        b.box(wm, -1.5, -0.42, y - 0.5, y + 0.5, 10.1, 11.75)
        b.box(wm, -1.6, -0.34, y - 0.6, y + 0.6, 11.75, 11.86)
        sash(b, y, 10.35, 0.72, 1.25, rng, 0, -0.4)
    b.box(M["brick"], -2.6, -1.7, W - 0.55, W + 0.55, 11.5, 14.2, True)
    b.box(wm, -2.7, -1.6, W - 0.65, W + 0.65, 14.2, 14.34)
    for k in range(3):
        b.lathe(plain("pot", "#b5673f", rough=0.8) if "pot" not in bpy.data.materials else bpy.data.materials["pot"], [(0.11, 0), (0.13, 0.05), (0.1, 0.1), (0.09, 0.45), (0.12, 0.5), (0.12, 0.55)], (-2.15, W - 0.35 + k * 0.35, 14.34), 14)
    px = 1.15
    dm = M[door]
    x = -0.16
    b.box(dm, x - 0.05, x, dy - 0.45, dy + 0.45, g, g + 2.1)
    for yy, zz, hh in ((-0.21, 0.2, 0.62), (0.21, 0.2, 0.62), (-0.21, 1.02, 0.85), (0.21, 1.02, 0.85)):
        b.box(dm, x, x + 0.022, dy + yy - 0.16, dy + yy + 0.16, g + zz, g + zz + hh)
        b.box(dm, x + 0.02, x + 0.034, dy + yy - 0.115, dy + yy + 0.115, g + zz + 0.045, g + zz + hh - 0.045)
    b.lathe(M["gold"], [(0.0, 0.0), (0.035, 0.005), (0.04, 0.03), (0.02, 0.05)], (x + 0.0, dy - 0.02, g + 0.95), 16, "x")
    b.lathe(M["gold"], [(0.05, 0), (0.055, 0.012), (0.04, 0.02)], (x + 0.02, dy, g + 1.5), 20, "x")
    b.box(M["gold"], x + 0.02, x + 0.03, dy - 0.11, dy + 0.11, g + 0.88, g + 0.94)
    for s in (-1, 1):
        b.box(wm, -0.2, 0.02, dy + s * 0.475 - 0.025, dy + s * 0.475 + 0.025, g, g + 2.75)
    b.box(wm, -0.2, 0.02, dy - 0.5, dy + 0.5, g + 2.1, g + 2.18)
    b.quad(M["warm"], (-0.3, dy - 0.45, g + 2.18), (-0.3, dy + 0.45, g + 2.18), (-0.3, dy + 0.45, g + 2.7), (-0.3, dy - 0.45, g + 2.7))
    b.quad(M["glass"], (-0.1, dy - 0.45, g + 2.18), (-0.1, dy + 0.45, g + 2.18), (-0.1, dy + 0.45, g + 2.7), (-0.1, dy - 0.45, g + 2.7))
    for k in range(-2, 3):
        b.tube(M["white"], [(-0.09, dy, g + 2.18), (-0.09, dy + k * 0.2, g + 2.7)], 0.01, 6)
    for k in range(3):
        b.box(M["stone"], 0, px + 0.2 + (2 - k) * 0.28, dy - 0.95, dy + 0.95, k * g / 3, (k + 1) * g / 3)
    for s in (-1, 1):
        yy = dy + s * 0.78
        b.box(wm, px - 0.17, px + 0.17, yy - 0.17, yy + 0.17, g, g + 0.16)
        b.lathe(wm, [(0.155, 0), (0.165, 0.03), (0.14, 0.07), (0.13, 0.1), (0.128, 0.9), (0.108, 2.2), (0.105, 2.24), (0.12, 2.26), (0.12, 2.29), (0.15, 2.36)], (px, yy, g + 0.16), 28)
        b.box(wm, px - 0.17, px + 0.17, yy - 0.17, yy + 0.17, g + 2.5, g + 2.58)
        b.box(wm, 0.06, 0.14, yy - 0.14, yy + 0.14, g, g + 2.58)
    b.box(wm, 0.0, px + 0.16, dy - 0.95, dy + 0.95, g + 2.58, g + 2.86)
    b.profile(wm, [(0, 0), (0.0, 0), (0.06, 0.02), (0.14, 0.06), (0.16, 0.13), (0, 0.13)], dy - 1.08, dy + 1.08, (px + 0.16, g + 2.86))
    b.box(wm, 0, px + 0.17, dy - 1.05, dy + 1.05, g + 2.86, g + 2.99)
    railing(b, px + 0.1, dy - 0.95, dy + 0.95, g + 2.99, 0.6, 0.1, False)
    railing(b, px + 0.1, dy + 1.0, W + 0.0 + dy - 1.0, 0.0, 1.05)
    b.build()
    return c


def plants(col, x, y0, y1, z, seed, target):
    r = random.Random(seed)
    g = asset("flower_gazania", ["LOD1"]) if False else None
    n = int((y1 - y0) / 0.11)
    for i in range(n):
        y = y0 + (y1 - y0) * (i + 0.5) / n
        place(FLORA[r.randrange(len(FLORA))], (x + r.uniform(-0.05, 0.05), y + r.uniform(-0.03, 0.03), z), r.uniform(0, 6.3), r.uniform(0.75, 1.15), target)


FLORA = []


def bouquet(name, colors, seed, trail=False):
    c = collection(name, True)
    b = Builder(name, c)
    r = random.Random(seed)
    for k in range(70):
        a, t = r.uniform(0, 6.28), r.uniform(0.15, 1.0)
        rad = 0.14 * t
        h = r.uniform(0.02, 0.2) * (1.15 - t * 0.6) - (r.uniform(0, 0.2) if trail and t > 0.7 else 0)
        o = Vector((rad * math.cos(a), rad * math.sin(a), h))
        d = Vector((math.cos(a) * t, math.sin(a) * t, r.uniform(0.2, 1))).normalized()
        s = d.cross(Vector((0, 0, 1))).normalized() * r.uniform(0.012, 0.022)
        L = r.uniform(0.05, 0.08)
        p = [o, o + d * L * 0.5 + s, o + d * L, o + d * L * 0.5 - s]
        b.poly(M["leaf"], [tuple(q) for q in p], [(0, 1, 2, 3)], smooth=True)
    for k in range(26):
        a, t = r.uniform(0, 6.28), r.uniform(0.1, 1.0)
        rad = 0.15 * t
        h = r.uniform(0.1, 0.22) * (1.2 - t * 0.5) - (r.uniform(0, 0.16) if trail and t > 0.7 else 0)
        o = Vector((rad * math.cos(a), rad * math.sin(a), h + 0.01))
        m = colors[r.randrange(len(colors))]
        n = 6
        R = r.uniform(0.016, 0.028)
        ax = Vector((math.cos(a) * t, math.sin(a) * t, 1)).normalized()
        u = ax.orthogonal().normalized()
        w = ax.cross(u)
        for q in range(n):
            e = q * 2 * math.pi / n
            e2 = e + 0.9
            p1, p2 = u * math.cos(e) + w * math.sin(e), u * math.cos(e2) + w * math.sin(e2)
            b.poly(m, [tuple(o), tuple(o + p1 * R + ax * 0.006), tuple(o + (p1 + p2) * R * 0.62 + ax * 0.012), tuple(o + p2 * R + ax * 0.006)], [(0, 1, 2, 3)], smooth=True)
    b.build()
    return c


def flora():
    cs = {k: plain("petal-" + k, v, rough=0.6, sss=0.3, sss_scale=0.01) for k, v in {"r": "#d3212f", "p": "#ee7fa0", "w": "#fff6ee", "y": "#f7c445", "v": "#8b6fd0"}.items()}
    FLORA.append(bouquet("fl1", [cs["r"], cs["p"]], 1, True))
    FLORA.append(bouquet("fl2", [cs["w"], cs["p"]], 2, True))
    FLORA.append(bouquet("fl3", [cs["y"], cs["w"]], 3))
    FLORA.append(bouquet("fl4", [cs["r"], cs["w"]], 4, True))


def phonebox():
    c = collection("phone", True)
    b = Builder("phone", c, 0.008)
    r, s = M["red"], 0.46
    b.box(r, -s, s, -s, s, 0, 0.14)
    for x in (-1, 1):
        for y in (-1, 1):
            b.box(r, x * s - x * 0.12, x * s, y * s - y * 0.12, y * s, 0.14, 2.2)
    for d in range(4):
        rot = Matrix.Rotation(d * math.pi / 2, 4, "Z")
        tmp = Builder("t", c)
        tmp.box(r, s - 0.07, s - 0.02, -s + 0.1, s - 0.1, 0.14, 0.46)
        for k in range(9):
            z = 0.46 + k * 0.2
            tmp.box(r, s - 0.06, s - 0.03, -s + 0.1, s - 0.1, z - 0.012, z + 0.012)
        for yy in (-0.22, 0.22):
            tmp.box(r, s - 0.06, s - 0.03, yy - 0.012, yy + 0.012, 0.46, 2.08)
        tmp.box(r, s - 0.07, s - 0.01, -s + 0.1, s - 0.1, 2.06, 2.2)
        tmp.quad(M["glass"], (s - 0.045, -s + 0.1, 0.46), (s - 0.045, s - 0.1, 0.46), (s - 0.045, s - 0.1, 2.06), (s - 0.045, -s + 0.1, 2.06))
        tmp.box(M["white"], s - 0.005, s + 0.012, -0.33, 0.33, 2.25, 2.4)
        for (mn, fl), (v, f, _) in tmp.data.items():
            b.poly(bpy.data.materials[mn], [tuple(rot @ Vector(q)) for q in v], f, fl)
        t = text("TELEPHONE", FONT + "Baskerville.ttc", 0.13, 0.002, M["dblack"], rot @ Vector((s + 0.014, 0, 2.325)), (math.pi / 2, 0, math.pi / 2 + d * math.pi / 2), c, 1.05)
    b.box(r, -s - 0.01, s + 0.01, -s - 0.01, s + 0.01, 2.2, 2.45)
    b.box(r, -s - 0.04, s + 0.04, -s - 0.04, s + 0.04, 2.45, 2.49)
    n = 10
    v, f = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            x, y = (i / n * 2 - 1), (j / n * 2 - 1)
            v.append((x * s, y * s, 2.49 + 0.2 * math.sqrt(max(0, (1 - x * x * 0.85) * (1 - y * y * 0.85)))))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            f.append((a, a + 1, a + n + 2, a + n + 1))
    b.poly(r, v, f, smooth=True)
    b.box(M["dark"], -0.16, 0.16, -0.36, -0.28, 1.0, 1.7)
    b.build()
    return c


def postbox():
    c = collection("post", True)
    b = Builder("post", c)
    b.lathe(M["dblack"], [(0.26, 0), (0.26, 0.16), (0.24, 0.18)], (0, 0, 0), 40)
    b.lathe(M["red"], [(0.23, 0.18), (0.23, 1.28), (0.255, 1.3), (0.26, 1.36), (0.25, 1.38), (0.25, 1.4), (0.27, 1.42), (0.27, 1.46), (0.2, 1.53), (0.1, 1.57), (0.01, 1.58)], (0, 0, 0), 48)
    b.box(M["dark"], -0.12, 0.12, -0.245, -0.2, 1.14, 1.18)
    b.box(M["red"], -0.15, 0.15, -0.27, -0.2, 1.18, 1.21)
    b.box(M["white"], -0.07, 0.07, -0.236, -0.2, 0.86, 1.04)
    b.build()
    return c


def street():
    flora()
    rng = random.Random(7)
    R = 6.1
    combos = [("cream", "dblue"), ("pink", "dgreen"), ("blue", "dred"), ("butter", "dblack"), ("mint", "dred"), ("coral", "dblue"), ("lilac", "dyellow"), ("cream", "dred")]
    cols = []
    for i, (w, d) in enumerate(combos):
        PLANTS.clear()
        c = house(i, w, d, rng, False)
        for (bb, x, y0, y1, z, s) in list(PLANTS):
            plants(None, x, y0, y1, z, s, c)
        cols.append(c)
    order_l = [0, 2, 1, 3, 4, 6, 5, 7]
    order_r = [3, 5, 7, 2, 6, 0, 4, 1]
    for k in range(8):
        y = -8 + k * W
        place(cols[order_l[k]], (-R, y, 0))
        place(cols[order_r[k]], (R, y + W, 0), math.pi)
    b = Builder("ground", None, 0.015)
    b.quad(M["cobble"], (-3, -14, 0), (3, -14, 0), (3, SHOP - 1.6, 0), (-3, SHOP - 1.6, 0))
    for s in (-1, 1):
        b.quad(M["stone"], (s * 3.14, -14, 0.1), (s * 6.4, -14, 0.1), (s * 6.4, SHOP, 0.1), (s * 3.14, SHOP, 0.1))
        y = -14
        while y < SHOP - 1.7:
            b.box(M["kerb"], s * 3.0, s * 3.14, y + 0.004, y + 0.9 - 0.004, -0.02, 0.1)
            y += 0.9
    b.box(M["stone"], -3.0, 3.0, SHOP - 1.6, SHOP, -0.05, 0.1, True)
    b.box(M["kerb"], -3.0, 3.0, SHOP - 1.74, SHOP - 1.6, -0.05, 0.1)
    b.quad(M["cobble"], (-40, SHOP - 4, -0.01), (40, SHOP - 4, -0.01), (40, SHOP + 1, -0.01), (-40, SHOP + 1, -0.01))
    b.build()
    lamp = asset("street_lamp_01")
    for y in (2.5, 14.5, 26.5):
        for s in (-1, 1):
            place(lamp, (s * 3.42, y + (1.5 if s > 0 else 0), 0.1), 0 if s < 0 else math.pi, 1.0)
    tree = asset("tree_small_02", ["tree_small_02_LOD1"])
    for x, y, r, s in ((-4.1, 8.6, 0.4, 1.25), (4.15, 20.4, 2.1, 1.3), (-4.15, 31.2, 3.9, 1.2), (4.1, -3.0, 5, 1.2)):
        place(tree, (x, y, 0.1), r, s)
    ph = phonebox()
    place(ph, (3.75, 9.2, 0.1), -0.0)
    place(postbox(), (-3.75, 19.0, 0.1), math.pi / 2 * 0.2)
    bench = asset("painted_wooden_bench")
    place(bench, (-4.45, 25.0, 0.1), -math.pi / 2)
    for s in (-1, 1):
        for y in (5.8, 22.8):
            place(asset("potted_plant_02"), (s * 4.75, y, 0.1), y, 1.1)


def sky_fill():
    pass
