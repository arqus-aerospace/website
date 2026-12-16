"""v4 film: same chase, a new hand-off from the RPO to the constellation.

The camera no longer zooms straight up while staring at the ground. It cranes
down and round behind the pair until it rides along the track with the limb
ahead, then climbs away on one steady logarithmic pull, banking north-up as
the whole Earth arrives. The craft never pop: they shrink naturally and hand
over to ARQUS 0's dot, whose red orbit draws itself forward from where they
were. Nothing in the constellation switches on near the camera.
"""
import os, types, sys, math, time, bpy
from mathutils import Vector, Quaternion, Matrix

# Usage (Blender 5.3, headless):
#   blender -b -P arqus_film.py -- full  1:864  2.3  64  1   the film, 1080p 24 fps (resumable)
#   blender -b -P arqus_film.py -- bench 3,11,25 2.3 64      time a few full-quality frames
#   blender -b -P arqus_film.py -- look  1.5,3.5 2.3 32      720p stills of the chase
#   blender -b -P arqus_film.py -- tiny                      a 108p draft, our craft blurred
# Arguments after the mode: times or a frame range, the craft scale-up, samples, frame step.
# Everything it writes goes to render/ next to this script (git-ignored): the space
# textures it needs (render/space), the saved scene and the frames (render/frames).
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
P = os.path.join(HERE, "arqus_lookdev.py")
L = types.ModuleType("L"); L.__file__ = P
exec(compile(open(P, encoding="utf-8").read(), P, "exec"), L.__dict__)
L.CFG.update(SPACE_DIR=os.path.join(HERE, "render", "space"),
             EARTH_DIR=os.path.join(REPO, "public", "assets", "earth"))
argv = sys.argv[sys.argv.index("--") + 1:]
mode = argv[0] if argv else "tiny"
FPS = 20 if mode.startswith("tiny") else 24

# ── the new timeline ─────────────────────────────────────────────────────────
T_HOLD = 7.6          # the chase, unchanged
T_BEHIND = 10.6       # riding behind the pair, the limb ahead
T_FAR = 19.0          # arrived at the far view
T_DOT = (12.6, 13.8)  # ARQUS 0's dot takes over from the craft
T_RING = (16.0, 18.4) # its orbit draws once the whole Earth is in view
T_REL = 17.0          # and only then starts to fly
T_ROLL = 14.6         # the first launch (the camera is ~150 km up)
SECONDS = 36.0

_load = L.load_v1
def _load_v4():
    m = _load()
    m.CFG["FPS"] = FPS
    m.T_PULL = T_ROLL - T_HOLD
    m.T_ROLL, m.T_REL, m.SECONDS = T_ROLL, T_REL, SECONDS
    return m
L.load_v1 = _load_v4

t0 = time.time()
L.setup_scene(); cam = L.camera(); L.build_world(); L.build_earth(); L.build_craft()
A = L.A
K = float(argv[2]) if len(argv) > 2 else 2.3     # how much the craft are cheated up
MP = P.replace("arqus_lookdev.py", "arqus_models.py")
M = types.ModuleType("arqus_models"); M.__file__ = MP
exec(compile(open(MP, encoding="utf-8").read(), MP, "exec"), M.__dict__)
KT = 1.6
M.build(L, k_hero=K, k_target=KT)
bpy.context.view_layer.update()
S = L.CRAFT["S"]
base_pose = L.target_pose
def target_pose(t):
    # closes during the chase, then keeps station a little ahead and drifts
    e = A.ease(min(1.0, t / A.T_HOLD))
    loc, rot = base_pose(t)
    drift = max(0.0, t - A.T_HOLD)
    return Vector((13.5 - 2.0 * e + 0.25 * drift, 0.6 + 0.05 * drift, -0.4)), rot
L.target_pose = target_pose
_m = L._m
L._m = lambda loc, rot: _m(loc, rot) @ Matrix.Diagonal((KT, KT, KT, 1))
L.animate_chase()
root_c = A.empty("CONSTELLATION", L.EC); root_c.scale = (L.SR,) * 3
before = set(bpy.data.objects)
A.CFG["LABELS"] = True
A.build_constellation()
for ob in set(bpy.data.objects) - before:
    if ob.parent is None:
        ob.parent = root_c
print(L.space_look(sun_strength=100.0, exposure=-3.1))
sc = bpy.context.scene
NF = A.fr(SECONDS)
sc.frame_end = NF
ts = A.ts
sm = A.smooth

# ── the camera path ──────────────────────────────────────────────────────────
EC, R = L.EC, L.R
O = Vector((0.0, 0.0, 0.0))                  # the chaser
PAIR = Vector((5.5, 0.3, -0.2))              # between the two craft
FAR_DIR = Vector((0.35, -0.35, 0.87)).normalized()
FAR = EC + FAR_DIR * A.FAR_DIST["16:9"] * R


