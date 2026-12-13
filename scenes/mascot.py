from common import *
from street import M
from mathutils.bvhtree import BVHTree
from bear import add, blob, fur, mesh, pivot, rings

COAT = [(0.268, 0.3), (0.28, 0.312), (0.296, 0.32), (0.4, 0.3), (0.5, 0.276), (0.6, 0.246), (0.68, 0.214), (0.74, 0.178), (0.785, 0.15)]
DEEP = 0.86


def ease(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def rough(p, k, seed):
    return noise.noise(Vector((p[0] * k + seed, p[1] * k, p[2] * k)))


def felt(name, dark, light):
    m, n, l, b = base(name)
    co = n.new("ShaderNodeTexCoord")
    big = n.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value = 3.4
    big.inputs["Detail"].default_value = 7
    ramp = n.new("ShaderNodeMapRange")
    ramp.inputs["From Min"].default_value = 0.32
    ramp.inputs["From Max"].default_value = 0.68
    mx = n.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.inputs[6].default_value = srgb(dark)
    mx.inputs[7].default_value = srgb(light)
    fine = n.new("ShaderNodeTexNoise")
    fine.inputs["Scale"].default_value = 170
    fine.inputs["Detail"].default_value = 5
    mid = n.new("ShaderNodeTexNoise")
    mid.inputs["Scale"].default_value = 26
    mid.inputs["Detail"].default_value = 6
    add = n.new("ShaderNodeMath")
    add.operation = "ADD"
    u = n.new("ShaderNodeBump")
    u.inputs["Strength"].default_value = 0.5
    u.inputs["Distance"].default_value = 0.007
    for t in (big, fine, mid):
        l.new(co.outputs["Object"], t.inputs["Vector"])
    l.new(big.outputs["Fac"], ramp.inputs["Value"])
    l.new(ramp.outputs["Result"], mx.inputs["Factor"])
    l.new(mx.outputs[2], b.inputs["Base Color"])
    l.new(fine.outputs["Fac"], add.inputs[0])
    l.new(mid.outputs["Fac"], add.inputs[1])
    l.new(add.outputs[0], u.inputs["Height"])
    l.new(u.outputs["Normal"], b.inputs["Normal"])
    put(b, rough=0.92, sheen=0.1, sheen_rough=0.4)
    b.inputs["Sheen Tint"].default_value = srgb("#ff5a4a")
    return m


def pelt(name, color, rough=0.38):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.remove(n["Principled BSDF"])
    h = n.new("ShaderNodeBsdfHairPrincipled")
    h.parametrization = "COLOR"
    h.inputs["Color"].default_value = srgb(color)
    h.inputs["Roughness"].default_value = rough
    h.inputs["Radial Roughness"].default_value = 0.6
    for key, value in (("Random Color", 0.18), ("Random Roughness", 0.2)):
        if key in h.inputs:
            h.inputs[key].default_value = value
    l.new(h.outputs[0], n["Material Output"].inputs["Surface"])
    return m


def fuse(name, parts, mat, parent, voxel=0.007, soft=14):
    o = add(name, mesh(name, [(v, f, 0) for v, f in parts], [mat]), parent)
    r = o.modifiers.new("r", "REMESH")
    r.mode = "VOXEL"
    r.voxel_size = voxel
    s = o.modifiers.new("s", "SMOOTH")
    s.factor = 0.5
    s.iterations = soft
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear()
    o.data = me
    me.shade_smooth()
    if not me.materials:
        me.materials.append(mat)
    return o


def tree(o):
    me = o.data
    return BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons])


def hit(t, x, z, side=1):
    p, n, _, _ = t.ray_cast(Vector((x, side * 2, z)), Vector((0, -side, 0)))
    return (p, n) if p else (Vector((x, 0, z)), Vector((0, side, 0)))


