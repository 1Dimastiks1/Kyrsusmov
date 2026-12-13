import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import street, shop, bear, mascot

out, w, h, spp, total, span = sys.argv[sys.argv.index("--") + 1:][:6]
total = int(total)
first, last, step = (int(x) for x in span.split("-"))
reset()
setup(int(w), int(h), int(spp), "AgX - Medium High Contrast", 0.1)
world("kloofendal_48d_partly_cloudy_puresky", 150, 1.0, 1.0)
sc = bpy.context.scene
sc.render.film_transparent = True
sc.render.image_settings.color_mode = "RGBA"
street.materials()
shop.materials()
root = mascot.mascot()
for name, power, color, angle in (("sun", 2.9, "#ffe9c9", (52, 0, 30)), ("fill", 0.8, "#ffe6d2", (84, 0, -22)), ("rim", 2.4, "#e4efff", (62, 0, 208))):
    light = bpy.data.lights.new(name, "SUN")
    light.energy = power
    light.color = srgb(color)[:3]
    light.angle = 0.14
    o = bpy.data.objects.new(name, light)
    o.rotation_euler = tuple(math.radians(a) for a in angle)
    sc.collection.objects.link(o)
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
sc.collection.objects.link(cam)
sc.camera = cam
cam.location = (0, -5.2, -0.15)
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.sensor_fit = "VERTICAL"
cam.data.sensor_height = 36
cam.data.lens = 36 * 5.2 / 1.56

os.makedirs(out, exist_ok=True)
P = bear.P
for i in range(first, last + 1, step):
    path = os.path.join(out, f"{i:04d}.png")
    if os.path.exists(path):
        continue
    u = i / max(1, total - 1) - 0.5
    P["head"].rotation_euler = (0.03 + 0.05 * math.sin(u * 9), 0.05 * math.sin(u * 7 + 1), -0.5 * u)
    P["shR"].rotation_euler = (0, -0.1 + 0.2 * math.sin(u * 24), 0)
    P["shL"].rotation_euler = (0, -0.06 + 0.12 * math.sin(u * 11 + 1), 0)
    P["hipL"].rotation_euler = (0.16 + 0.26 * math.sin(u * 10), 0.1, 0)
    P["hipR"].rotation_euler = (0.04 + 0.26 * math.sin(u * 10 + 2.4), -0.1, 0)
    yaw = math.pi + math.radians(-8 + 124 * u)
    lean = math.radians(4 + 5 * math.sin(u * 6 + 0.6))
    roll = math.radians(3 + 6 * math.sin(u * 6.4 - 0.5))
    root.matrix_world = Matrix.Rotation(roll, 4, "Y") @ Matrix.Rotation(lean, 4, "X") @ Matrix.Rotation(yaw, 4, "Z") @ Matrix.Translation((0, 0, -0.66))
    sc.cycles.seed = i
    render(path)
