import bpy, bmesh, math, os, random, sys
import numpy as np
from mathutils import Matrix, Vector, noise

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(ROOT, ".render")
ASSETS = os.path.join(WORK, "assets")
SIZES = {"brick_wall_006": 3.0, "cobblestone_floor_08": 2.0, "herringbone_parquet": 3.4, "marble_01": 1.5, "oak_veneer_01": 1.83, "painted_brick": 1.8, "patterned_brick_wall": 2.0, "pavement_04": 3.1, "plastered_wall_02": 2.23, "roof_slates_02": 3.0}


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple([x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1.0])


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def setup(width, height, samples, look="AgX - Medium High Contrast", exposure=0.0):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences
    p.compute_device_type = "METAL"
    p.get_devices()
    for d in p.devices:
        d.use = d.type == "METAL"
    c = sc.cycles
    c.device = "GPU"
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.03
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_use_gpu = True
    c.denoising_prefilter = "FAST"
    c.max_bounces = 7
    c.diffuse_bounces = 3
    c.glossy_bounces = 4
    c.transmission_bounces = 7
    c.transparent_max_bounces = 16
    c.caustics_reflective = False
    c.caustics_refractive = False
    c.sample_clamp_indirect = 6
    c.blur_glossy = 0.6
    sc.render.use_persistent_data = True
    sc.render.resolution_x = width
    sc.render.resolution_y = height
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = look
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    return sc


def world(hdri, rotation, strength, sat=1.0, haze=None):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    n.clear()
    env = n.new("ShaderNodeTexEnvironment")
    env.image = bpy.data.images.load(os.path.join(ASSETS, hdri, hdri + "_4k.hdr"))
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value[2] = math.radians(rotation)
    co = n.new("ShaderNodeTexCoord")
    bg = n.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    out = n.new("ShaderNodeOutputWorld")
    l.new(co.outputs["Generated"], mp.inputs["Vector"])
    l.new(mp.outputs["Vector"], env.inputs["Vector"])
    if sat != 1.0:
        hs = n.new("ShaderNodeHueSaturation")
        hs.inputs["Saturation"].default_value = sat
        l.new(env.outputs["Color"], hs.inputs["Color"])
        last = hs.outputs["Color"]
        if haze:
            gc = n.new("ShaderNodeTexCoord")
            sx = n.new("ShaderNodeSeparateXYZ")
            mr = n.new("ShaderNodeMapRange")
            mr.interpolation_type = "SMOOTHSTEP"
            mr.inputs["From Min"].default_value = 0.0
            mr.inputs["From Max"].default_value = 0.3
            mr.inputs["To Min"].default_value = haze[1]
            mr.inputs["To Max"].default_value = 0.0
            mx = n.new("ShaderNodeMix")
            mx.data_type = "RGBA"
            mx.inputs[7].default_value = srgb(haze[0])
            l.new(gc.outputs["Generated"], sx.inputs[0])
            l.new(sx.outputs["Z"], mr.inputs["Value"])
            l.new(mr.outputs["Result"], mx.inputs["Factor"])
            l.new(last, mx.inputs[6])
            last = mx.outputs[2]
        l.new(last, bg.inputs["Color"])
    else:
        l.new(env.outputs["Color"], bg.inputs["Color"])
    l.new(bg.outputs["Background"], out.inputs["Surface"])
    return w


def put(bsdf, **kw):
    names = {"rough": "Roughness", "metal": "Metallic", "ior": "IOR", "trans": "Transmission Weight", "coat": "Coat Weight", "coat_rough": "Coat Roughness", "sheen": "Sheen Weight", "sheen_rough": "Sheen Roughness", "sss": "Subsurface Weight", "sss_scale": "Subsurface Scale", "emit": "Emission Strength", "spec": "Specular IOR Level", "alpha": "Alpha"}
    for k, v in kw.items():
        bsdf.inputs[names[k]].default_value = v


