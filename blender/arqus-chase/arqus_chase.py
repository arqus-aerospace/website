"""
Arqus — "Chase" hero film, built in Blender from code.

ARQUS 0 closes on an unidentified satellite above the Earth's limb, dazzles its
optics with a laser, jams it with its EW array, and is named; the camera then
pulls back to the whole Earth, where ARQUS 1-49 launch one by one onto highly
elliptical orbits, each drawing a red ring. A Blender port of the WebGL opening
on arqusaerospace.com/mirror (components/ui/orbit-theatre.tsx + orbit-craft.ts).

Works headless (`blender -b -P arqus_chase.py`) or step by step through the
Blender MCP: load this file as a module once, then call the steps.

    import sys, types, bpy
    src = bpy.data.texts["arqus_chase.py"].as_string()   # or open(PATH).read()
    mod = types.ModuleType("arqus_chase"); exec(src, mod.__dict__)
    sys.modules["arqus_chase"] = mod
    # later calls:  import arqus_chase as A; A.setup_scene(); A.build_world(); ...

Tested on Blender 5.3; written to also run on 4.2+.

Scale is cheated, as it is on the website: the Earth is 1000 units across its
radius (1 unit ≈ 6.4 km), the spacecraft about 1.2 units long (≈ 8 km), so they
read on screen next to a real-sized planet. The pull-back hides the cheat.
"""

import math
import bpy
import bmesh
from mathutils import Matrix, Quaternion, Vector

# ── knobs ────────────────────────────────────────────────────────────────────

CFG = {
    "ASPECT": "16:9",        # "16:9" (desktop hero) or "9:16" (phone)
    "WIDTH": 1920,           # long side in px; the short side follows ASPECT
    "FPS": 24,
    "ENGINE": "CYCLES",      # "CYCLES" for finals, "EEVEE" for fast previews
    "SAMPLES": 96,
    # Folder with earth_day_*.jpg, earth_night_*.jpg and
    # earth_bump_roughness_clouds_*.jpg (r bump, g roughness, b clouds), as in
    # the website's public/assets/earth. Empty: a plain procedural Earth.
    # For close-ups, NASA Blue Marble at 8K-21K looks much better (public domain).
    "TEXTURE_DIR": "",
    "FONT_PATH": "",         # Inter SemiBold .ttf/.otf; empty: Blender's font
    "CALLOUTS": True,        # UNIDENTIFIED / LASER · DAZZLE / EW · JAM / ARQUS 0
    "LABELS": True,          # ARQUS n beside every satellite
    # Where on Earth the chase happens (under the craft), degrees
    "CHASE_LAT": 46.0,
    "CHASE_LON": 8.0,
    "OUTPUT": "//render/arqus_chase_",
}

# ── constants ────────────────────────────────────────────────────────────────

R = 1000.0                   # Earth radius in scene units
RE_KM = 6378.137
MU = 398600.4418             # km^3 / s^2
TIMELAPSE = 2000.0           # orbit seconds per film second

N_SATS = 50
T_HOLD = 7.6                 # the chase
T_PULL = 3.6                 # the pull-back
T_REL = T_HOLD + 0.6 * T_PULL   # ARQUS 0 starts to fly once the craft have shrunk away
T_ROLL = T_HOLD + T_PULL     # the first launch
ROLL_S = 17.16               # 50 launches, evenly spaced
LAUNCH_S = 2.4               # pad to perigee
RING_S = 1.8                 # a ring closing
SECONDS = 34.0               # until the last ring has closed

HERO_PERI_KM = 700.0
HERO_APO_KM = 36000.0
FAR_DIST = {"16:9": 17.0, "9:16": 22.0}   # Earth radii, the final view
LENS_SHIFT = {"16:9": (-0.2, 0.0), "9:16": (0.0, -0.16)}   # keeps the copy's side clear


def srgb(c):
    """sRGB 0-255 → linear 0-1."""
    def f(v):
        v /= 255.0
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(f(v) for v in c)


BONE = srgb((225, 224, 204))
RED = srgb((255, 48, 32))
RING_RED = srgb((242, 41, 31))
WHITE = (1.0, 1.0, 1.0)
AMBER = srgb((255, 190, 110))

# The Sun: from the camera's side and above, so the craft are front-lit and the
# ground under the chase is in day. Unit vector toward the Sun.
SUN_DIR = Vector((0.25, -0.75, 0.6)).normalized()

# ── small helpers ────────────────────────────────────────────────────────────


def wide():
    return CFG["ASPECT"] == "16:9"


def fr(t):
    """Seconds → frame."""
    return 1 + int(round(t * CFG["FPS"]))


def ts(f):
    return (f - 1) / CFG["FPS"]


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def ease(s):
    s = max(0.0, min(1.0, s))
    return 4 * s * s * s if s < 0.5 else 1 - (-2 * s + 2) ** 3 / 2


def coll():
    c = bpy.data.collections.get("Arqus")
    if c is None:
        c = bpy.data.collections.new("Arqus")
        bpy.context.scene.collection.children.link(c)
    return c


def add_obj(name, data=None):
    ob = bpy.data.objects.new(name, data)
    coll().objects.link(ob)
    return ob


def empty(name, loc=(0, 0, 0), parent=None):
    ob = add_obj(name)
    ob.empty_display_size = 0.2
    ob.location = loc
    if parent:
        ob.parent = parent
    return ob


def mesh_obj(name, build, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, smooth_shade=False):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    build(bm)
    bm.to_mesh(me)
    bm.free()
    if smooth_shade:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(mat)
    ob = add_obj(name, me)
    ob.location = loc
    ob.rotation_euler = rot
    if parent:
        ob.parent = parent
    return ob


# geometry builders: each returns a function of a bmesh

def g_box(sx, sy, sz, at=(0, 0, 0)):
    def b(bm):
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(at) @ Matrix.Diagonal((sx, sy, sz, 1.0)))
    return b


def _axis(axis):
    if axis == "X":
        return Matrix.Rotation(math.pi / 2, 4, "Y")    # +Z → +X
    if axis == "Y":
        return Matrix.Rotation(-math.pi / 2, 4, "X")   # +Z → +Y
    return Matrix.Identity(4)


def g_cyl(r_back, r_front, depth, axis="Z", seg=24, at=(0, 0, 0)):
    """A cylinder or cone along an axis; r_front is the radius at the + end."""
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg,
                              radius1=r_back, radius2=r_front, depth=depth,
                              matrix=Matrix.Translation(at) @ _axis(axis))
    return b


def g_sphere(r, u=32, v=16):
    def b(bm):
        bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=r)
    return b


def g_ico(r, sub=2):
    def b(bm):
        bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    return b