def hermite(keys, t):
    """Smooth through (t, value) keys; tangents by finite differences, flat at the ends."""
    ts_ = [k[0] for k in keys]
    if t <= ts_[0]:
        return keys[0][1]
    if t >= ts_[-1]:
        return keys[-1][1]
    i = max(j for j in range(len(keys) - 1) if ts_[j] <= t)
    (ta, a), (tb, b) = keys[i], keys[i + 1]
    def tan(j):
        if j == 0 or j == len(keys) - 1:
            return a * 0.0
        return (keys[j + 1][1] - keys[j - 1][1]) / (ts_[j + 1] - ts_[j - 1])
    h = tb - ta
    s = (t - ta) / h
    h00, h10, h01, h11 = 2*s**3 - 3*s**2 + 1, s**3 - 2*s**2 + s, -2*s**3 + 3*s**2, s**3 - s**2
    return a * h00 + tan(i) * (h10 * h) + b * h01 + tan(i + 1) * (h11 * h)


# where the camera is: distance from the chaser (log) and the direction to it
far_off = FAR - O
POS_KEYS = [
    (0.0, Vector((3.0, 0.4, 72.0))),
    (T_HOLD, Vector((3.4, 0.4, 66.5))),                  # the chase: creeping in
    (9.0, Vector((-7.0, -11.0, 34.0))),                  # crane down and round
    (T_BEHIND, Vector((-40.0, -7.0, 13.0))),             # behind the pair
    (12.0, Vector((-170.0, -20.0, 55.0))),               # falling back
]
def log_h(v):
    return math.log(v.length)
H_KEYS = [(t, log_h(v)) for t, v in POS_KEYS] + [
    (13.6, math.log(9.0e3)),
    (15.3, math.log(4.0e5)),
    (17.0, math.log(1.2e7)),
    (T_FAR, math.log(far_off.length)),
]
U_KEYS = [(t, v.normalized()) for t, v in POS_KEYS] + [
    (13.6, Vector((-0.75, -0.15, 0.65)).normalized()),
    (15.3, Vector((-0.35, -0.3, 0.9)).normalized()),
    (17.0, Vector((0.15, -0.35, 0.92)).normalized()),
    (T_FAR, far_off.normalized()),
]


def cam_pos(t):
    if t > T_FAR:
        # the far view: a slow sway round the polar axis and a slight breathing
        u = t - T_FAR; k = sm(0.0, 4.0, u)
        sway = Quaternion(Vector((0, 0, 1)), 0.10 * k * math.sin(2 * math.pi * u / 60))
        return EC + (sway @ (FAR - EC)) * (1 + 0.04 * k * math.sin(2 * math.pi * u / 41))
    h = math.exp(hermite(H_KEYS, t))
    u = hermite(U_KEYS, t).normalized()
    return O + u * h


def slerp_v(a, b, w):
    a, b = a.normalized(), b.normalized()
    if w <= 0: return a
    if w >= 1: return b
    return Quaternion().slerp(a.rotation_difference(b), w) @ a


def look_dir(t, pos):
    n = (pos - EC).normalized()                       # local up
    fwd = (Vector((1, 0, 0)) - n * n.x).normalized()  # along the track, level
    # the limb ahead: a few degrees above frame centre once the craft are gone
    dip = math.acos(min(1.0, R / (pos - EC).length))
    m = math.radians(-5.0 + 13.0 * sm(10.8, 13.4, t))
    p = dip + m
    hz = (fwd * math.cos(p) - n * math.sin(p)).normalized()
    v = Vector((0, 0, -1))
    v = slerp_v(v, PAIR - pos, sm(7.2, 9.2, t))
    v = slerp_v(v, hz, sm(9.0, 11.2, t))
    v = slerp_v(v, EC - pos, sm(14.4, 18.4, t))
    return v


def up_hint(t, pos):
    n = (pos - EC).normalized()
    u = slerp_v(Vector((0, 1, 0)), n, sm(7.6, 10.0, t))
    # bank north-up as the whole Earth comes in
    return slerp_v(u, Vector((0, 1, 0)), sm(14.6, 18.6, t))


def basis(fwd, up):
    f = fwd.normalized(); r = f.cross(up).normalized(); u = r.cross(f)
    return Matrix((r, u, -f)).transposed().to_quaternion()


frames = list(range(1, NF + 1))
locs, rots, lenses, sx = [], [], [], []
LENS_KEYS = [(0.0, math.log(100.0)), (T_HOLD, math.log(100.0)), (9.2, math.log(55.0)),
             (T_BEHIND, math.log(38.0)), (14.0, math.log(35.0)), (T_FAR, math.log(32.0))]