def curve(points, steps=8):
    out, p = [], [points[0]] + points + [points[-1]]
    for i in range(1, len(p) - 2):
        for k in range(steps):
            t = k / steps
            out.append(tuple(0.5 * (2 * p[i][q] + (p[i + 1][q] - p[i - 1][q]) * t + (2 * p[i - 1][q] - 5 * p[i][q] + 4 * p[i + 1][q] - p[i + 2][q]) * t * t + (3 * p[i][q] - p[i - 1][q] - 3 * p[i + 1][q] + p[i + 2][q]) * t ** 3) for q in range(len(points[0]))))
    return out + [points[-1]]


def patch(t, cx, cz, hw, hh, lift, name, mat, parent, side=1, round_=0.35, thick=0.007, n=18):
    v, f = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            a, b = 2 * i / n - 1, 2 * j / n - 1
            x = a * (1 - round_ * 0.5 * b * b * abs(a))
            z = b * (1 - round_ * 0.5 * a * a * abs(b))
            p, q = hit(t, cx + x * hw, cz + z * hh, side)
            v.append(tuple(p + q * lift))
    for j in range(n):
        for i in range(n):
            k = j * (n + 1) + i
            f.append((k, k + 1, k + n + 2, k + n + 1))
    o = add(name, mesh(name, [(v, f, 0)], [mat]), parent)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness = thick
    s.offset = 0
    b = o.modifiers.new("b", "BEVEL")
    b.width = 0.0028
    b.segments = 3
    return o


def build(b, parent):
    for o in b.build():
        o.parent = parent


def materials():
    M["tan"] = pelt("tan", "#c98445")
    M["cream"] = pelt("cream", "#f4d0a6")
    M["blush"] = pelt("blush", "#cf6a3c")
    M["hide"] = plain("hide", "#b4703a", rough=0.9)
    M["hide-cream"] = plain("hide-cream", "#edc799", rough=0.9)
    M["pad"] = plain("pad", "#a85a22", rough=0.6, bump=0.3, bump_scale=160, coat=0.1)
    M["snout"] = plain("snout", "#070606", rough=0.22, coat=0.7, bump=0.14, bump_scale=190)
    M["line"] = plain("line", "#4b1a10", rough=0.6)
    M["bead"] = plain("bead", "#040404", rough=0.05, coat=1.0)
    M["glint"] = emitter("glint", "#ffffff", 5.0)
    M["coat"] = felt("coat", "#0a0f86", "#1219a8")
    M["trim"] = felt("trim", "#1018a0", "#1a25c4")
    for k in ("coat", "trim"):
        [x for x in M[k].node_tree.nodes if x.type == "BSDF_PRINCIPLED"][0].inputs["Sheen Tint"].default_value = srgb("#5a6cff")
    M["hatred"] = felt("hatred", "#b3200c", "#cf2f12")
    M["seam"] = plain("seam", "#7d1409", rough=0.85)
    M["navy"] = plain("navy", "#070a4c", rough=0.85)
    M["button"] = plain("button", "#b51c0a", rough=0.3, coat=0.45)
    M["rope"] = plain("rope", "#d39a5e", rough=0.85, bump=0.4, bump_scale=300)


def dashes(b, mat, path, size=0.0016, on=2, off=2):
    i = 0
    while i + on < len(path):
        b.tube(mat, path[i:i + on + 1], size, 6)
        i += on + off