def g_torus(major, minor, seg=64, ring=8):
    """A torus round +Z."""
    def b(bm):
        verts = []
        for i in range(seg):
            a = 2 * math.pi * i / seg
            ca, sa = math.cos(a), math.sin(a)
            row = []
            for j in range(ring):
                c = 2 * math.pi * j / ring
                r = major + minor * math.cos(c)
                row.append(bm.verts.new((r * ca, r * sa, minor * math.sin(c))))
            verts.append(row)
        for i in range(seg):
            for j in range(ring):
                bm.faces.new((verts[i][j], verts[(i + 1) % seg][j],
                              verts[(i + 1) % seg][(j + 1) % ring], verts[i][(j + 1) % ring]))
    return b


def g_lathe(profile, seg=32):
    """A surface of revolution round +Z from (radius, height) pairs."""
    def b(bm):
        rows = []
        for (r, z) in profile:
            rows.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg),
                                       r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
        for i in range(len(rows) - 1):
            for k in range(seg):
                bm.faces.new((rows[i][k], rows[i][(k + 1) % seg], rows[i + 1][(k + 1) % seg], rows[i + 1][k]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    return b


# ── materials ────────────────────────────────────────────────────────────────


def _new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def _blended(m):
    for attr, val in (("blend_method", "BLEND"), ("surface_render_method", "BLENDED"), ("shadow_method", "NONE")):
        try:
            setattr(m, attr, val)
        except Exception:
            pass


def _input(node, *names):
    for n in names:
        if n in node.inputs:
            return node.inputs[n]
    raise KeyError(names)


def mat_surface(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0):
    m, nt, out = _new_mat(name)
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.name = "BSDF"
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    if emit:
        _input(p, "Emission Color", "Emission").default_value = (*emit, 1)
        _input(p, "Emission Strength").default_value = strength
    nt.links.new(p.outputs[0], out.inputs[0])
    return m


def mat_cells(name, cell, line):
    """Solar cells: a dark grid with bright lines (a brick texture with no offset)."""
    m = mat_surface(name, cell, 0.35, 0.45)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.0
    br.squash = 1.0
    br.inputs["Color1"].default_value = (*cell, 1)
    br.inputs["Color2"].default_value = (*cell, 1)
    br.inputs["Mortar"].default_value = (*line, 1)
    br.inputs["Scale"].default_value = 9.0
    br.inputs["Mortar Size"].default_value = 0.025
    br.inputs["Brick Width"].default_value = 0.5
    br.inputs["Row Height"].default_value = 0.5
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], nt.nodes["BSDF"].inputs["Base Color"])
    return m


def mat_glow(name, color, strength=1.0, alpha=1.0):
    """Emission over transparency; strength and alpha are what get animated."""
    m, nt, out = _new_mat(name)
    em = nt.nodes.new("ShaderNodeEmission")
    em.name = "EMIT"
    em.inputs["Color"].default_value = (*color, 1)
    em.inputs["Strength"].default_value = strength
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.name = "MIX"
    mix.inputs[0].default_value = alpha
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    _blended(m)
    return m


def key_glow(m, f, strength=None, alpha=None):
    nt = m.node_tree
    if strength is not None:
        s = nt.nodes["EMIT"].inputs["Strength"]
        s.default_value = strength
        s.keyframe_insert("default_value", frame=f)
    if alpha is not None:
        a = nt.nodes["MIX"].inputs[0]
        a.default_value = alpha
        a.keyframe_insert("default_value", frame=f)


def key_surface_emit(m, f, strength):
    s = _input(m.node_tree.nodes["BSDF"], "Emission Strength")
    s.default_value = strength
    s.keyframe_insert("default_value", frame=f)


def no_shadow(ob):
    for attr in ("visible_shadow",):
        try:
            setattr(ob, attr, False)
        except Exception:
            pass


# ── fast keyframe baking (4.x legacy actions and 5.x slotted actions) ───────


def _fcurves(id_data):
    act = id_data.animation_data.action
    try:
        return act.fcurves
    except AttributeError:
        slot = id_data.animation_data.action_slot
        return act.layers[0].strips[0].channelbag(slot).fcurves


def bake(ob, path, frames, values, linear=True):
    """Writes a whole channel at once: values are tuples (one per array index)."""
    n = len(values[0]) if isinstance(values[0], (tuple, list, Vector, Quaternion)) else 1
    vals = [tuple(v) if n > 1 else (v,) for v in values]
    # create the channels the normal way, then overwrite them in bulk
    setattr(ob, path, vals[0] if n > 1 else vals[0][0])
    ob.keyframe_insert(path, frame=frames[0])
    fcs = [fc for fc in _fcurves(ob) if fc.data_path == path]
    for fc in fcs:
        i = fc.array_index
        fc.keyframe_points.clear()
        fc.keyframe_points.add(len(frames))
        co = []
        for f, v in zip(frames, vals):
            co += [f, v[i]]
        fc.keyframe_points.foreach_set("co", co)
        interp = bpy.types.Keyframe.bl_rna.properties["interpolation"].enum_items["LINEAR" if linear else "CONSTANT"].value
        fc.keyframe_points.foreach_set("interpolation", [interp] * len(frames))
        fc.update()


def key_scale_switch(ob, on_at, off_at=None, size=1.0):
    """Scale 0 → size at on_at (and back to 0 at off_at), stepped."""
    frames, vals = [1], [(0.0, 0.0, 0.0)]
    if on_at > 1:
        frames.append(on_at)
        vals.append((size, size, size))
    else:
        vals[0] = (size, size, size)
    if off_at:
        frames.append(off_at)
        vals.append((0.0, 0.0, 0.0))
    bake(ob, "scale", frames, vals, linear=False)


# ── orbits ───────────────────────────────────────────────────────────────────