def base(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    return m, n, l, n["Principled BSDF"]


def plain(name, color, bump=0.0, bump_scale=60, vary=0.0, vary_scale=1.4, **kw):
    m, n, l, b = base(name)
    c = srgb(color) if isinstance(color, str) else color
    b.inputs["Base Color"].default_value = c
    put(b, **kw)
    if bump or vary:
        co = n.new("ShaderNodeTexCoord")
    if bump:
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = bump_scale
        t.inputs["Detail"].default_value = 6
        u = n.new("ShaderNodeBump")
        u.inputs["Strength"].default_value = bump
        u.inputs["Distance"].default_value = 0.01
        l.new(co.outputs["Object"], t.inputs["Vector"])
        l.new(t.outputs["Fac"], u.inputs["Height"])
        l.new(u.outputs["Normal"], b.inputs["Normal"])
    if vary:
        t = n.new("ShaderNodeTexNoise")
        t.inputs["Scale"].default_value = vary_scale
        t.inputs["Detail"].default_value = 8
        r = n.new("ShaderNodeMapRange")
        r.inputs["From Min"].default_value = 0.3
        r.inputs["From Max"].default_value = 0.7
        r.inputs["To Min"].default_value = 1 - vary
        r.inputs["To Max"].default_value = 1 + vary * 0.4
        mx = n.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        mx.blend_type = "MULTIPLY"
        mx.inputs["Factor"].default_value = 1
        mx.inputs[6].default_value = c
        l.new(co.outputs["Object"], t.inputs["Vector"])
        l.new(t.outputs["Fac"], r.inputs["Value"])
        l.new(r.outputs["Result"], mx.inputs[7])
        l.new(mx.outputs[2], b.inputs["Base Color"])
    return m


def pbr(name, folder, tint=None, value=1.0, sat=1.0, normal=1.0, rough=1.0, size=None, disp=0.0, angle=0.0, gray=0.0, **kw):
    m, n, l, b = base(name)
    put(b, **kw)
    s = 1 / (size or SIZES[folder])
    co = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (s, s, s)
    mp.inputs["Rotation"].default_value = (0, 0, angle) if not isinstance(angle, tuple) else angle
    l.new(co.outputs["Object"], mp.inputs["Vector"])

    def tex(kind, data):
        t = n.new("ShaderNodeTexImage")
        path = os.path.join(ASSETS, folder, f"{folder}_{kind}_2k.jpg")
        t.image = bpy.data.images.load(path, check_existing=True)
        if data:
            t.image.colorspace_settings.name = "Non-Color"
        t.projection = "BOX"
        t.projection_blend = 0.15
        l.new(mp.outputs["Vector"], t.inputs["Vector"])
        return t

    d = tex("diff", False)
    h = n.new("ShaderNodeHueSaturation")
    h.inputs["Value"].default_value = value
    h.inputs["Saturation"].default_value = sat
    l.new(d.outputs["Color"], h.inputs["Color"])
    col = h.outputs["Color"]
    if tint:
        mx = n.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        mx.blend_type = "MULTIPLY"
        mx.inputs["Factor"].default_value = 1
        mx.inputs[7].default_value = srgb(tint)
        l.new(col, mx.inputs[6])
        col = mx.outputs[2]
    l.new(col, b.inputs["Base Color"])
    r = tex("rough", True)
    ma = n.new("ShaderNodeMath")
    ma.operation = "MULTIPLY"
    ma.inputs[1].default_value = rough
    l.new(r.outputs["Color"], ma.inputs[0])
    l.new(ma.outputs[0], b.inputs["Roughness"])
    g = tex("disp", True)
    u = n.new("ShaderNodeBump")
    u.inputs["Strength"].default_value = normal
    u.inputs["Distance"].default_value = 0.02 if not disp else disp
    l.new(g.outputs["Color"], u.inputs["Height"])
    l.new(u.outputs["Normal"], b.inputs["Normal"])
    return m


def emitter(name, color, strength):
    m, n, l, b = base(name)
    n.remove(b)
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = srgb(color)
    e.inputs["Strength"].default_value = strength
    l.new(e.outputs[0], n["Material Output"].inputs["Surface"])
    return m


def pane(name, tint="#ffffff", reflect=1.0, rough=0.0):
    m, n, l, b = base(name)
    n.remove(b)
    f = n.new("ShaderNodeFresnel")
    f.inputs["IOR"].default_value = 1.52
    mu = n.new("ShaderNodeMath")
    mu.operation = "MULTIPLY"
    mu.inputs[1].default_value = 1.7 * reflect
    mu.use_clamp = True
    t = n.new("ShaderNodeBsdfTransparent")
    t.inputs["Color"].default_value = srgb(tint)
    g = n.new("ShaderNodeBsdfGlossy")
    g.inputs["Roughness"].default_value = rough
    mx = n.new("ShaderNodeMixShader")
    l.new(f.outputs[0], mu.inputs[0])
    l.new(mu.outputs[0], mx.inputs[0])
    l.new(t.outputs[0], mx.inputs[1])
    l.new(g.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], n["Material Output"].inputs["Surface"])
    return m