def floppy(parent):
    back = curve([(0.001, 0.488), (0.045, 0.484), (0.088, 0.446), (0.15, 0.36), (0.205, 0.265), (0.25, 0.185), (0.3, 0.105), (0.326, 0.05), (0.312, 0.012)], 10)
    face = curve([(0.001, 0.49), (0.045, 0.486), (0.09, 0.452), (0.146, 0.384), (0.168, 0.324), (0.196, 0.302), (0.226, 0.334), (0.233, 0.386), (0.224, 0.432)], 10)
    seg, rows = 320, len(back)
    v, f = [], []
    for j in range(rows):
        t = j / (rows - 1)
        for i in range(seg):
            a = 2 * math.pi * i / seg
            k = ease(-0.12, 1.0, math.sin(a + 0.04))
            r = back[j][0] * (1 - k) + face[j][0] * k
            z = back[j][1] * (1 - k) + face[j][1] * k
            side = abs(math.cos(a))
            r *= 1 + 0.06 * side * ease(0.5, 1, t)
            z += 0.016 * math.sin(a * 3 + 0.8) * ease(0.55, 1, t) * (1 - k)
            p = Vector((r * math.cos(a), r * math.sin(a) * (0.96 if math.sin(a) < 0 else 1.06), z))
            p += Vector((math.cos(a), math.sin(a), 0.4)) * (0.016 * rough(p, 6, 4) + 0.005 * rough(p, 15, 8)) * ease(0.1, 0.4, t)
            v.append(tuple(p))
    for j in range(rows - 1):
        for i in range(seg):
            q = (i + 1) % seg
            f.append((j * seg + i, (j + 1) * seg + i, (j + 1) * seg + q, j * seg + q))
    o = add("floppy", mesh("floppy", [(v, f, 0)], [M["hatred"]]), parent)
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness = 0.013
    s.offset = 0
    b = o.modifiers.new("b", "BEVEL")
    b.width = 0.005
    b.segments = 3
    b.limit_method = "ANGLE"
    me = o.data
    b = Builder("hatseam", None, 0)
    for lift in (-0.0078, 0.0078):
        ring = []
        for i in range(seg + 1):
            q = me.vertices[(rows - 5) * seg + i % seg]
            ring.append(tuple(q.co + q.normal * lift))
        dashes(b, M["seam"], ring, 0.0017, 3, 2)
    build(b, parent)


