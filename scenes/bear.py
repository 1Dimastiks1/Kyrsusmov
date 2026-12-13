from common import *
from street import M

P = {}


def materials():
    m, n, l, b = base("wool")
    co = n.new("ShaderNodeTexCoord")
    a = n.new("ShaderNodeTexNoise")
    a.inputs["Scale"].default_value = 240
    a.inputs["Detail"].default_value = 3
    w = n.new("ShaderNodeTexNoise")
    w.inputs["Scale"].default_value = 9
    w.inputs["Detail"].default_value = 5
    r = n.new("ShaderNodeMix")
    r.data_type = "RGBA"
    r.inputs[6].default_value = srgb("#0f3a2c")
    r.inputs[7].default_value = srgb("#1f6a4e")
    ad = n.new("ShaderNodeMath")
    ad.operation = "MULTIPLY_ADD"
    ad.inputs[1].default_value = 0.6
    u = n.new("ShaderNodeBump")
    u.inputs["Strength"].default_value = 0.75
    u.inputs["Distance"].default_value = 0.006
    l.new(co.outputs["Object"], a.inputs["Vector"])
    l.new(co.outputs["Object"], w.inputs["Vector"])
    l.new(a.outputs["Fac"], ad.inputs[0])
    l.new(w.outputs["Fac"], ad.inputs[2])
    l.new(a.outputs["Fac"], r.inputs["Factor"])
    l.new(r.outputs[2], b.inputs["Base Color"])
    l.new(ad.outputs[0], u.inputs["Height"])
    l.new(u.outputs["Normal"], b.inputs["Normal"])
    put(b, rough=0.95, sheen=0.16, sheen_rough=0.4)
    M["wool"] = m
    m, n, l, b = base("scarf")
    b.inputs["Base Color"].default_value = srgb("#f3e6cb")
    put(b, rough=0.95, sheen=0.3, sheen_rough=0.4)
    co = n.new("ShaderNodeTexCoord")
    w = n.new("ShaderNodeTexWave")
    w.bands_direction = "DIAGONAL"
    w.inputs["Scale"].default_value = 46
    w.inputs["Distortion"].default_value = 1.2
    u = n.new("ShaderNodeBump")
    u.inputs["Strength"].default_value = 0.8
    u.inputs["Distance"].default_value = 0.004
    l.new(co.outputs["Object"], w.inputs["Vector"])
    l.new(w.outputs["Fac"], u.inputs["Height"])
    l.new(u.outputs["Normal"], b.inputs["Normal"])
    M["scarf"] = m
    M["amber"] = plain("amber", "#ffab1c", rough=0.08, sss=0.6, sss_scale=0.05, coat=1.0)
    e = [x for x in M["amber"].node_tree.nodes if x.type == "BSDF_PRINCIPLED"][0]
    e.inputs["Emission Color"].default_value = srgb("#ff9a10")
    e.inputs["Emission Strength"].default_value = 0.3
    M["skin"] = plain("skin", "#b07a3c", rough=0.9)
    M["nose"] = plain("nose", "#120d0c", rough=0.25, coat=0.6)
    M["toggle"] = M["walnut"]
    m = bpy.data.materials.new("fur")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.remove(n["Principled BSDF"])
    h = n.new("ShaderNodeBsdfHairPrincipled")
    h.parametrization = "MELANIN"
    h.inputs["Melanin"].default_value = 0.17
    h.inputs["Melanin Redness"].default_value = 0.62
    h.inputs["Roughness"].default_value = 0.32
    h.inputs["Radial Roughness"].default_value = 0.45
    h.inputs["Random Color"].default_value = 0.35
    l.new(h.outputs[0], n["Material Output"].inputs["Surface"])
    M["fur"] = m
    m2 = m.copy()
    m2.name = "furlight"
    [x for x in m2.node_tree.nodes if x.type == "BSDF_HAIR_PRINCIPLED"][0].inputs["Melanin"].default_value = 0.07
    M["furlight"] = m2


def pivot(name, loc, parent=None):
    e = bpy.data.objects.new(name, None)
    e.location = loc
    bpy.context.scene.collection.objects.link(e)
    e.parent = parent
    P[name] = e
    return e


def add(name, me, parent, sub=0):
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    if sub:
        s = o.modifiers.new("s", "SUBSURF")
        s.levels = s.render_levels = sub
    return o


def rings(sections, seg=40, shape=None):
    v, f = [], []
    for j, (c, rx, ry) in enumerate(sections):
        for i in range(seg):
            a = 2 * math.pi * i / seg
            p = Vector((c[0] + rx * math.cos(a), c[1] + ry * math.sin(a), c[2]))
            if shape:
                p = shape(p, a, j)
            v.append(tuple(p))
    for j in range(len(sections) - 1):
        for i in range(seg):
            k = (i + 1) % seg
            f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    f.append(tuple(range(seg - 1, -1, -1)))
    f.append(tuple(range((len(sections) - 1) * seg, len(sections) * seg)))
    return v, f