def kepler_E(M, e):
    E = M if e < 0.8 else math.pi
    for _ in range(8):
        E -= (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    return E


def frac(x):
    return x - math.floor(x)


class Orbit:
    """An ellipse round the Earth. P points to perigee, Q along the motion there."""

    def __init__(self, peri_km, apo_km, P, Q):
        self.rp = 1 + peri_km / RE_KM
        self.ra = 1 + apo_km / RE_KM
        self.a = (self.rp + self.ra) / 2
        self.e = (self.ra - self.rp) / (self.ra + self.rp)
        self.n = math.sqrt(MU / (self.a * RE_KM) ** 3)   # rad/s
        self.P, self.Q = P.normalized(), Q.normalized()

    @classmethod
    def from_elements(cls, peri_km, apo_km, inc, raan, argp):
        rot = (Matrix.Rotation(math.radians(raan), 3, "Z") @ Matrix.Rotation(math.radians(inc), 3, "X")
               @ Matrix.Rotation(math.radians(argp), 3, "Z"))
        return cls(peri_km, apo_km, rot @ Vector((1, 0, 0)), rot @ Vector((0, 1, 0)))

    def at_E(self, E):
        x = self.a * (math.cos(E) - self.e)
        y = self.a * math.sqrt(1 - self.e * self.e) * math.sin(E)
        return (self.P * x + self.Q * y) * R

    def at_time(self, dt):
        """Position dt film-seconds after perigee."""
        M = (self.n * dt * TIMELAPSE) % (2 * math.pi)
        return self.at_E(kepler_E(M, self.e))


def make_orbits():
    """ARQUS 0, the hero, with its perigee straight up (+Z) at the chase and
    moving along +X; then 49 more, spread like the website's: nodes by the
    golden angle, the rest by low-discrepancy sequences, every fifth retrograde."""
    out = [Orbit(HERO_PERI_KM, HERO_APO_KM, Vector((0, 0, 1)), Vector((1, 0, 0)))]
    for i in range(1, N_SATS):
        out.append(Orbit.from_elements(
            600 + 900 * frac(i * 0.7548776662),
            28000 + 14000 * frac(i * 0.5698402910),
            100 + 20 * frac(i * 0.381966) if i % 5 == 4 else 45 + 35 * frac(i * 0.618034),
            (i * 137.50776) % 360,
            360 * frac(i * 0.2763932),
        ))
    return out


ORBITS = make_orbits()
CP = ORBITS[0].at_E(0.0)            # the chase point: ARQUS 0 at perigee


def W(x, y, z):
    """The website's chase-rig coordinates (x along the track, y up, z toward
    the camera) → world."""
    return CP + Vector((x, -z, y))


def launch_time(rank):
    return T_ROLL + ROLL_S * rank / N_SATS


# ── 1. scene ─────────────────────────────────────────────────────────────────


def setup_scene():
    """Empties the file and sets frame range, resolution, engine, colour."""
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for block in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights,
                  bpy.data.cameras, bpy.data.actions):
        for item in list(block):
            if item.users == 0:
                block.remove(item)
    sc = bpy.context.scene
    sc.render.fps = CFG["FPS"]
    sc.frame_start = 1
    sc.frame_end = fr(SECONDS)
    long_side = CFG["WIDTH"]
    short = int(round(long_side * 9 / 16 / 2)) * 2
    sc.render.resolution_x, sc.render.resolution_y = (long_side, short) if wide() else (short, long_side)
    sc.render.resolution_percentage = 100
    set_engine(CFG["ENGINE"])
    sc.render.use_motion_blur = True
    for vt, look in (("AgX", "AgX - Medium High Contrast"), ("AgX", "Medium High Contrast"), ("Filmic", "Medium High Contrast")):
        try:
            sc.view_settings.view_transform = vt
            sc.view_settings.look = look
            break
        except Exception:
            continue
    sc.render.image_settings.file_format = "PNG"
    sc.render.filepath = CFG["OUTPUT"]
    coll()
    return f"scene ready: {sc.render.resolution_x}x{sc.render.resolution_y}, frames 1-{sc.frame_end}"


def set_engine(name):
    sc = bpy.context.scene
    if name == "EEVEE":
        for e in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
            try:
                sc.render.engine = e
                return
            except TypeError:
                continue
    sc.render.engine = "CYCLES"
    sc.cycles.samples = CFG["SAMPLES"]
    sc.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA", "METAL", "HIP", "ONEAPI"):
            try:
                prefs.compute_device_type = kind
                prefs.get_devices()
                if any(d.type == kind for d in prefs.devices):
                    for d in prefs.devices:
                        d.use = True
                    sc.cycles.device = "GPU"
                    break
            except TypeError:
                continue
    except Exception:
        pass


# ── 2. world: stars, Sun, glare ──────────────────────────────────────────────


def build_world():
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vo = nt.nodes.new("ShaderNodeTexVoronoi")
    vo.inputs["Scale"].default_value = 900.0
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.0
    mr.inputs["From Max"].default_value = 0.045
    mr.inputs["To Min"].default_value = 0.35
    mr.inputs["To Max"].default_value = 0.0
    nt.links.new(tc.outputs["Generated"], vo.inputs["Vector"])
    nt.links.new(vo.outputs["Distance"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], bg.inputs["Strength"])
    bg.inputs["Color"].default_value = (1, 1, 1, 1)
    nt.links.new(bg.outputs[0], out.inputs[0])
    try:   # the stars light nothing
        w.cycles_visibility.diffuse = False
        w.cycles_visibility.glossy = False
    except Exception:
        pass

    sun = bpy.data.lights.new("Sun", "SUN")
    sun.energy = 4.5
    sun.angle = math.radians(0.53)
    sun.color = srgb((255, 236, 214))
    ob = add_obj("Sun", sun)
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = SUN_DIR.to_track_quat("Z", "Y")   # a sun shines along its -Z
    setup_compositor()
    return "world, Sun and glare ready"


def setup_compositor():
    """A soft glow on everything bright (beam, glints, labels), as the site's bloom."""
    sc = bpy.context.scene
    try:
        if hasattr(sc, "compositing_node_group"):        # 5.x: compositing is a node group
            ng = bpy.data.node_groups.new("Arqus Comp", "CompositorNodeTree")
            sc.compositing_node_group = ng
            ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
            rl = ng.nodes.new("CompositorNodeRLayers")
            gl = ng.nodes.new("CompositorNodeGlare")
            out = ng.nodes.new("NodeGroupOutput")
            for key, val in (("Type", "Fog Glow"), ("Threshold", 1.0), ("Size", 0.6), ("Strength", 0.7)):
                if key in gl.inputs:
                    try:
                        gl.inputs[key].default_value = val
                    except Exception:
                        pass
            try:
                gl.glare_type = "FOG_GLOW"
            except Exception:
                pass
            ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
            ng.links.new(gl.outputs["Image"], out.inputs[0])
        else:                                            # 4.x
            sc.use_nodes = True
            nt = sc.node_tree
            nt.nodes.clear()
            rl = nt.nodes.new("CompositorNodeRLayers")
            gl = nt.nodes.new("CompositorNodeGlare")
            gl.glare_type = "FOG_GLOW"
            gl.threshold = 1.0
            gl.size = 7
            comp = nt.nodes.new("CompositorNodeComposite")
            nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
            nt.links.new(gl.outputs["Image"], comp.inputs["Image"])
    except Exception as exc:   # not fatal: render without the glow
        print("compositor skipped:", exc)


# ── 3. the Earth ─────────────────────────────────────────────────────────────


def _image(nt, stem, color=True):
    import glob
    import os
    d = CFG["TEXTURE_DIR"]
    if not d:
        return None
    hits = sorted(glob.glob(os.path.join(bpy.path.abspath(d), stem + "*")))
    if not hits:
        return None
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = bpy.data.images.load(hits[-1], check_existing=True)
    node.interpolation = "Cubic"
    if not color:
        node.image.colorspace_settings.name = "Non-Color"
    return node