def head(parent):
    parts = [blob((0, 0, 0.165), (0.214, 0.2, 0.196), 40, 24), blob((0, 0.188, 0.098), (0.084, 0.088, 0.07), 32, 18), blob((0, 0.16, 0.06), (0.07, 0.076, 0.046), 28, 16), blob((0, 0.15, 0.2), (0.05, 0.05, 0.075), 28, 16)]
    for s in (-1, 1):
        parts.append(blob((s * 0.1, 0.06, 0.08), (0.132, 0.125, 0.102), 32, 18))
    o = fuse("face", parts, M["hide"], parent)
    t = tree(o)

    def light(p, soft=1):
        x, z = np.abs(p[:, 0]), p[:, 2]
        muzzle = (x / 0.088) ** 2 + ((z - 0.088) / 0.07) ** 2 < 1
        grain = np.modf(np.abs(np.sin(p[:, 0] * 9127.1 + p[:, 2] * 3511.7)) * 4373.5)[0] * soft
        teeth = np.abs(np.modf(x / 0.019 + 0.5)[0] - 0.5) * 2 * soft
        blaze = (x < 0.041 - 0.008 * (1 - soft) + 0.006 * grain + 0.45 * np.maximum(0, 0.185 - z)) & (z > 0.09) & (z < 0.244 + 0.03 * teeth - (8 if soft else 30) * x ** 2)
        return (muzzle | blaze) & (p[:, 1] > 0.08)

    def rosy(p):
        return (((np.abs(p[:, 0]) - 0.128) / 0.026) ** 2 + ((p[:, 2] - 0.128) / 0.0155) ** 2 < 1) & (p[:, 1] > 0.05)

    def bare(p):
        e = (np.abs(p[:, 0]) - 0.086) ** 2 + (p[:, 2] - 0.182) ** 2 < 0.0215 ** 2
        n = (p[:, 0] / 0.041) ** 2 + ((p[:, 2] - 0.148) / 0.03) ** 2 < 1
        return ~((e | n) & (p[:, 1] > 0.08)) & (p[:, 2] < 0.31)

    o.data.materials.append(M["hide-cream"])
    for q in o.data.polygons:
        if light(np.array([q.center]), 0)[0]:
            q.material_index = 1
    fur("facefur", o, parent, 190000, 0.0125, (0, -0.5, -0.7), M["tan"], 0.00062, 2, lambda p: ~light(p) & ~rosy(p) & bare(p), 0.14, 0.12)
    fur("facelight", o, parent, 190000, 0.0095, (0, -0.4, -0.4), M["cream"], 0.0006, 3, lambda p: light(p) & bare(p), 0.14, 0.12)
    fur("rosy", o, parent, 190000, 0.011, (0, -0.5, -0.7), M["blush"], 0.0006, 4, lambda p: rosy(p) & ~light(p), 0.14, 0.12)
    tufts = lambda p: (np.abs(p[:, 0]) > 0.17) & (p[:, 2] < 0.17) & (p[:, 2] > 0.0)
    fur("tufts", o, parent, 60000, 0.026, (0, 0.1, -0.9), M["tan"], 0.0007, 5, tufts, 0.2, 0.35)
    ink = Builder("ink", None, 0)
    for s in (-1, 1):
        p, n = hit(t, s * 0.086, 0.182)
        R = 0.0225
        c = p + n * 0.002
        add("eye", mesh("eye", [blob(tuple(c), (R, R * 0.72, R), 40, 28) + (0,)], [M["bead"]]), parent)
        add("glint", mesh("glint", [blob((c.x - 0.0075, c.y + R * 0.67, c.z + 0.0085), (0.0052, 0.002, 0.0052), 14, 10) + (0,)], [M["glint"]]), parent)
        arc = []
        for k in range(15):
            u = k / 14
            q, m = hit(t, s * (0.052 + 0.074 * u), 0.226 + 0.02 * math.sin(math.pi * (0.22 + 0.62 * u)) - 0.008 * u)
            arc.append(tuple(q + m * 0.0085))
        ink.tube(M["line"], arc, [0.0012 + 0.0018 * math.sin(math.pi * k / 14) for k in range(15)], 8)
    p, _ = hit(t, 0, 0.148)
    vv, ff = blob((0, p.y - 0.002, 0.15), (0.042, 0.027, 0.034), 40, 24, lambda q, a, j: Vector((q.x * (1 + (0.12 if q.z > 0.15 else 0.72) * (q.z - 0.15) / 0.034), q.y, q.z - (0.005 if q.z < 0.15 else 0))))
    add("snout", mesh("snout", [(vv, ff, 0)], [M["snout"]]), parent)
    smile = []
    for k in range(21):
        u = k / 20
        q, m = hit(t, 0.018 - 0.066 * u, 0.0825 - 0.008 * math.sin(math.pi * min(1, u * 1.3) * 0.6) + 0.03 * u ** 2.4)
        smile.append(tuple(q + m * 0.0085))
    ink.tube(M["line"], smile, [0.0014 + 0.0024 * math.sin(math.pi * k / 20) ** 0.7 for k in range(21)], 10)
    build(ink, parent)