def collection(name, hidden=False):
    c = bpy.data.collections.new(name)
    if not hidden:
        bpy.context.scene.collection.children.link(c)
    return c


class Builder:
    def __init__(self, name, target=None, bevel=0.006):
        self.name, self.bevel, self.target = name, bevel, target
        self.data = {}

    def _m(self, mat, flat):
        return self.data.setdefault((mat.name, flat), [[], [], False])

    def poly(self, mat, verts, faces, flat=False, smooth=False):
        d = self._m(mat, flat if not smooth else "smooth")
        o = len(d[0])
        d[0].extend(verts)
        d[1].extend([tuple(i + o for i in f) for f in faces])

    def box(self, mat, x0, x1, y0, y1, z0, z1, flat=False):
        x0, x1 = min(x0, x1), max(x0, x1)
        y0, y1 = min(y0, y1), max(y0, y1)
        z0, z1 = min(z0, z1), max(z0, z1)
        v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        self.poly(mat, v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], flat)

    def quad(self, mat, a, b, c, d):
        self.poly(mat, [a, b, c, d], [(0, 1, 2, 3)], True)

    def profile(self, mat, pts, y0, y1, origin=(0, 0)):
        k = len(pts)
        v = [(origin[0] + p[0], y0, origin[1] + p[1]) for p in pts] + [(origin[0] + p[0], y1, origin[1] + p[1]) for p in pts]
        f = [(i, (i + 1) % k, (i + 1) % k + k, i + k) for i in range(k)]
        f += [tuple(range(k - 1, -1, -1)), tuple(range(k, 2 * k))]
        self.poly(mat, v, f, True)

    def lathe(self, mat, pts, center, seg=24, axis="z", smooth=True):
        v, f = [], []
        for r, h in pts:
            for i in range(seg):
                a = 2 * math.pi * i / seg
                if axis == "z":
                    v.append((center[0] + r * math.cos(a), center[1] + r * math.sin(a), center[2] + h))
                elif axis == "x":
                    v.append((center[0] + h, center[1] + r * math.cos(a), center[2] + r * math.sin(a)))
                else:
                    v.append((center[0] + r * math.cos(a), center[1] + h, center[2] + r * math.sin(a)))
        for j in range(len(pts) - 1):
            for i in range(seg):
                k = (i + 1) % seg
                f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
        f.append(tuple(range(seg - 1, -1, -1)))
        f.append(tuple(range((len(pts) - 1) * seg, len(pts) * seg)))
        self.poly(mat, v, f, smooth=smooth)

    def tube(self, mat, path, r, seg=10):
        v, f = [], []
        p = [Vector(q) for q in path]
        up = Vector((0, 0, 1))
        for i, q in enumerate(p):
            d = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
            s = d.cross(up)
            s = Vector((1, 0, 0)) if s.length < 1e-3 else s.normalized()
            t = s.cross(d).normalized()
            rr = r[i] if isinstance(r, (list, tuple)) else r
            for k in range(seg):
                a = 2 * math.pi * k / seg
                v.append(tuple(q + s * math.cos(a) * rr + t * math.sin(a) * rr))
        for j in range(len(p) - 1):
            for i in range(seg):
                k = (i + 1) % seg
                f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
        f.append(tuple(range(seg - 1, -1, -1)))
        f.append(tuple(range((len(p) - 1) * seg, len(p) * seg)))
        self.poly(mat, v, f, smooth=True)

    def wall(self, mat, x, y0, y1, z0, z1, holes, depth=0.22, reveal=None):
        ys = sorted({y0, y1, *[h[0] for h in holes], *[h[1] for h in holes]})
        zs = sorted({z0, z1, *[h[2] for h in holes], *[h[3] for h in holes]})
        for a, b in zip(ys, ys[1:]):
            for c, d in zip(zs, zs[1:]):
                my, mz = (a + b) / 2, (c + d) / 2
                if any(h[0] < my < h[1] and h[2] < mz < h[3] for h in holes):
                    continue
                self.quad(mat, (x, a, c), (x, b, c), (x, b, d), (x, a, d))
        rm = reveal or mat
        for a, b, c, d in holes:
            q = x - depth
            self.quad(rm, (x, a, c), (x, a, d), (q, a, d), (q, a, c))
            self.quad(rm, (x, b, c), (q, b, c), (q, b, d), (x, b, d))
            self.quad(rm, (x, a, d), (x, b, d), (q, b, d), (q, a, d))
            self.quad(rm, (x, a, c), (q, a, c), (q, b, c), (x, b, c))

    def build(self):
        out = []
        for (mname, flat), (v, f, _) in self.data.items():
            me = bpy.data.meshes.new(f"{self.name}-{mname}-{flat}")
            me.from_pydata(v, [], f)
            me.materials.append(bpy.data.materials[mname])
            me.validate()
            o = bpy.data.objects.new(me.name, me)
            (self.target or bpy.context.scene.collection).objects.link(o)
            if flat == "smooth":
                me.shade_smooth()
                me.set_sharp_from_angle(angle=math.radians(50))
            elif not flat and self.bevel:
                md = o.modifiers.new("b", "BEVEL")
                md.width = self.bevel
                md.segments = 2
                md.limit_method = "ANGLE"
                me.shade_smooth()
                w = o.modifiers.new("w", "WEIGHTED_NORMAL")
                w.keep_sharp = True
            out.append(o)
        return out