def _equirect_uv(nt):
    """Equirectangular UVs from the object-space direction, so latitude and
    longitude mean what they say: lon 0 on +X, east toward +Y, north on +Z."""
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nrm = nt.nodes.new("ShaderNodeVectorMath")
    nrm.operation = "NORMALIZE"
    nt.links.new(tc.outputs["Object"], nrm.inputs[0])
    xyz = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(nrm.outputs["Vector"], xyz.inputs[0])

    def math_node(op, a=None, b=None, va=None, vb=None):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = op
        if a is not None:
            nt.links.new(a, n.inputs[0])
        else:
            n.inputs[0].default_value = va
        if b is not None:
            nt.links.new(b, n.inputs[1])
        elif vb is not None:
            n.inputs[1].default_value = vb
        return n.outputs[0]
    lon = math_node("ARCTAN2", xyz.outputs["Y"], xyz.outputs["X"])
    u = math_node("ADD", math_node("MULTIPLY", lon, vb=1 / (2 * math.pi)), vb=0.5)
    lat = math_node("ARCSINE", xyz.outputs["Z"])
    v = math_node("ADD", math_node("MULTIPLY", lat, vb=1 / math.pi), vb=0.5)
    uv = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(u, uv.inputs["X"])
    nt.links.new(v, uv.inputs["Y"])
    return uv.outputs[0], tc


def build_earth():
    m, nt, out = _new_mat("Earth")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.name = "BSDF"
    uvw, tc = _equirect_uv(nt)
    geo = nt.nodes.new("ShaderNodeNewGeometry")

    # how much of the night side we are on, from the fixed Sun
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = tuple(SUN_DIR)
    nt.links.new(geo.outputs["Normal"], dot.inputs[0])
    night_mask = nt.nodes.new("ShaderNodeMapRange")
    night_mask.inputs["From Min"].default_value = -0.12
    night_mask.inputs["From Max"].default_value = 0.22
    night_mask.inputs["To Min"].default_value = 1.0
    night_mask.inputs["To Max"].default_value = 0.0
    nt.links.new(dot.outputs["Value"], night_mask.inputs["Value"])

    day = _image(nt, "earth_day")
    night = _image(nt, "earth_night")
    packed = _image(nt, "earth_bump_roughness_clouds", color=False)
    if day:
        nt.links.new(uvw, day.inputs["Vector"])
        base = day.outputs["Color"]
        if packed:
            nt.links.new(uvw, packed.inputs["Vector"])
            sep = nt.nodes.new("ShaderNodeSeparateColor")
            nt.links.new(packed.outputs["Color"], sep.inputs[0])
            nt.links.new(sep.outputs[1], p.inputs["Roughness"])
            # clouds whiten the ground
            cl = nt.nodes.new("ShaderNodeMapRange")
            cl.inputs["From Min"].default_value = 0.15
            cl.inputs["From Max"].default_value = 0.9
            nt.links.new(sep.outputs[2], cl.inputs["Value"])
            mix = nt.nodes.new("ShaderNodeMix")
            mix.data_type = "RGBA"
            nt.links.new(cl.outputs["Result"], mix.inputs["Factor"])
            nt.links.new(day.outputs["Color"], mix.inputs[6])
            mix.inputs[7].default_value = (0.92, 0.92, 0.92, 1)
            base = mix.outputs[2]
            bump = nt.nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = 0.15
            nt.links.new(sep.outputs[0], bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
        nt.links.new(base, p.inputs["Base Color"])
    else:
        # no textures: ocean blue with procedural land and cloud
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 2.5
        noise.inputs["Detail"].default_value = 12.0
        nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.5
        ramp.color_ramp.elements[0].color = (*srgb((14, 38, 74)), 1)
        ramp.color_ramp.elements[1].position = 0.56
        ramp.color_ramp.elements[1].color = (*srgb((96, 104, 70)), 1)
        nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
        p.inputs["Roughness"].default_value = 0.6
    if night:
        nt.links.new(uvw, night.inputs["Vector"])
        warm = nt.nodes.new("ShaderNodeMix")
        warm.data_type = "RGBA"
        warm.blend_type = "MULTIPLY"
        warm.inputs["Factor"].default_value = 1.0
        nt.links.new(night.outputs["Color"], warm.inputs[6])
        warm.inputs[7].default_value = (1.0, 0.65, 0.3, 1)
        nt.links.new(warm.outputs[2], _input(p, "Emission Color", "Emission"))
        strength = nt.nodes.new("ShaderNodeMath")
        strength.operation = "MULTIPLY"
        strength.inputs[1].default_value = 2.2
        nt.links.new(night_mask.outputs["Result"], strength.inputs[0])
        nt.links.new(strength.outputs[0], _input(p, "Emission Strength"))
    nt.links.new(p.outputs[0], out.inputs[0])

    earth = mesh_obj("Earth", g_sphere(R, 256, 128), m, smooth_shade=True)
    # turn the chosen place to sit under the chase (+Z), north kept up the frame
    lat, lon = math.radians(CFG["CHASE_LAT"]), math.radians(CFG["CHASE_LON"])
    here = Vector((math.cos(lat) * math.cos(lon), math.cos(lat) * math.sin(lon), math.sin(lat)))
    north = Vector((0, 0, 1)) - here * here.z
    north = north.normalized() if north.length > 1e-6 else Vector((1, 0, 0))
    east = north.cross(here)
    # local frame (east, north, up) → world (+X along the track, +Y away, +Z up):
    # north toward +Y (away from the camera), east toward +X (the way they fly)
    local = Matrix((east, north, here)).transposed()       # columns: east, north, up
    world = Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1)))
    earth.rotation_mode = "QUATERNION"
    earth.rotation_quaternion = (world @ local.inverted()).to_quaternion()

    # the atmosphere: a thin blue rim, brightest on the day side
    am, ant, aout = _new_mat("Atmosphere")
    lw = ant.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    ramp = ant.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.55
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 1.0
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    ant.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    ageo = ant.nodes.new("ShaderNodeNewGeometry")
    adot = ant.nodes.new("ShaderNodeVectorMath")
    adot.operation = "DOT_PRODUCT"
    adot.inputs[1].default_value = tuple(SUN_DIR)
    ant.links.new(ageo.outputs["Normal"], adot.inputs[0])
    lit = ant.nodes.new("ShaderNodeMapRange")
    lit.inputs["From Min"].default_value = -0.25
    lit.inputs["From Max"].default_value = 0.6
    lit.inputs["To Min"].default_value = 0.08
    ant.links.new(adot.outputs["Value"], lit.inputs["Value"])
    mul = ant.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    ant.links.new(ramp.outputs["Color"], mul.inputs[0])
    ant.links.new(lit.outputs["Result"], mul.inputs[1])
    em = ant.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*srgb((82, 153, 255)), 1)
    em.inputs["Strength"].default_value = 3.0
    tr = ant.nodes.new("ShaderNodeBsdfTransparent")
    mix = ant.nodes.new("ShaderNodeMixShader")
    ant.links.new(mul.outputs[0], mix.inputs[0])
    ant.links.new(tr.outputs[0], mix.inputs[1])
    ant.links.new(em.outputs[0], mix.inputs[2])
    ant.links.new(mix.outputs[0], aout.inputs[0])
    _blended(am)
    atm = mesh_obj("Atmosphere", g_sphere(R * 1.018, 192, 96), am, smooth_shade=True)
    no_shadow(atm)
    return "Earth ready" + ("" if CFG["TEXTURE_DIR"] else " (procedural: set CFG['TEXTURE_DIR'] for real textures)")