def hand(parent, palm):
    c = Vector((0, 0, -0.088))
    parts = [blob(tuple(c), (0.061, 0.036, 0.06), 28, 18), blob((0, 0, -0.03), (0.052, 0.042, 0.06), 24, 16)]
    digits = [(-0.036, -0.122, -0.42, 0.05, 0.0235), (0.004, -0.134, -0.04, 0.052, 0.0245), (0.041, -0.121, 0.36, 0.046, 0.0235), (0.052, -0.07, 1.22, 0.05, 0.025)]
    tips = []
    for x, z, a, long, fat in digits:
        d = Vector((math.sin(a), 0, -math.cos(a)))
        for k in range(6):
            t = k / 5
            q = Vector((x, 0.003, z)) + d * long * t
            parts.append(blob(tuple(q), (fat * (1 - 0.1 * t), fat * 0.95, fat * (1 - 0.1 * t)), 18, 12))
        q = Vector((x, 0, z)) + d * long * 0.82
        tips.append((q.x, q.z, d, fat))
    o = fuse("hand", parts, M["hide"], parent, 0.0042, 5)
    t = tree(o)
    spots = [(c.x - 0.002, c.z + 0.002, 0.0, 0.039, 0.036)]
    for x, z, d, fat in tips:
        spots.append((x, z, math.atan2(d.x, -d.z), fat * 0.56, fat * 0.82))
    if palm:
        pads = []
        for i, (x, z, a, w, h) in enumerate(spots):
            q, _ = hit(t, x, z)
            u, v = math.cos(a), math.sin(a)
            vv, ff = blob((0, 0, 0), (w, 0.0095 if i == 0 else 0.007, h), 28, 16)
            pads.append(([(x + p[0] * u - p[2] * v, q.y - 0.003 + p[1], z + p[0] * v + p[2] * u) for p in vv], ff, 0))
        add("pads", mesh("pads", pads, [M["pad"]]), parent)

    def keep(p):
        out = np.ones(len(p), bool)
        if palm:
            for x, z, a, w, h in spots:
                u, v = math.cos(a), math.sin(a)
                dx, dz = p[:, 0] - x, p[:, 2] - z
                out &= ((dx * u + dz * v) / (w + 0.0015)) ** 2 + ((-dx * v + dz * u) / (h + 0.0015)) ** 2 > 1
        return out | (p[:, 1] < 0)

    fur("handfur", o, parent, 70000, 0.009, (0, -0.1, -0.6), M["tan"], 0.00055, 9, keep, 0.14, 0.12)


ARMS = {
    "open": {"R": [(-0.05, 0.016), (0.015, 0.0), (0.075, -0.04), (0.135, -0.07), (0.195, -0.052), (0.25, -0.012)], "L": [(-0.05, 0.016), (0.015, 0.0), (0.07, -0.032), (0.125, -0.07), (0.18, -0.108), (0.232, -0.136)]},
    "down": {"R": [(-0.04, 0.022), (0.02, 0.0), (0.072, -0.058), (0.112, -0.124), (0.146, -0.19), (0.174, -0.25)], "L": [(-0.04, 0.022), (0.02, 0.0), (0.072, -0.058), (0.112, -0.124), (0.146, -0.19), (0.174, -0.25)]},
}


def arm(q, line, parent, palm):
    path = [Vector((q * x, 0, z)) for x, z in curve(line, 7)]
    rad = [x[0] for x in curve([(0.05, 0), (0.08, 0), (0.086, 0), (0.084, 0), (0.083, 0), (0.087, 0)], 7)]
    n, seg = len(path), 72
    v, f = [], []
    for j in range(n):
        d = (path[min(j + 1, n - 1)] - path[max(j - 1, 0)]).normalized()
        side = Vector((d.z, 0, -d.x))
        for i in range(seg):
            a = 2 * math.pi * i / seg
            w = rad[j] * (1 + 0.02 * math.sin(j * 0.85 + math.sin(a + q) * 1.9))
            v.append(tuple(path[j] + side * w * math.cos(a) + Vector((0, 0.93 * w * math.sin(a), 0))))
    for j in range(n - 1):
        for i in range(seg):
            k = (i + 1) % seg
            f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    sl = add("sleeve", mesh("sleeve", [(v, f, 0)], [M["coat"]]), parent)
    sl.modifiers.new("t", "SOLIDIFY").thickness = 0.01
    d = (path[-1] - path[-4]).normalized()
    wrist = pivot("wrist", path[-1], parent)
    wrist.rotation_euler = (0, math.atan2(-d.x, -d.z), 0)
    sec = curve([(0.078, -0.028), (0.096, -0.032), (0.104, -0.016), (0.102, 0.034), (0.097, 0.048), (0.085, 0.046)], 6)
    vv, ff = rings([((0, 0, z), r, r * 0.92) for r, z in sec], 96)
    add("cuff", mesh("cuff", [(vv, ff[:-2], 0)], [M["trim"]]), wrist)
    b = Builder("cuffseam", None, 0)
    for z, r in ((-0.018, 0.1052), (0.03, 0.1042)):
        dashes(b, M["navy"], [(r * math.cos(2 * math.pi * i / 72), r * 0.92 * math.sin(2 * math.pi * i / 72), z) for i in range(73)], 0.0015, 1, 1)
    build(b, wrist)
    hand(wrist, palm)


