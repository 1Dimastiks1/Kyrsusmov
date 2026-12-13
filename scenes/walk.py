import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import street, shop, bear, mascot

S = street.SHOP
COUNTER = S + 10.0
EXPO = (0.95, -0.58)


def ease(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def track(keys, u):
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if u <= b:
            t = (u - a) / (b - a)
            return va + (vb - va) * t
    return keys[-1][1]


def smooth(keys, u, w=0.025):
    n = 9
    return sum(track(keys, min(1, max(0, u + w * (2 * i / (n - 1) - 1)))) for i in range(n)) / n


WALK = [(0, 8.0), (0.03, 8.0), (0.68, S + 0.4), (0.84, S + 9.05), (1, S + 9.05)]


def bear_at(u):
    y = smooth(WALK, u, 0.022)
    x = 0.75 * (1 - ease(0.02, 0.2, u)) - 1.0 * ease(0.72, 0.86, u)
    return x, y


def build():
    reset()
    world("kloofendal_48d_partly_cloudy_puresky", 0, 0.85)
    street.materials()
    shop.materials()
    street.street()
    shop.shop()
    mascot.mascot("down")
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy = 4.4
    sun.angle = math.radians(0.8)
    sun.color = srgb("#ffdfb4")[:3]
    so = bpy.data.objects.new("sun", sun)
    so.rotation_euler = (math.radians(52), 0, math.radians(-38))
    bpy.context.scene.collection.objects.link(so)
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    bpy.context.scene.collection.objects.link(cam)
    bpy.context.scene.camera = cam
    cam.data.clip_start = 0.02
    cam.data.sensor_fit = "HORIZONTAL"
    return cam


def state(cam, u, tall):
    sc = bpy.context.scene
    x, y = bear_at(u)
    d = 0.002
    v = (bear_at(min(1, u + d))[1] - bear_at(max(0, u - d))[1]) / (2 * d)
    walk = min(1, v / 22)
    r = bear.P["root"]
    r.location = (x, y, 0.1 if y > S - 1.7 else 0.0)
    if S - 1.9 < y < S - 1.6:
        r.location.z = 0.1 * (y - S + 1.9) / 0.3
    dx = (bear_at(min(1, u + d))[0] - bear_at(max(0, u - d))[0]) / (2 * d)
    r.rotation_euler = (0, 0, -math.atan2(dx, max(v, 6)) * 0.9 - 0.35 * ease(0.84, 0.9, u))
    look = 0.12 * math.sin(u * 37) * walk
    bear.pose((y - 8) / 1.25 + 0.06, walk, (-0.16 * ease(0.82, 0.9, u) - 0.05, look))
    end = ease(0.8, 0.985, u)
    inside = ease(0.62, 0.76, u)
    back = (5.4 if tall else 4.7) - 0.7 * inside
    cy = y - back
    cx = (0.25 if tall else -0.55) * (1 - ease(0.03, 0.2, u)) + 0.1 * math.sin(u * 14) * (1 - end)
    cz = (1.6 if tall else 1.42) + 0.1 * inside
    tx, ty, tz = x * 0.35, y + 9, 1.25 if tall else 0.95 + 0.3 * (1 - inside)
    ex, ey, ez = (0.16, S + 8.72, 1.5) if tall else (-0.02, S + 8.98, 1.42)
    lx, ly, lz = (0.14, COUNTER - 0.1, 1.27) if tall else (-0.04, COUNTER - 0.1, 1.23)
    cam.location = Vector((cx, cy, cz)).lerp(Vector((ex, ey, ez)), end)
    aim = Vector((tx, ty, tz)).lerp(Vector((lx, ly, lz)), end)
    q = (aim - cam.location).to_track_quat("-Z", "Y")
    cam.rotation_euler = q.to_euler()
    lens = (40 if tall else 30) - (7 if tall else 4) * inside
    cam.data.lens = lens + ((42 if tall else 36) - lens) * end
    cam.data.shift_y = (0.3 - 0.12 * end) if tall else 0
    cam.data.shift_x = (0 if tall else -0.1) * (1 - ease(0.04, 0.18, u))
    cam.data.dof.use_dof = True
    focus = y - cam.location.y
    cam.data.dof.focus_distance = focus + ((Vector((0.2, COUNTER - 0.26, 1.2)) - cam.location).length - focus) * ease(0.84, 0.93, u)
    cam.data.dof.aperture_fstop = 9 - 6.6 * ease(0.82, 0.95, u)
    bpy.data.collections["inner"].hide_render = False
    sc.view_settings.exposure = EXPO[0] + EXPO[1] * ease(0.64, 0.76, u) - 0.22 * ease(0.84, 0.97, u)


def main():
    a = sys.argv[sys.argv.index("--") + 1:]
    out, w, h, spp, total, frames = a[0], int(a[1]), int(a[2]), int(a[3]), int(a[4]), a[5]
    cam = build()
    setup(w, h, spp)
    bpy.context.scene.view_settings.look = "AgX - Medium High Contrast"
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
        bpy.context.scene.cycles.seed = f
        render(path)
        print("FRAME", f, round(time.time() - t, 1), flush=True)


main()