# ── 4. the two spacecraft ────────────────────────────────────────────────────


CRAFT = {}


def build_craft():
    """Ours (graphite and bone, laser turret on top, EW array on the nose) and
    theirs (bright, boxy, a big dish, an optics port looking back at us)."""
    hull = mat_surface("Sentinel Hull", srgb((74, 80, 88)), 0.45, 0.48)
    bone = mat_surface("Sentinel Bone", BONE, 0.1, 0.55)
    foil = mat_surface("Foil", srgb((201, 162, 74)), 0.9, 0.3)
    metal = mat_surface("Metal", srgb((154, 160, 168)), 0.8, 0.35)
    cells = mat_cells("Sentinel Cells", srgb((15, 22, 38)), srgb((90, 108, 140)))
    lens = mat_surface("Laser Lens", srgb((34, 8, 6)), 0.2, 0.1, emit=RED, strength=0.15)
    array = mat_surface("EW Elements", srgb((21, 23, 26)), 0.3, 0.5, emit=BONE, strength=0.05)

    S = empty("SENTINEL", CP)
    mesh_obj("S Bus", g_box(1.2, 0.66, 0.66), hull, parent=S)
    mesh_obj("S Foil", g_box(0.36, 0.68, 0.68), foil, (-0.48, 0, 0), parent=S)
    for s in (1, -1):
        mesh_obj("S Stripe", g_box(0.7, 0.005, 0.06), bone, (0.12, s * 0.333, 0.18), parent=S)
        mesh_obj("S Wing Arm", g_cyl(0.025, 0.025, 0.34, "Y", 8), metal, (-0.1, s * 0.5, 0), parent=S)
        # canted toward the camera and the Sun, so they read as panels
        mesh_obj("S Wing", g_box(0.78, 1.7, 0.018), cells, (-0.1, s * 1.52, 0), (0.45, 0, 0), parent=S)
    mesh_obj("S Engine", g_cyl(0.17, 0.08, 0.22, "X"), metal, (-0.76, 0, 0), parent=S, smooth_shade=True)

    # the laser turret: a base ring, then a pivot that aims; the barrel lies along +X
    mesh_obj("S Turret Base", g_cyl(0.19, 0.17, 0.08, "Z", 32), bone, (0.22, 0, 0.37), parent=S, smooth_shade=True)
    T = empty("S TURRET", (0.22, 0, 0.52), parent=S)
    T.rotation_mode = "QUATERNION"
    for s in (1, -1):
        mesh_obj("S Yoke", g_box(0.2, 0.05, 0.16), bone, (0, s * 0.1, -0.06), parent=T)
    mesh_obj("S Barrel", g_cyl(0.1, 0.085, 0.46, "X"), bone, (0.12, 0, 0), parent=T, smooth_shade=True)
    mesh_obj("S Barrel Ring", g_cyl(0.1, 0.1, 0.05, "X"), hull, (0.36, 0, 0), parent=T, smooth_shade=True)
    mesh_obj("S Lens", g_cyl(0.065, 0.065, 0.02, "X"), lens, (0.39, 0, 0), parent=T, smooth_shade=True)

    # the EW array on the nose
    mesh_obj("S Array Frame", g_box(0.05, 0.56, 0.56), bone, (0.625, 0, 0), parent=S)

    def elements(bm):
        for i in range(6):
            for j in range(6):
                bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((0.655, -0.2 + i * 0.08, -0.2 + j * 0.08))
                                      @ Matrix.Diagonal((0.02, 0.06, 0.06, 1)))
    mesh_obj("S Array Elements", elements, array, parent=S)
    mesh_obj("S Whip", g_cyl(0.008, 0.008, 0.5, "Z", 6), metal, (-0.3, -0.18, -0.58), parent=S)
    mesh_obj("S Star Tracker", g_cyl(0.07, 0.06, 0.12, "Z", 16), hull, (-0.2, 0.2, 0.39), parent=S, smooth_shade=True)

    # theirs
    white = mat_surface("Target White", srgb((217, 217, 212)), 0.35, 0.5)
    tfoil = mat_surface("Target Foil", srgb((184, 145, 60)), 0.9, 0.35)
    glass = mat_surface("Target Glass", srgb((5, 7, 10)), 0.9, 0.05)
    dishm = mat_surface("Target Dish", srgb((232, 232, 226)), 0.2, 0.6)
    tcells = mat_cells("Target Cells", srgb((27, 35, 51)), srgb((128, 144, 168)))
    beacon = mat_glow("Target Beacon", AMBER, 12.0, 1.0)

    G = empty("TARGET", W(4.4, -0.05, -0.45))
    mesh_obj("T Bus", g_cyl(0.38, 0.38, 1.0, "X", 6), white, parent=G)
    mesh_obj("T Foil", g_cyl(0.392, 0.392, 0.42, "X", 6), tfoil, (0.12, 0, 0), parent=G)
    mesh_obj("T Optics", g_cyl(0.16, 0.14, 0.2, "X"), metal, (-0.58, 0, 0.08), parent=G, smooth_shade=True)
    mesh_obj("T Glass", g_cyl(0.11, 0.11, 0.02, "X"), glass, (-0.69, 0, 0.08), parent=G, smooth_shade=True)
    prof = [((i / 12) * 0.5, ((i / 12) * 0.5) ** 2 * 0.7) for i in range(13)]
    mesh_obj("T Dish", g_lathe(prof), dishm, (0.15, 0, 0.75), (0, -0.5, 0), parent=G, smooth_shade=True)
    mesh_obj("T Boom", g_cyl(0.02, 0.02, 0.4, "Z", 8), metal, (0.1, 0, 0.5), parent=G)
    mesh_obj("T Wing Arm", g_cyl(0.02, 0.02, 0.4, "Y", 8), metal, (0, 0.55, 0), parent=G)
    mesh_obj("T Wing", g_box(0.62, 1.3, 0.016), tcells, (0, 1.4, 0), parent=G)
    b = mesh_obj("T Beacon", g_ico(0.035), beacon, (-0.2, -0.3, 0.42), parent=G)
    no_shadow(b)

    CRAFT.update(S=S, T=T, G=G, lens=lens, array=array, beacon=beacon)
    return "Sentinel and target built at the chase point"