def fastening(t, z, parent):
    p, n = hit(t, 0.07, z)
    e = pivot("btn", p + n * 0.013, parent)
    e.rotation_euler = n.to_track_quat("Z", "Y").to_euler()
    b = Builder("button", None, 0)
    b.lathe(M["button"], curve([(0.001, 0.003), (0.027, 0.003), (0.032, 0.0085), (0.0395, 0.008), (0.043, 0.001), (0.04, -0.006)], 6), (0, 0, 0), 56)
    for x in (-0.0075, 0.0075):
        for y in (-0.0075, 0.0075):
            b.lathe(M["navy"], [(0.0036, 0.002), (0.0036, 0.0042), (0.0005, 0.0044)], (x, y, 0), 14)
    build(b, e)
    rope = Builder("rope", None, 0)
    line = curve([(0.07, z + 0.03), (0.02, z + 0.027), (-0.05, z + 0.033), (-0.098, z + 0.037), (-0.108, z + 0.027), (-0.09, z + 0.013), (-0.04, z - 0.006), (0.02, z - 0.024), (0.07, z - 0.03)], 16)
    mid = []
    for x, w in line:
        q, m = hit(t, x, w)
        mid.append((q + m * (0.0105 - 0.011 * ease(0.03, 0.05, x)), m))
    for phase in (0, math.pi):
        strand = []
        for i, (q, m) in enumerate(mid):
            d = (mid[min(i + 1, len(mid) - 1)][0] - mid[max(i - 1, 0)][0]).normalized()
            s = d.cross(m).normalized()
            a = i * 0.85 + phase
            strand.append(tuple(q + (m * math.sin(a) + s * math.cos(a)) * 0.0037))
        rope.tube(M["rope"], strand, 0.0046, 10)
    build(rope, parent)