_assets = {}


def asset(folder, pick=None, skip=()):
    key = (folder, str(pick))
    if key in _assets:
        return _assets[key]
    path = os.path.join(ASSETS, folder, folder + "_2k.blend")
    with bpy.data.libraries.load(path) as (a, b):
        b.objects = [o for o in a.objects if not any(s in o for s in skip)]
    c = collection(f"src-{folder}-{pick}", True)
    for o in b.objects:
        if o and o.type == "MESH" and (pick is None or any(p in o.name for p in pick)):
            if "wdg" in o.name or "stash" in o.name:
                continue
            c.objects.link(o)
    _assets[key] = c
    return c


def place(col, loc, rot=0.0, scale=1.0, target=None, tilt=(0, 0)):
    e = bpy.data.objects.new("i-" + col.name, None)
    e.instance_type = "COLLECTION"
    e.instance_collection = col
    e.location = loc
    e.rotation_euler = (tilt[0], tilt[1], rot)
    e.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    (target or bpy.context.scene.collection).objects.link(e)
    return e


def text(body, font, size, depth, mat, loc, rot, target=None, spacing=1.0, bevel=0.0, align="CENTER"):
    cu = bpy.data.curves.new("t", "FONT")
    cu.body = body
    cu.font = bpy.data.fonts.load(font, check_existing=True)
    cu.size = size
    cu.extrude = depth
    cu.bevel_depth = bevel
    cu.bevel_resolution = 2
    cu.align_x = align
    cu.align_y = "CENTER"
    cu.space_character = spacing
    cu.materials.append(mat)
    o = bpy.data.objects.new("text", cu)
    o.location = loc
    o.rotation_euler = rot
    (target or bpy.context.scene.collection).objects.link(o)
    return o


def render(path, frame=None):
    sc = bpy.context.scene
    if frame is not None:
        sc.frame_set(frame)
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