# ── 5. the chase: target, turret, laser, EW, beacon, callouts ────────────────

OPTICS_LOCAL = Vector((-0.7, 0, 0.08))
PIVOT_LOCAL = Vector((0.22, 0, 0.52))
MUZZLE = Vector((0.41, 0, 0))
ARRAY_FACE = Vector((0.68, 0, 0))


def target_pose(t):
    """The target's location and rotation (XYZ Euler) at film time t."""
    e = ease(min(1.0, t / T_HOLD))
    loc = W(4.4 - 0.8 * e, -0.05, -0.45)
    rot = (0.08 * math.sin(t * 0.3), -0.05, 0.25 + 0.03 * t)
    return loc, rot


def _mat_of(loc, rot):
    from mathutils import Euler
    return Matrix.Translation(loc) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def animate_chase():
    S, T, G = CRAFT["S"], CRAFT["T"], CRAFT["G"]
    f_end = fr(T_HOLD + T_PULL)
    frames = list(range(1, f_end + 1))

    # the target closes and drifts; both craft shrink away late in the pull-back
    poses = [target_pose(ts(f)) for f in frames]
    bake(G, "location", frames, [p[0] for p in poses])
    bake(G, "rotation_euler", frames, [p[1] for p in poses])
    gone = fr(T_HOLD + 0.95 * T_PULL)
    key_scale_switch(S, 1, gone)
    key_scale_switch(G, 1, gone)

    # the turret: at rest along the track, then onto the target's optics
    pivot = CP + PIVOT_LOCAL
    quats, muzzles, optics = [], [], []
    for f in frames:
        t = ts(f)
        opt = _mat_of(*target_pose(t)) @ OPTICS_LOCAL
        aim = Vector((1, 0, 0)).rotation_difference(opt - pivot)
        q = Quaternion().slerp(aim, smooth(2.1, 2.9, t))
        quats.append(q)
        muzzles.append(pivot + q @ MUZZLE)
        optics.append(opt)
    bake(T, "rotation_quaternion", frames, quats)

    # the laser: a hot core inside a red halo, from the muzzle to the optics
    def beam_mesh(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, segments=16, radius1=1, radius2=1, depth=1,
                              matrix=Matrix.Translation((0, 0, 0.5)))
    core_m = mat_glow("Laser Core", srgb((255, 241, 228)), 30.0, 0.0)
    halo_m = mat_glow("Laser Halo", RED, 12.0, 0.0)
    core = mesh_obj("Laser Core", beam_mesh, core_m)
    halo = mesh_obj("Laser Halo", beam_mesh, halo_m)
    glint_m = mat_glow("Laser Glint", srgb((255, 250, 244)), 40.0, 0.0)
    muzzle_m = mat_glow("Laser Muzzle", srgb((255, 220, 210)), 25.0, 0.0)
    glint = mesh_obj("Laser Glint", g_ico(1.0), glint_m)
    muzzle = mesh_obj("Laser Muzzle", g_ico(1.0), muzzle_m)
    for ob in (core, halo, glint, muzzle):
        no_shadow(ob)
        ob.rotation_mode = "QUATERNION"

    a, b = fr(2.9), fr(4.3)
    for o, m in ((core, core_m), (halo, halo_m), (glint, glint_m), (muzzle, muzzle_m)):
        key_glow(m, a - 1, alpha=0.0)
        key_glow(m, b + 1, alpha=0.0)
    for f in range(a, b + 1):
        t = ts(f)
        k = f - 1
        L = smooth(3.0, 3.15, t) * (1 - smooth(3.95, 4.15, t))
        L *= 0.85 + 0.15 * math.sin(t * 93) * math.sin(t * 37)
        d = optics[k] - muzzles[k]
        q = d.to_track_quat("Z", "Y")
        for ob, r in ((core, 0.009), (halo, 0.03)):
            ob.location = muzzles[k]
            ob.rotation_quaternion = q
            ob.scale = (r, r, d.length)
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_quaternion", frame=f)
            ob.keyframe_insert("scale", frame=f)
        glint.location = optics[k]
        glint.scale = [0.06 + 0.1 * L] * 3
        muzzle.location = muzzles[k]
        muzzle.scale = [0.04 + 0.03 * L] * 3
        for ob in (glint, muzzle):
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("scale", frame=f)
        key_glow(core_m, f, alpha=0.95 * L)
        key_glow(halo_m, f, alpha=0.25 * L)
        key_glow(glint_m, f, alpha=L)
        key_glow(muzzle_m, f, alpha=0.8 * L)
        key_surface_emit(CRAFT["lens"], f, 0.15 + 6 * L)

    # the EW: wavefronts roll from the array to the target and fade
    arr = CP + ARRAY_FACE
    waves = []
    for i in range(4):
        m = mat_glow(f"EW Wave {i}", BONE, 4.0, 0.0)
        ob = mesh_obj(f"EW Wave {i}", g_torus(1.0, 0.03), m)
        ob.rotation_mode = "QUATERNION"
        no_shadow(ob)
        waves.append((ob, m))
    a, b = fr(4.4), fr(6.8)
    for ob, m in waves:
        key_glow(m, a - 1, alpha=0.0)
        key_glow(m, b + 1, alpha=0.0)
    for f in range(a, b + 1):
        t = ts(f)
        ew = smooth(4.5, 4.8, t) * (1 - smooth(6.3, 6.6, t))
        to = optics[f - 1]
        d = to - arr
        span = d.length
        dn = d.normalized()
        for i, (ob, m) in enumerate(waves):
            u = ((t / 1.1) + i / 4) % 1.0
            ob.location = arr + dn * (u * span * 0.92)
            ob.rotation_quaternion = dn.to_track_quat("Z", "Y")
            ob.scale = [0.22 + 0.55 * u] * 3
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_quaternion", frame=f)
            ob.keyframe_insert("scale", frame=f)
            key_glow(m, f, alpha=min(1.0, ew * 0.35 * math.sin(math.pi * u) * (1 - 0.4 * u)))
        key_surface_emit(CRAFT["array"], f, 0.05 + 2.5 * ew * (0.8 + 0.2 * math.sin(t * 22)))

    # their beacon blinks until the jamming lands, stutters, and goes out
    rnd = 0.37
    for f in range(1, fr(6.2)):
        t = ts(f)
        if t < 5.3:
            on = 1.0 if math.sin(t * 2 * math.pi * 0.9) > 0.35 else 0.06
        else:
            rnd = frac(rnd * 997.0 + 0.123)
            on = (0.9 if rnd < 0.45 else 0.0) * max(0.0, 1 - (t - 5.3) / 0.7)
        key_glow(CRAFT["beacon"], f, alpha=on)

    if CFG["CALLOUTS"]:
        build_callouts(muzzles, optics)
    return "chase animated: target, turret, laser, EW, beacon" + (", callouts" if CFG["CALLOUTS"] else "")


