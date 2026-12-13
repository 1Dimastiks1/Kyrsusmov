import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
a = sys.argv[sys.argv.index("--") + 1:]
name, mode, out, w, h, total, last = a[0], a[1], a[2], int(a[3]), int(a[4]), int(a[5]), int(a[6])
step = int(a[7]) if len(a) > 7 else 1
space = {"__file__": os.path.join(HERE, name), "__name__": "scene"}
src = open(space["__file__"]).read().rstrip()
exec(compile(src[: src.rindex("main()")], name, "exec"), space)
cam = space["build"]()
FRONT = ("src-street_lamp", "src-tree_small", "postbox", "phonebox")


def flat(mat, v):
    m = mat.copy() if mat else bpy.data.materials.new("flat")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    end = next((x for x in n if x.type == "OUTPUT_MATERIAL" and x.is_active_output), None) or n.new("ShaderNodeOutputMaterial")
    bsdf = next((x for x in n if x.type == "BSDF_PRINCIPLED"), None)
    for k in ("Surface", "Volume", "Displacement"):
        for q in list(end.inputs[k].links):
            l.remove(q)
    e = n.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = (v, v, v, 1)
    top = e.outputs[0]
    if bsdf and bsdf.inputs["Alpha"].links:
        mx = n.new("ShaderNodeMixShader")
        t = n.new("ShaderNodeBsdfTransparent")
        l.new(bsdf.inputs["Alpha"].links[0].from_socket, mx.inputs[0])
        l.new(t.outputs[0], mx.inputs[1])
        l.new(top, mx.inputs[2])
        top = mx.outputs[0]
    l.new(top, end.inputs["Surface"])
    return m


fronts = set()
for c in bpy.data.collections:
    if c.name.startswith(FRONT):
        fronts.update(o.name for o in c.all_objects)
if "bear" in space:
    root = space["bear"].P["root"]
    fronts.update(o.name for o in root.children_recursive)
made = {}
seen = {}
for o in bpy.data.objects:
    if o.type not in ("MESH", "CURVE", "FONT", "SURFACE", "META", "CURVES"):
        continue
    v = 1.0 if mode == "sky" or o.name in fronts else 0.0
    if o.data.name in seen and seen[o.data.name] != v:
        o.data = o.data.copy()
    elif o.data.name in seen:
        continue
    seen[o.data.name] = v
    mats = list(o.data.materials) or [None]
    for i, m in enumerate(mats):
        key = (m.name if m else "", v)
        if key not in made:
            made[key] = flat(m, v)
        if i < len(o.data.materials):
            o.data.materials[i] = made[key]
        else:
            o.data.materials.append(made[key])
world = bpy.data.worlds.new("void")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)
space["setup"](w, h, 24)
sc = bpy.context.scene
sc.cycles.use_denoising = False
sc.cycles.use_adaptive_sampling = False
sc.cycles.max_bounces = 0
sc.cycles.transparent_max_bounces = 24
sc.render.image_settings.color_mode = "BW"
os.makedirs(out, exist_ok=True)
for f in range(0, last + 1, step):
    path = os.path.join(out, f"{f:04d}.png")
    if os.path.exists(path):
        continue
    space["state"](cam, f / (total - 1), h > w)
    sc.world = world
    sc.view_settings.view_transform = "Raw"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0
    cam.data.dof.use_dof = False
    space["render"](path)
    print("MASK", f, flush=True)
print("FRONT", len(fronts), flush=True)