def mascot(arms="open"):
    materials()
    root = pivot("root", (0, 0, 0))
    body = pivot("body", (0, 0, 0), root)
    prof = curve([(r, z) for z, r in COAT], 7)

    def drape(p, a, j):
        low = max(0, (0.56 - p.z) / 0.3)
        w = 1 + low * (0.018 * math.sin(a * 5 + 0.8) + 0.01 * math.sin(a * 9 + 2)) + 0.005 * math.sin(p.z * 38 + math.sin(a * 3) * 2)
        return Vector((p.x * w, p.y * w, p.z + 0.006 * low * math.sin(a * 4)))

    v, f = rings([((0, 0, z), r, r * DEEP) for r, z in prof], 220, drape)
    coat = add("coat", mesh("coat", [(v, f[:-2], 0)], [M["coat"]]), body)
    t = tree(coat)
    s = coat.modifiers.new("t", "SOLIDIFY")
    s.thickness = 0.014
    s.offset = -1
    patch(t, -0.06, 0.53, 0.062, 0.238, 0.004, "lap", M["coat"], body, 1, 0.0, 0.009, 44)
    seam = Builder("stitches", None, 0)
    for q in (-1, 1):
        cx, cz, hw, hh = q * 0.16, 0.376, 0.092, 0.072
        patch(t, cx, cz, hw, hh, 0.007, "pocket", M["trim"], body, 1, 0.22, 0.01, 24)
        for side in ([(-0.84, 0.95), (-0.84, -0.5), (-0.66, -0.82), (0, -0.86), (0.66, -0.82), (0.84, -0.5), (0.84, 0.95)], [(-0.8, 0.78), (0, 0.78), (0.8, 0.78)]):
            path = []
            for x, z in curve(side, 14):
                a, n = hit(t, cx + x * hw, cz + z * hh)
                path.append(tuple(a + n * 0.0128))
            dashes(seam, M["navy"], path, 0.0015, 2, 2)
    hem = [tuple(Vector((v[14 * 220 + i][0], v[14 * 220 + i][1], v[14 * 220 + i][2])) * 1.0 + Vector((v[14 * 220 + i][0], v[14 * 220 + i][1], 0)).normalized() * 0.001) for i in range(220)]
    dashes(seam, M["navy"], hem + hem[:1], 0.0014, 1, 1)
    build(seam, body)
    for z in (0.605, 0.495):
        fastening(t, z, body)

    for q in (-1, 1):
        vv, ff = [], []
        sec = curve([(0.146, 0.762), (0.19, 0.792), (0.212, 0.83), (0.226, 0.839), (0.238, 0.826), (0.246, 0.798), (0.25, 0.766)], 5)
        steps = 60
        for j in range(steps + 1):
            u = j / steps
            a = math.pi / 2 + q * (0.004 + (math.pi - 0.004) * u)
            drop = 0.098 * max(0, 1 - u / 0.4) ** 1.15
            close = 0.88 + 0.12 * ease(0.0, 0.2, u)
            for r, z in sec:
                vv.append((r * math.cos(a), r * math.sin(a) * (0.94 * close), z - drop))
        m = len(sec)
        for j in range(steps):
            for i in range(m - 1):
                k = j * m + i
                ff.append((k, k + 1, k + m + 1, k + m))
        c = add("collar", mesh("collar", [(vv, ff, 0)], [M["trim"]]), body)
        sd = c.modifiers.new("t", "SOLIDIFY")
        sd.thickness = 0.014
        sd.offset = 0
        bv = c.modifiers.new("b", "BEVEL")
        bv.width = 0.005
        bv.segments = 3
        bv.limit_method = "ANGLE"
    vv, ff = blob((0, -0.165, 0.715), (0.15, 0.07, 0.1), 48, 24, lambda p, a, j: Vector((p.x * (1 - 0.35 * max(0, (0.715 - p.z) / 0.1)), p.y, p.z)))
    add("hood", mesh("hood", [(vv, ff, 0)], [M["coat"]]), body)

    pivot("ends", (0, 0, 0.8), body)
    top = pivot("head", (0, 0.012, 0.79), body)
    head(top)
    cap = pivot("cap", (0, -0.012, 0.0), top)
    cap.rotation_euler = (0.03, 0.03, 0)
    floppy(cap)

    for q, nm in ((-1, "L"), (1, "R")):
        sh = pivot("sh" + nm, (q * 0.168, 0.0, 0.692), body)
        arm(q, ARMS[arms][nm], sh, q > 0)
        hip = pivot("hip" + nm, (q * 0.112, 0.0, 0.33), body)
        leg = fuse("leg" + nm, [rings([((0, 0, 0.03), 0.092, 0.09), ((0, 0, -0.06), 0.1, 0.096), ((0, 0, -0.14), 0.094, 0.092), ((0, 0.002, -0.22), 0.083, 0.084), ((0, 0.01, -0.31), 0.088, 0.094)], 40), blob((0, 0.066, -0.276), (0.1, 0.13, 0.06), 32, 18, lambda p, a, j: Vector((p.x, p.y, max(p.z, -0.324))))], M["hide"], hip, 0.006, 8)
        fur("legfur" + nm, leg, hip, 110000, 0.0125, (0, 0.1, -0.8), M["tan"], 0.00062, 8, None, 0.14, 0.12)
    return root