def _font():
    if CFG["FONT_PATH"]:
        try:
            return bpy.data.fonts.load(bpy.path.abspath(CFG["FONT_PATH"]), check_existing=True)
        except Exception:
            pass
    return None


def text_obj(name, body, size, mat, cam_facing=True):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.space_character = 1.16      # the site's letter-spacing
    cu.align_y = "CENTER"
    f = _font()
    if f:
        cu.font = f
    cu.materials.append(mat)
    ob = add_obj(name, cu)
    no_shadow(ob)
    if cam_facing:
        c = ob.constraints.new("COPY_ROTATION")
        c.target = bpy.data.objects.get("Camera") or ensure_camera()
    return ob


def build_callouts(muzzles, optics):
    """Small labels beside the parts, with a short leader, faded on their slots."""
    cam_pos, cam_look = chase_pose(T_HOLD * 0.6)
    fwd = (cam_look - cam_pos).normalized()
    right = fwd.cross(Vector((0, 0, 1))).normalized()
    up = right.cross(fwd).normalized()
    k = fr(3.5) - 1
    spots = [
        ("UNIDENTIFIED", optics[fr(1.5) - 1], (0.8, 1.3, 2.4, 2.8)),
        ("LASER · DAZZLE", muzzles[k], (2.9, 3.2, 4.4, 4.8)),
        ("EW · JAM", CP + ARRAY_FACE, (4.6, 4.9, 6.3, 6.7)),
        ("ARQUS 0", W(-0.1, 1.05, 0), (6.5, 6.9, T_HOLD + 0.05 * T_PULL, T_HOLD + 0.2 * T_PULL)),
    ]
    for text, anchor, (i0, i1, o0, o1) in spots:
        m = mat_glow(f"Callout {text}", BONE, 3.0, 0.0)
        bend = anchor + (right + up) * 0.32
        end = bend + right * 0.18
        cu = bpy.data.curves.new(f"Leader {text}", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 0.0035
        sp = cu.splines.new("POLY")
        sp.points.add(2)
        for p, v in zip(sp.points, (anchor, bend, end)):
            p.co = (*v, 1)
        cu.materials.append(m)
        leader = add_obj(f"Leader {text}", cu)
        no_shadow(leader)
        label = text_obj(f"Callout {text}", text, 0.075, m)
        label.location = end + right * 0.04
        dot = mesh_obj(f"Callout Dot {text}", g_ico(0.012, 1), m, anchor)
        no_shadow(dot)
        for f, a in ((fr(i0), 0.0), (fr(i1), 0.85), (fr(o0), 0.85), (fr(o1), 0.0)):
            key_glow(m, f, alpha=a)


# ── 6. the constellation ─────────────────────────────────────────────────────


def ascent(orb, u):
    """The climb from the pad (under the orbit, a little before perigee) to perigee."""
    pad = orb.at_E(-0.45).normalized()
    peri = orb.at_E(0.0)
    rp = peri.length / R
    d = pad.lerp(peri.normalized(), u * u).normalized()
    return d * R * (1 + (rp - 1) * (1 - (1 - u) ** 2))


def build_constellation():
    """Every satellite: a dot, its launch trail, its red ring, its name.
    ARQUS 0 is already in orbit (it is the chaser); the rest launch on an even
    cadence from T_ROLL, each ring drawing itself round from perigee."""
    n_frames = fr(SECONDS)
    ring_m = mat_glow("Ring", RING_RED, 2.2, 0.55)
    trail_m = mat_glow("Trail", BONE, 2.0, 0.55)
    label_m = mat_glow("Label", BONE, 1.6, 0.75)
    for k, orb in enumerate(ORBITS):
        name = f"ARQUS {k}"
        dot_m = mat_glow(f"Dot {k}", srgb((225, 232, 245)), 3.0, 1.0)
        dot = mesh_obj(name, g_ico(1.0, 2), dot_m)
        no_shadow(dot)

        if k == 0:
            t_launch = None
            t_ins = T_REL
            show = T_HOLD + 0.15 * T_PULL
        else:
            t_launch = launch_time(k)
            t_ins = t_launch + LAUNCH_S
            show = t_launch

        # where it is, every other frame
        frames, locs = [], []
        for f in range(fr(show), n_frames + 1, 2):
            t = ts(f)
            if t_launch is not None and t < t_ins:
                locs.append(ascent(orb, (t - t_launch) / LAUNCH_S))
            elif t < t_ins:
                locs.append(orb.at_E(0.0))
            else:
                locs.append(orb.at_time(t - t_ins))
            frames.append(f)
        bake(dot, "location", frames, locs)

        # size: about 2 px at the far view; ARQUS 0 grows from nothing as the
        # camera leaves the craft, so it never swallows them
        if k == 0:
            sframes = list(range(1, fr(T_ROLL) + 1))
            svals = []
            for f in sframes:
                t = ts(f)
                s = 0.0 if t < show else 9.0 * smooth(show, T_HOLD + 0.7 * T_PULL, t)
                svals.append((s, s, s))
            bake(dot, "scale", sframes, svals)
        else:
            key_scale_switch(dot, fr(show), size=9.0)
        # a flare as it reaches orbit
        if t_launch is not None:
            key_glow(dot_m, fr(t_ins) - 1, strength=3.0)
            key_glow(dot_m, fr(t_ins), strength=40.0)
            key_glow(dot_m, fr(t_ins + 0.9), strength=3.0)

        # the ring, closing round from perigee
        cu = bpy.data.curves.new(f"Ring {k}", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 3.2
        cu.bevel_resolution = 0
        try:
            cu.bevel_factor_mapping_end = "SPLINE"
        except Exception:
            pass
        sp = cu.splines.new("POLY")
        seg = 200
        sp.points.add(seg)
        for q in range(seg + 1):
            sp.points[q].co = (*orb.at_E(2 * math.pi * q / seg), 1)
        cu.materials.append(ring_m)
        ring = add_obj(f"Ring {k}", cu)
        no_shadow(ring)
        r0 = fr(T_HOLD + 0.45 * T_PULL) if k == 0 else fr(t_ins)
        cu.bevel_factor_end = 0.0
        cu.keyframe_insert("bevel_factor_end", frame=1)
        cu.keyframe_insert("bevel_factor_end", frame=r0)
        cu.bevel_factor_end = 1.0
        cu.keyframe_insert("bevel_factor_end", frame=r0 + int(RING_S * CFG["FPS"]))
        key_scale_switch(ring, r0)

        # the launch trail: drawn as it climbs, then the tail catches up
        if t_launch is not None:
            tc = bpy.data.curves.new(f"Trail {k}", "CURVE")
            tc.dimensions = "3D"
            tc.bevel_depth = 2.4
            sp = tc.splines.new("POLY")
            sp.points.add(40)
            for q in range(41):
                sp.points[q].co = (*ascent(orb, q / 40), 1)
            tc.materials.append(trail_m)
            trail = add_obj(f"Trail {k}", tc)
            no_shadow(trail)
            for prop, pts in (("bevel_factor_end", ((t_launch, 0.0), (t_ins, 1.0))),
                              ("bevel_factor_start", ((t_ins, 0.0), (t_ins + 1.2, 1.0)))):
                for t, v in pts:
                    setattr(tc, prop, v)
                    tc.keyframe_insert(prop, frame=fr(t))
            key_scale_switch(trail, fr(t_launch), fr(t_ins + 1.25))

        if CFG["LABELS"]:
            lab = text_obj(f"Label {k}", name, 1.0, label_m)
            lab.parent = dot
            lab.location = (0.9, 0, 0.9)      # in the dot's units (it is scaled 9)
            lab.scale = (11, 11, 11)
            if k == 0:
                # ARQUS 0's name is the callout's until the camera is far out
                key_scale_switch(lab, fr(T_ROLL - 0.3), size=11)
    return f"{len(ORBITS)} satellites, rings, trails" + (", labels" if CFG["LABELS"] else "")


# ── 7. the camera ────────────────────────────────────────────────────────────


def ensure_camera():
    ob = bpy.data.objects.get("Camera")
    if ob:
        return ob
    cam = bpy.data.cameras.new("Camera")
    cam.sensor_fit = "VERTICAL" if wide() else "HORIZONTAL"
    cam.lens_unit = "FOV"
    if wide():
        cam.angle_y = math.radians(40)
    else:
        cam.angle_x = math.radians(40 * 9 / 16 * 1.25)
    cam.clip_start = 0.05
    cam.clip_end = 200 * R
    cam.shift_x, cam.shift_y = LENS_SHIFT[CFG["ASPECT"]]
    ob = add_obj("Camera", cam)
    ob.rotation_mode = "QUATERNION"
    bpy.context.scene.camera = ob
    return ob


def chase_pose(t):
    """Behind, above and to the camera side of ARQUS 0, creeping in. Desktop
    looks in three-quarters from the side; a phone, too narrow for that, from
    behind along the track."""
    e = ease(min(1.0, t / T_HOLD))
    if wide():
        pos = W(-1.2 + 0.9 * e, 1.5 - 0.2 * e, 8.4 - 1.1 * e)
        look = W(2.0, -1.05, -0.2)
    else:
        pos = W(-6.2 + 1.0 * e, 2.4 - 0.3 * e, 3.4 - 0.6 * e)
        look = W(2.0, -1.6, -0.2)
    return pos, look


FAR_DIR = Vector((-0.3, -0.82, 0.48)).normalized()


def animate_camera():
    ob = ensure_camera()
    far = FAR_DIR * FAR_DIST[CFG["ASPECT"]] * R
    A_pos, A_look = chase_pose(T_HOLD)
    frames, locs, rots = [], [], []
    for f in range(1, fr(SECONDS) + 1):
        t = ts(f)
        if t <= T_HOLD:
            pos, look = chase_pose(t)
        elif t <= T_ROLL:
            s = (t - T_HOLD) / T_PULL
            e = ease(s)
            ra, rb = A_pos.length, far.length
            q = Quaternion().slerp(A_pos.normalized().rotation_difference(far.normalized()), e)
            pos = (q @ A_pos.normalized()) * math.exp(math.log(ra) + (math.log(rb) - math.log(ra)) * e)
            look = A_look.lerp(Vector((0, 0, 0)), ease(min(1.0, s * 4)))
        else:
            # a slow sway round the Earth and a gentle push, never a full turn
            u = t - T_ROLL
            k = smooth(0.0, 4.0, u)
            sway = Quaternion(Vector((0, 0, 1)), 0.16 * k * math.sin(2 * math.pi * u / 70))
            pos = (sway @ far) * (1 + 0.07 * k * math.sin(2 * math.pi * u / 47))
            look = Vector((0, 0, 0))
        frames.append(f)
        locs.append(pos)
        rots.append((look - pos).to_track_quat("-Z", "Y"))
    # keep quaternions on one hemisphere so the interpolation never flips
    for i in range(1, len(rots)):
        if rots[i].dot(rots[i - 1]) < 0:
            rots[i] = -rots[i]
    bake(ob, "location", frames, locs)
    bake(ob, "rotation_quaternion", frames, rots)
    return "camera animated: chase, pull-back, far view"


# ── 8. checks and rendering ──────────────────────────────────────────────────


def look_through_camera(shading="MATERIAL"):
    """Viewport to the camera, so get_viewport_screenshot shows the shot."""
    for win in bpy.context.window_manager.windows:
        for area in win.screen.areas:
            if area.type == "VIEW_3D":
                for sp in area.spaces:
                    if sp.type == "VIEW_3D":
                        sp.region_3d.view_perspective = "CAMERA"
                        sp.shading.type = shading
                        sp.overlay.show_overlays = False
    return "viewport looking through the camera"


def go(t):
    """Jumps to film time t (seconds)."""
    bpy.context.scene.frame_set(fr(t))
    return f"frame {fr(t)} (t = {t:.2f} s)"


def render_still(t, path=None):
    sc = bpy.context.scene
    sc.frame_set(fr(t))
    sc.render.filepath = path or f"//render/check_{t:05.2f}.png"
    bpy.ops.render.render(write_still=True)
    sc.render.filepath = CFG["OUTPUT"]
    return sc.render.filepath


KEY_TIMES = [1.5, 3.5, 5.5, 7.0, 9.0, 12.0, 20.0, 33.0]


def build_all():
    out = [setup_scene(), build_world(), build_earth(), ensure_camera() and "camera",
           build_craft(), animate_chase(), build_constellation(), animate_camera()]
    go(3.5)
    return "\n".join(str(o) for o in out)


if __name__ == "__main__":
    # headless:  blender -b -P arqus_chase.py -- [9:16] [EEVEE]
    import sys
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    for a in args:
        if a in ("16:9", "9:16"):
            CFG["ASPECT"] = a
        elif a in ("CYCLES", "EEVEE"):
            CFG["ENGINE"] = a
        elif a.startswith("tex="):
            CFG["TEXTURE_DIR"] = a[4:]
    print(build_all())