for f in frames:
    t = ts(f)
    pos = cam_pos(t)
    q = basis(look_dir(t, pos), up_hint(t, pos))
    # a little life in the hand-held part: sub-degree, slow
    w = sm(0.0, 1.0, t) * (1 - sm(12.0, 14.0, t))
    e = Vector((0.0021 * math.sin(t * 1.7 + 0.3), 0.0016 * math.sin(t * 2.3 + 1.1), 0.0026 * math.sin(t * 1.1 + 2.0))) * w
    q = q @ Quaternion(Vector((1, 0, 0)), e.x) @ Quaternion(Vector((0, 1, 0)), e.y) @ Quaternion(Vector((0, 0, 1)), e.z)
    locs.append(pos); rots.append(q)
    lenses.append(math.exp(hermite(LENS_KEYS, t)))
    sx.append(-0.2 * sm(15.0, T_FAR, t))
for i in range(1, len(rots)):
    if rots[i].dot(rots[i - 1]) < 0:
        rots[i] = -rots[i]
# a short gaussian over the orientations rounds off any corner
sig = 0.18 * FPS
rad = int(3 * sig)
sm_rots = []
for i in range(len(rots)):
    acc = Quaternion((0, 0, 0, 0)); wsum = 0.0
    for j in range(max(0, i - rad), min(len(rots), i + rad + 1)):
        wj = math.exp(-0.5 * ((j - i) / sig) ** 2)
        acc = Quaternion([a + wj * b for a, b in zip(acc, rots[j])]); wsum += wj
    acc.normalize(); sm_rots.append(acc)
rots = sm_rots
A.bake(cam, "location", frames, locs)
A.bake(cam, "rotation_quaternion", frames, rots)
A.bake(cam.data, "lens", frames, lenses)
A.bake(cam.data, "shift_x", frames, sx)
cam.data.dof.use_dof = False
cam.data.clip_start = 0.5

# ── the hand-off: craft → ARQUS 0 → the constellation ────────────────────────
dist = [(p - O).length for p in locs]          # metres from the chaser
far_d = far_off.length
# the craft: gone for good once they are far below a pixel
gone = A.fr(T_DOT[1] + 0.6)
for ob, s in ((S, K), (L.CRAFT["G"], KT)):
    A.bake(ob, "scale", [1, gone], [(s, s, s), (0.0, 0.0, 0.0)], linear=False)
# ARQUS 0's dot: a constant ~2 px from wherever the camera is
d0 = bpy.data.objects["ARQUS 0"]
vals = []
for f in frames:
    t = ts(f)
    k = sm(*T_DOT, t)
    vals.append((9.0 * k * min(1.0, dist[f - 1] / far_d),) * 3)
A.bake(d0, "scale", frames, vals)
# its orbit: drawn forward from the craft, as thin near the camera as far out
ring0 = bpy.data.curves["Ring 0"]
rf = list(range(A.fr(T_RING[0]) - 1, NF + 1, 2))
A.bake(ring0, "bevel_factor_end", rf, [A.smooth(*T_RING, ts(f)) for f in rf])
A.bake(ring0, "bevel_depth", rf, [3.2 * max(0.002, min(1.0, (dist[f - 1] / far_d) ** 0.55)) for f in rf])
A.key_scale_switch(bpy.data.objects["Ring 0"], A.fr(T_RING[0]))
A.key_scale_switch(bpy.data.objects["Label 0"], A.fr(T_FAR - 1.5), size=11)
# the other rings and trails are 3.2 / 2.4 km thick: thin them while the camera
# is still low, so the first launches read as threads, not ropes
thin = [max(0.15, min(1.0, (dist[f - 1] / far_d) ** 0.4)) for f in rf]
for cu in bpy.data.curves:
    if cu.name.startswith(("Ring ", "Trail ")) and cu.name != "Ring 0":
        base = cu.bevel_depth
        A.bake(cu, "bevel_depth", rf, [base * k for k in thin])

# ── render ───────────────────────────────────────────────────────────────────
sc.render.use_motion_blur = False
sc.render.image_settings.file_format = "PNG"
sc.render.use_overwrite = False; sc.render.use_placeholder = True
SP = os.path.join(HERE, "render").replace("\\", "/") + "/"
for d in ("film", "v5look", "v5s", "tiny5", "frames", "bench"):
    os.makedirs(SP + d, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=SP + "film/arqus_film_v5.blend")
