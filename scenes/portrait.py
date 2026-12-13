import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import street, shop, bear, mascot

kind, out = sys.argv[sys.argv.index("--") + 1:][:2]
reset()
setup(1480, 1120, 200) if kind == "bear" else setup(640, 800, 220)
world("kloofendal_48d_partly_cloudy_puresky", 0, 0.9)
scene = bpy.context.scene
scene.render.film_transparent = True
scene.render.image_settings.color_mode = "RGBA"
street.materials()
shop.materials()
if kind == "bear":
    mascot.mascot()
    bear.P["head"].rotation_euler = (0.02, 0.03, 0.06)
else:
    bear.materials()
    B = bear.M
    glow = [x for x in B["amber"].node_tree.nodes if x.type == "BSDF_PRINCIPLED"][0]
    glow.inputs["Emission Strength"].default_value = 0.62
    glow.inputs["Emission Color"].default_value = srgb("#ff8a00")
    b = Builder("pot", scene.collection, 0.0)

    def curve(points, steps=10):
        out = []
        p = [points[0]] + points + [points[-1]]
        for i in range(1, len(p) - 2):
            for k in range(steps):
                t = k / steps
                out.append(tuple(0.5 * (2 * p[i][q] + (p[i + 1][q] - p[i - 1][q]) * t + (2 * p[i - 1][q] - 5 * p[i][q] + 4 * p[i + 1][q] - p[i + 2][q]) * t * t + (3 * p[i][q] - p[i - 1][q] - 3 * p[i + 1][q] + p[i + 2][q]) * t ** 3) for q in (0, 1)))
        return out + [points[-1]]

    wall = curve([(0.2, 0.0), (0.262, 0.012), (0.282, 0.06), (0.285, 0.2), (0.285, 0.36), (0.272, 0.44), (0.232, 0.49), (0.222, 0.53), (0.222, 0.56)])
    b.lathe(shop.M["clear"], wall, (0, 0, 0), 128)
    core = curve([(0.17, 0.03), (0.25, 0.038), (0.27, 0.08), (0.274, 0.2), (0.274, 0.35), (0.258, 0.42), (0.22, 0.455)])
    b.lathe(B["amber"], core + [(0.001, 0.455)], (0, 0, 0), 128)
    n, m = 288, 26
    v, f = [], []
    for j in range(m + 1):
        t = j / m
        for i in range(n):
            a = 2 * math.pi * i / n
            fold = math.sin(a * 15 + 0.6 * math.sin(a * 4)) * (0.5 + 0.5 * math.sin(a * 3 + 1))
            if t < 0.45:
                k = t / 0.45
                r = 0.001 + 0.236 * k
                z = 0.592 + 0.012 * math.sqrt(max(0, 1 - k * k)) - 0.004 * k
            else:
                k = (t - 0.45) / 0.55
                if k < 0.2:
                    r, z = 0.237 + 0.002 * math.sin(k * 15), 0.588 - k / 0.2 * 0.05
                else:
                    q = (k - 0.2) / 0.8
                    r = 0.236 + 0.098 * q ** 0.8 + 0.02 * fold * q
                    z = 0.538 - 0.085 * q ** 1.25 + 0.012 * fold * q
            v.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(m):
        for i in range(n):
            k = (i + 1) % n
            f.append((j * n + i, (j + 1) * n + i, (j + 1) * n + k, j * n + k))
    red = plain("red", "#96101c", rough=0.85, sheen=0.4, bump=0.35, bump_scale=420)
    b.poly(red, v, f, smooth=True)
    for z in (0.534, 0.546):
        ring = [(0.243 * math.cos(2 * math.pi * i / 96), 0.243 * math.sin(2 * math.pi * i / 96), z) for i in range(97)]
        b.tube(B["gold"] if "gold" in B else street.M["gold"], ring, 0.0062, 12)
    for mat, half, z0, z1, off in ((street.M["gold"], 0.74, 0.095, 0.375, 0.001), (shop.M["label"], 0.715, 0.102, 0.368, 0.0022)):
        v, f = [], []
        for i in range(49):
            a = -math.pi / 2 + (i / 48 - 0.5) * 2 * half
            v += [((0.2855 + off) * math.cos(a), (0.2855 + off) * math.sin(a), z0), ((0.2855 + off) * math.cos(a), (0.2855 + off) * math.sin(a), z1)]
        for i in range(48):
            f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
        b.poly(mat, v, f, smooth=True)
    b.build()
turn = 150 if kind == "bear" else -30
for name, power, color, angle in (("sun", 3.6, "#ffe2ba", (50, 0, turn)), ("rim", 2.2, "#cfe4ff", (58, 0, turn + 170)), ("fill", 1.6 if kind == "bear" else 0, "#ffe6cf", (88, 0, turn + 24))):
    light = bpy.data.lights.new(name, "SUN")
    light.energy = power
    light.color = srgb(color)[:3]
    light.angle = 0.12
    o = bpy.data.objects.new(name, light)
    o.rotation_euler = tuple(math.radians(a) for a in angle)
    scene.collection.objects.link(o)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (0.5, 5.0, 0.95) if kind == "bear" else (0.0, -2.9, 0.75)
cam.rotation_euler = (Vector((0, 0, 0.825 if kind == "bear" else 0.34)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.sensor_fit = "VERTICAL" if kind == "bear" else "AUTO"
cam.data.sensor_height = 36
cam.data.lens = 190 if kind == "bear" else 112
render(out)