def mesh(name, parts, mats):
    v, f, idx = [], [], []
    for (vv, ff, k) in parts:
        o = len(v)
        v += vv
        f += [tuple(i + o for i in q) for q in ff]
        idx += [k] * len(ff)
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    for m in mats:
        me.materials.append(m)
    me.polygons.foreach_set("material_index", idx)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    return me


def blob(c, r, seg=28, rows=16, warp=None):
    s = []
    for j in range(rows + 1):
        t = math.pi * j / rows
        k = max(0.002, math.sin(t))
        s.append(((c[0], c[1], c[2] - r[2] * math.cos(t)), r[0] * k, r[1] * k))
    return rings(s, seg, warp)


def fur(name, src, parent, count, length, comb, mat, radius=0.0011, seed=1, keep=None, curl=0.25, clump=0.35):
    rng = np.random.default_rng(seed)
    me = src.data
    me.calc_loop_triangles()
    co = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("co", co)
    co = co.reshape(-1, 3)
    no = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get("normal", no)
    no = no.reshape(-1, 3)
    tr = np.empty(len(me.loop_triangles) * 3, dtype=np.int32)
    me.loop_triangles.foreach_get("vertices", tr)
    tr = tr.reshape(-1, 3)
    a, b, c = co[tr[:, 0]], co[tr[:, 1]], co[tr[:, 2]]
    ar = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    pick = rng.choice(len(tr), count, p=ar / ar.sum())
    u, w = rng.random(count), rng.random(count)
    q = u + w > 1
    u[q], w[q] = 1 - u[q], 1 - w[q]
    t = tr[pick]
    pos = co[t[:, 0]] * (1 - u - w)[:, None] + co[t[:, 1]] * u[:, None] + co[t[:, 2]] * w[:, None]
    nor = no[t[:, 0]] * (1 - u - w)[:, None] + no[t[:, 1]] * u[:, None] + no[t[:, 2]] * w[:, None]
    nor /= np.linalg.norm(nor, axis=1)[:, None] + 1e-9
    if keep is not None:
        k = keep(pos)
        pos, nor = pos[k], nor[k]
    n = len(pos)
    g = np.array(comb, dtype=float)
    tang = g[None] - (nor @ g)[:, None] * nor
    cell = np.floor(pos * 55).astype(int)
    h = np.sin(cell[:, 0] * 127.1 + cell[:, 1] * 311.7 + cell[:, 2] * 74.7) * 43758.5
    h2 = np.sin(cell[:, 0] * 269.5 + cell[:, 1] * 183.3 + cell[:, 2] * 246.1) * 28001.8
    h3 = np.sin(cell[:, 0] * 113.5 + cell[:, 1] * 271.9 + cell[:, 2] * 124.6) * 17231.1
    cl = np.stack([h - np.floor(h), h2 - np.floor(h2), h3 - np.floor(h3)], 1) - 0.5
    L = length * rng.uniform(0.65, 1.15, n)[:, None]
    k = 6
    pts = np.empty((n, k, 3))
    j = rng.normal(0, 1, (n, 3)) * curl
    for i in range(k):
        s = i / (k - 1)
        pts[:, i] = pos + L * (nor * (s * 0.75 - 0.3 * s * s) + tang * (0.9 * s * s) + cl * clump * s * s + j * 0.35 * s * s)
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", pts.astype(np.float32).ravel())
    rad = np.tile(np.array([1, 0.95, 0.85, 0.7, 0.45, 0.12]) * radius, n)
    at = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    at.data.foreach_set("value", rad.astype(np.float32))
    cu.materials.append(mat)
    o = bpy.data.objects.new(name, cu)
    bpy.context.scene.collection.objects.link(o)
    o.parent = parent
    return o


def pose(phase, walk, look=(0.0, 0.0)):
    a = phase * 2 * math.pi
    s = math.sin(a)
    P["hipL"].rotation_euler = (0.52 * s * walk, 0, 0)
    P["hipR"].rotation_euler = (-0.52 * s * walk, 0, 0)
    P["hipL"].location.z = 0.33 + max(0, math.cos(a)) * 0.022 * walk
    P["hipR"].location.z = 0.33 + max(0, -math.cos(a)) * 0.022 * walk
    P["body"].location = (0.016 * math.cos(a) * walk, 0, (0.012 * math.cos(2 * a) - 0.012) * walk)
    P["body"].rotation_euler = (-0.035 * walk, 0.055 * math.cos(a) * walk, 0.07 * s * walk)
    P["shL"].rotation_euler = (-0.5 * s * walk, 0.1, 0)
    P["shR"].rotation_euler = (0.5 * s * walk, -0.1, 0)
    P["ends"].rotation_euler = (-0.07 - 0.06 * math.cos(2 * a) * walk, 0.05 * math.sin(a) * walk, 0.25)
    P["head"].rotation_euler = (look[0] + 0.02 * math.sin(2 * a) * walk, -0.03 * math.cos(a) * walk, look[1] - 0.05 * s * walk)