if mode in ("full", "bench"):
    # the film as it ships: 1080p, every frame, our craft sharp, full look
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, 100
    sc.cycles.samples = int(argv[3]) if len(argv) > 3 else 64
    try:
        sc.cycles.use_denoising = True
    except Exception:
        pass
    # On a Mac, render on the Apple GPU (Metal); elsewhere, only when ARQUS_GPU=1.
    if sys.platform == "darwin" or os.environ.get("ARQUS_GPU") == "1":
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("METAL", "OPTIX", "CUDA", "HIP", "ONEAPI"):
            try:
                prefs.compute_device_type = kind
            except TypeError:
                continue
            prefs.get_devices()
            if any(d.type == kind for d in prefs.devices):
                for d in prefs.devices:
                    d.use = d.type == kind
                sc.cycles.device = "GPU"
                print("DEVICE GPU", kind, [d.name for d in prefs.devices if d.use], flush=True)
                break
        else:
            print("DEVICE CPU (no GPU backend found)", flush=True)
if mode == "bench":
    for t in [float(x) for x in argv[1].split(",")]:
        f = A.fr(t); sc.frame_set(f); t1 = time.time()
        sc.render.filepath = SP + f"bench/b_{f:04d}.png"
        bpy.ops.render.render(write_still=True)
        print(f"BENCH frame {f} t={t:.2f}s took {time.time() - t1:.1f}s", flush=True)
elif mode == "full":
    # resumable: existing frames are skipped, frames in progress hold a placeholder
    if len(argv) > 1 and ":" in argv[1]:
        sc.frame_start, sc.frame_end = (int(x) for x in argv[1].split(":"))
    sc.frame_step = int(argv[4]) if len(argv) > 4 else 1
    # no persistent data: keeping the scene and the Earth textures resident between
    # frames ran a 32 GB laptop out of memory
    sc.render.filepath = SP + "frames/f_"
    print("FULL frames", sc.frame_start, sc.frame_end, "step", sc.frame_step, "samples", sc.cycles.samples, flush=True)
    bpy.ops.render.render(animation=True)
if mode == "look":
    # full-detail stills of the chase: no blur, enough samples to judge the models
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1280, 720, 100
    sc.cycles.samples = int(argv[3]) if len(argv) > 3 else 32
    for t in [float(x) for x in argv[1].split(",")]:
        f = A.fr(t); sc.frame_set(f)
        sc.render.filepath = SP + f"v5look/k{K:g}_{t:05.2f}.png"
        bpy.ops.render.render(write_still=True)
if mode.startswith("tiny") or mode == "stills":
    for ob in S.children_recursive:
        ob.pass_index = 1
    bpy.context.view_layer.use_pass_object_index = True
    ng = sc.compositing_node_group
    rl = next(n for n in ng.nodes if n.bl_idname == "CompositorNodeRLayers")
    rl.layer = bpy.context.view_layer.name
    out = next(n for n in ng.nodes if n.bl_idname == "NodeGroupOutput")
    graded = out.inputs[0].links[0].from_socket
    idx = next(o for o in rl.outputs if "Index" in o.name)
    idm = ng.nodes.new("CompositorNodeIDMask")
    idm.inputs["Index"].default_value = 1
    idm.inputs["Anti-Alias"].default_value = True
    ng.links.new(idx, idm.inputs["ID value"])
    dil = ng.nodes.new("CompositorNodeDilateErode")
    dil.inputs["Size"].default_value = 3
    ng.links.new(idm.outputs["Alpha"], dil.inputs["Mask"])
    soft = ng.nodes.new("CompositorNodeBlur")
    soft.inputs["Size"].default_value = (3, 3)
    ng.links.new(dil.outputs["Mask"], soft.inputs["Image"])
    blur = ng.nodes.new("CompositorNodeBlur")
    blur.inputs["Size"].default_value = (9, 9)
    ng.links.new(graded, blur.inputs["Image"])
    mixn = ng.nodes.new("ShaderNodeMix")
    mixn.data_type = "RGBA"
    ng.links.new(soft.outputs["Image"], mixn.inputs["Factor"])
    ng.links.new(graded, mixn.inputs[6])
    ng.links.new(blur.outputs["Image"], mixn.inputs[7])
    ng.links.new(mixn.outputs[2], out.inputs[0])
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 192, 108, 100
    sc.cycles.samples = 8
if mode == "stills":
    # a contact sheet of the hand-off, a little larger
    sc.render.resolution_x, sc.render.resolution_y = 320, 180
    for t in [float(x) for x in argv[1].split(",")]:
        f = A.fr(t); sc.frame_set(f)
        sc.render.filepath = SP + f"v5s/s_{f:04d}.png"
        bpy.ops.render.render(write_still=True)
elif mode == "tiny":
    sc.frame_step = 1
    if len(argv) > 1:
        sc.frame_start, sc.frame_end = (int(x) for x in argv[1].split(":"))
    sc.render.filepath = SP + "tiny5/f_"
    bpy.ops.render.render(animation=True)
print("secs", round(time.time() - t0, 1))
