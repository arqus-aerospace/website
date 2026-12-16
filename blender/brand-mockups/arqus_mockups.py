"""
Arqus brand-kit mock-ups, built from code and rendered with Cycles.

  blender -b -P blender/brand-mockups/arqus_mockups.py -- [shot ...] [draft]

Shots: tees, bone, bomber, bomber_back, rbf, facade, booth, reception, wayfinding
(none given = all). "draft" renders at 40 % with 16 samples.
Output: brand/mockups/<shot>.png. Print artwork comes from art/*.png (made by
art.mjs from art.html) and the wordmark in public/assets.
Needs Blender 4.2+ (tested on 5.3). Uses the oneAPI/CUDA/OptiX/HIP/Metal GPU if there
is one, else the CPU.
"""

import math
import os
import re
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
ART = os.path.join(HERE, "art")
LOGO = os.path.join(ROOT, "public", "assets", "arqus-wordmark-white-cropped.png")
OUT = os.path.join(ROOT, "brand", "mockups")
LOGO_AR = 2003 / 696

ARGS = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
DRAFT = "draft" in ARGS
SHOTS = [a for a in ARGS if a != "draft"]


def lin(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c) + (a,)


BLACK, NYLON, BONE, SAND, GRAY = lin("131514"), lin("08090a"), lin("e1e0cc"), lin("eeece4"), lin("8e9291")
INK_W = lin("f4f2e6")
RBF_RED = lin("b3001b")  # the classic flight-tag red: merchandise only, never on web or print


# ── scene ──────────────────────────────────────────────────────────────────
def reset(w=1600, h=1000, samples=128):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        for kind in ("OPTIX", "CUDA", "ONEAPI", "HIP", "METAL"):
            try:
                prefs.compute_device_type = kind
            except TypeError:
                continue
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == kind]
            if gpus:
                for d in prefs.devices:
                    d.use = d.type == kind
                sc.cycles.device = "GPU"
                print("device", kind, [d.name for d in gpus])
                break
    except Exception as e:  # noqa: BLE001
        print("no gpu:", e)
    sc.cycles.samples = 16 if DRAFT else samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 40 if DRAFT else 100
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "AgX"
    for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
        try:
            sc.view_settings.look = look
            break
        except TypeError:
            pass
    return sc


def world(rgb, strength=1.0):
    w = bpy.data.worlds.new("world")
    bpy.context.scene.world = w
    try:
        w.use_nodes = True
    except Exception:  # noqa: BLE001
        pass
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = rgb
    bg.inputs["Strength"].default_value = strength


def link(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=50, dof=None):
    cd = bpy.data.cameras.new("cam")
    cd.lens = lens
    cd.clip_start = 0.01
    cd.clip_end = 500
    if dof:
        cd.dof.use_dof = True
        cd.dof.focus_distance = (Vector(dof[0]) - Vector(loc)).length
        cd.dof.aperture_fstop = dof[1]
    ob = link(bpy.data.objects.new("cam", cd))
    ob.location = loc
    look_at(ob, target)
    bpy.context.scene.camera = ob
    return ob


def light(kind, loc, target=None, energy=100, size=1.0, color=(1, 1, 1), spot=None):
    ld = bpy.data.lights.new(kind, kind)
    ld.energy = energy
    ld.color = color
    if kind == "AREA":
        ld.size = size
    elif kind in ("POINT", "SPOT"):
        ld.shadow_soft_size = size
    if kind == "SPOT" and spot:
        ld.spot_size, ld.spot_blend = math.radians(spot[0]), spot[1]
    ob = link(bpy.data.objects.new(kind, ld))
    ob.location = loc
    if target:
        look_at(ob, target)
    return ob


def render(name):
    os.makedirs(OUT, exist_ok=True)
    sc = bpy.context.scene
    sc.render.filepath = os.path.join(OUT, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("wrote", sc.render.filepath)


# ── materials ──────────────────────────────────────────────────────────────
def mat_new(name):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:  # noqa: BLE001
        pass
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt


def node(nt, kind, inputs=None, **attrs):
    n = nt.nodes.new(kind)
    for k, v in attrs.items():
        setattr(n, k, v)
    for k, v in (inputs or {}).items():
        n.inputs[k].default_value = v
    return n


def sock(n, ident, out=False):
    for s in (n.outputs if out else n.inputs):
        if s.identifier == ident or s.name == ident:
            if s.enabled or True:
                return s
    raise KeyError(ident)


def mix_rgb(nt, fac, a, b):
    m = node(nt, "ShaderNodeMix", data_type="RGBA")
    L = nt.links
    L.new(fac, sock(m, "Factor_Float"))
    for s, ident in ((a, "A_Color"), (b, "B_Color")):
        if isinstance(s, tuple):
            sock(m, ident).default_value = s
        else:
            L.new(s, sock(m, ident))
    return sock(m, "Result_Color", out=True)


def math_op(nt, op, a, b=None):
    m = node(nt, "ShaderNodeMath", operation=op)
    for i, s in enumerate((a, b)):
        if s is None:
            continue
        if isinstance(s, (int, float)):
            m.inputs[i].default_value = s
        else:
            nt.links.new(s, m.inputs[i])
    return m.outputs[0]


def image(path, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor:
        im.colorspace_settings.name = "Non-Color"
    return im


def decal_vec(nt, d):
    """Vector into a decal: object coordinates on a plane, or the UV, mapped so
    the rect (cx, cy, w, h) spans 0..1."""
    tc = node(nt, "ShaderNodeTexCoord")
    L = nt.links
    if d.get("uv"):
        v = tc.outputs["UV"]
        cx, cy, w, h = 0.5, 0.5, 1.0, 1.0
    else:
        sep = node(nt, "ShaderNodeSeparateXYZ")
        L.new(tc.outputs["Object"], sep.inputs[0])
        com = node(nt, "ShaderNodeCombineXYZ")
        a, b = d.get("plane", "XY")
        L.new(sep.outputs[a], com.inputs[0])
        L.new(sep.outputs[b], com.inputs[1])
        v = com.outputs[0]
        cx, cy, w, h = d["rect"]
    mp = node(nt, "ShaderNodeMapping", vector_type="POINT")
    sx = -1.0 if d.get("flip") else 1.0
    mp.inputs["Scale"].default_value = (sx / w, 1 / h, 1)
    if d.get("flip"):
        mp.inputs["Location"].default_value = (0.5 + cx / w, 0.5 - cy / h, 0)
    else:
        mp.inputs["Location"].default_value = (0.5 - cx / w, 0.5 - cy / h, 0)
    L.new(v, mp.inputs["Vector"])
    tex = node(nt, "ShaderNodeTexImage", image=image(d["img"]), extension="CLIP", interpolation="Cubic")
    L.new(mp.outputs[0], tex.inputs[0])
    alpha = tex.outputs["Alpha"]
    if d.get("front"):  # only where object y > 0 (front of a cap)
        sep2 = node(nt, "ShaderNodeSeparateXYZ")
        L.new(tc.outputs["Object"], sep2.inputs[0])
        alpha = math_op(nt, "MULTIPLY", alpha, math_op(nt, "GREATER_THAN", sep2.outputs[d["front"]], 0.0))
    return tex, alpha


def surface(name, base, rough=0.85, sheen=0.0, metal=0.0, bump=None, decals=(), emission=0.0,
            aniso=0.0, coat=0.0, alpha_from=None):
    """Principled surface with optional procedural bump and stacked decals.
    bump = (kind, scale, strength): kind 'weave' | 'rib' | 'noise' | 'plaster'.
    decal = dict(img, rect|uv, plane, flip, ink=(rgba) for a mask print or None for
    the image's own colours, rough, raise)."""
    m, nt = mat_new(name)
    L = nt.links
    out = node(nt, "ShaderNodeOutputMaterial")
    b = node(nt, "ShaderNodeBsdfPrincipled", {"Roughness": rough, "Metallic": metal})
    for k, v in (("Sheen Weight", sheen), ("Sheen Roughness", 0.45), ("Anisotropic", aniso), ("Coat Weight", coat)):
        try:
            b.inputs[k].default_value = v
        except KeyError:
            pass
    col = base
    rgh = rough
    height = None
    for d in decals:
        tex, a = decal_vec(nt, d)
        ink = d.get("ink")
        col = mix_rgb(nt, a, col, ink if ink else tex.outputs["Color"])
        rgh = math_op(nt, "ADD", math_op(nt, "MULTIPLY", a, d.get("rough", rough) - rough), rgh if not isinstance(rgh, float) else rgh)
        r = d.get("raise", 0.3)
        h = math_op(nt, "MULTIPLY", a, r)
        height = h if height is None else math_op(nt, "MAXIMUM", height, h)
    if isinstance(col, tuple):
        b.inputs["Base Color"].default_value = col
    else:
        L.new(col, b.inputs["Base Color"])
    if isinstance(rgh, float):
        b.inputs["Roughness"].default_value = rgh
    else:
        L.new(rgh, b.inputs["Roughness"])
    if bump:
        kind, scale, strength = bump
        tc = node(nt, "ShaderNodeTexCoord")
        if kind == "rib":
            t = node(nt, "ShaderNodeTexWave", {"Scale": scale, "Distortion": 0.4}, wave_type="BANDS", bands_direction="X")
            L.new(tc.outputs["Object"], t.inputs["Vector"])
            hb = t.outputs["Fac"]
        elif kind == "weave":
            t = node(nt, "ShaderNodeTexWave", {"Scale": scale}, wave_type="BANDS", bands_direction="DIAGONAL")
            L.new(tc.outputs["Object"], t.inputs["Vector"])
            n2 = node(nt, "ShaderNodeTexNoise", {"Scale": scale * 0.08, "Detail": 4})
            L.new(tc.outputs["Object"], n2.inputs["Vector"])
            hb = math_op(nt, "ADD", math_op(nt, "MULTIPLY", t.outputs["Fac"], 0.5), n2.outputs["Fac"])
        else:
            t = node(nt, "ShaderNodeTexNoise", {"Scale": scale, "Detail": 8 if kind == "plaster" else 5, "Roughness": 0.6})
            L.new(tc.outputs["Object"], t.inputs["Vector"])
            hb = t.outputs["Fac"]
        height = hb if height is None else math_op(nt, "ADD", math_op(nt, "MULTIPLY", hb, 0.4), height)
        bn = node(nt, "ShaderNodeBump", {"Strength": strength, "Distance": 0.002})
        L.new(height, bn.inputs["Height"])
        L.new(bn.outputs[0], b.inputs["Normal"])
    elif height is not None:
        bn = node(nt, "ShaderNodeBump", {"Strength": 0.35, "Distance": 0.001})
        L.new(height, bn.inputs["Height"])
        L.new(bn.outputs[0], b.inputs["Normal"])
    if emission:
        try:
            if isinstance(col, tuple):
                b.inputs["Emission Color"].default_value = col
            else:
                L.new(col, b.inputs["Emission Color"])
            b.inputs["Emission Strength"].default_value = emission
        except KeyError:
            pass
    shader = b.outputs[0]
    if alpha_from:
        tex, a = decal_vec(nt, alpha_from)
        tr = node(nt, "ShaderNodeBsdfTransparent")
        ms = node(nt, "ShaderNodeMixShader")
        L.new(a, ms.inputs[0])
        L.new(tr.outputs[0], ms.inputs[1])
        L.new(shader, ms.inputs[2])
        shader = ms.outputs[0]
    L.new(shader, out.inputs["Surface"])
    return m


def emissive_logo(name, rect, plane, color=(1.0, 0.93, 0.82, 1), strength=12.0):
    m, nt = mat_new(name)
    L = nt.links
    out = node(nt, "ShaderNodeOutputMaterial")
    tex, a = decal_vec(nt, {"img": LOGO, "rect": rect, "plane": plane})
    em = node(nt, "ShaderNodeEmission", {"Color": color, "Strength": strength})
    tr = node(nt, "ShaderNodeBsdfTransparent")
    ms = node(nt, "ShaderNodeMixShader")
    L.new(a, ms.inputs[0])
    L.new(tr.outputs[0], ms.inputs[1])
    L.new(em.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], out.inputs["Surface"])
    return m


def windows_mat():
    """Each window is its own object; Object Info → Random decides if it is lit."""
    m, nt = mat_new("windows")
    L = nt.links
    out = node(nt, "ShaderNodeOutputMaterial")
    oi = node(nt, "ShaderNodeObjectInfo")
    lit = math_op(nt, "GREATER_THAN", oi.outputs["Random"], 0.58)
    k = math_op(nt, "MULTIPLY", lit, math_op(nt, "ADD", math_op(nt, "MULTIPLY", oi.outputs["Random"], 3.2), -1.4))
    ramp = node(nt, "ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (1.0, 0.72, 0.45, 1)
    ramp.color_ramp.elements[1].color = (0.85, 0.9, 1.0, 1)
    rnd2 = math_op(nt, "FRACT", math_op(nt, "MULTIPLY", oi.outputs["Random"], 7.31))
    L.new(rnd2, ramp.inputs[0])
    tc = node(nt, "ShaderNodeTexCoord")
    va = node(nt, "ShaderNodeVectorMath", operation="MULTIPLY_ADD")
    L.new(oi.outputs["Location"], va.inputs[0])
    va.inputs[1].default_value = (0.37, 0.37, 0.37)
    L.new(tc.outputs["Object"], va.inputs[2])
    nz = node(nt, "ShaderNodeTexNoise", {"Scale": 0.22, "Detail": 0.0})
    L.new(va.outputs[0], nz.inputs["Vector"])
    k = math_op(nt, "MULTIPLY", math_op(nt, "MULTIPLY", k, 0.45), math_op(nt, "ADD", math_op(nt, "MULTIPLY", nz.outputs["Fac"], 1.2), -0.2))
    em = node(nt, "ShaderNodeEmission")
    L.new(ramp.outputs[0], em.inputs["Color"])
    L.new(k, em.inputs["Strength"])
    dark = node(nt, "ShaderNodeBsdfPrincipled", {"Base Color": (0.01, 0.011, 0.014, 1), "Roughness": 0.4})
    add = node(nt, "ShaderNodeAddShader")
    L.new(em.outputs[0], add.inputs[0])
    L.new(dark.outputs[0], add.inputs[1])
    L.new(add.outputs[0], out.inputs["Surface"])
    return m


def glass_mat():
    m, nt = mat_new("glass")
    L = nt.links
    out = node(nt, "ShaderNodeOutputMaterial")
    tr = node(nt, "ShaderNodeBsdfTransparent")
    gl = node(nt, "ShaderNodeBsdfGlossy", {"Roughness": 0.03, "Color": (0.9, 0.92, 0.95, 1)})
    fr = node(nt, "ShaderNodeFresnel", {"IOR": 1.5})
    ms = node(nt, "ShaderNodeMixShader")
    L.new(math_op(nt, "ADD", math_op(nt, "MULTIPLY", fr.outputs[0], 0.8), 0.12), ms.inputs[0])
    L.new(tr.outputs[0], ms.inputs[1])
    L.new(gl.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], out.inputs["Surface"])
    return m


# ── geometry ───────────────────────────────────────────────────────────────
def path_pts(d, n=14):
    toks = re.findall(r"[MLQCZ]|-?\d*\.?\d+", d)
    pts, i, cmd, cur, start = [], 0, None, None, None

    def num():
        nonlocal i
        v = float(toks[i])
        i += 1
        return v

    while i < len(toks):
        if toks[i] in "MLQCZ":
            cmd = toks[i]
            i += 1
            if cmd == "Z":
                cur = start
                continue
        if cmd == "M":
            cur = start = (num(), num())
            pts.append(cur)
            cmd = "L"
        elif cmd == "L":
            cur = (num(), num())
            pts.append(cur)
        elif cmd == "Q":
            c, e = (num(), num()), (num(), num())
            for k in range(1, n + 1):
                t = k / n
                pts.append(tuple((1 - t) ** 2 * cur[j] + 2 * (1 - t) * t * c[j] + t * t * e[j] for j in (0, 1)))
            cur = e
        elif cmd == "C":
            c1, c2, e = (num(), num()), (num(), num()), (num(), num())
            for k in range(1, n + 1):
                t = k / n
                pts.append(tuple((1 - t) ** 3 * cur[j] + 3 * (1 - t) ** 2 * t * c1[j] + 3 * (1 - t) * t * t * c2[j] + t ** 3 * e[j] for j in (0, 1)))
            cur = e
        else:
            i += 1
    out = []
    for p in pts:
        if not out or (abs(p[0] - out[-1][0]) + abs(p[1] - out[-1][1])) > 1e-6:
            out.append(p)
    if len(out) > 2 and abs(out[0][0] - out[-1][0]) + abs(out[0][1] - out[-1][1]) < 1e-6:
        out.pop()
    return out


def to_m(pts, s, cx, cy):
    return [((x - cx) * s, -(y - cy) * s) for x, y in pts]


def wrinkle_tex(name, scale, depth=2):
    t = bpy.data.textures.new(name, "CLOUDS")
    t.noise_scale = scale
    t.noise_depth = depth
    return t


def slab(name, pts, z, thick, mat, voxel=0.003, smooth=6, wr=None):
    """A piece of cloth lying flat: the outline, given thickness, voxel-remeshed so
    the edges round over, then wrinkled."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, y in pts]
    bm.faces.new(vs)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    me.materials.append(mat)
    s = ob.modifiers.new("solid", "SOLIDIFY")
    s.thickness, s.offset = thick, 0
    r = ob.modifiers.new("remesh", "REMESH")
    r.mode, r.voxel_size = "VOXEL", voxel
    try:
        r.use_smooth_shade = True
    except AttributeError:
        pass
    sm = ob.modifiers.new("smooth", "SMOOTH")
    sm.factor, sm.iterations = 1.0, smooth
    if wr:
        add_wrinkle(ob, wr)
    try:
        me.shade_smooth()
    except Exception:  # noqa: BLE001
        pass
    return ob


def add_wrinkle(ob, wr):
    for tex, strength in (wr if isinstance(wr, list) else [wr]):
        d = ob.modifiers.new("wrinkle", "DISPLACE")
        d.texture, d.direction, d.strength, d.mid_level, d.texture_coords = tex, "Z", strength, 0.5, "GLOBAL"


def tube(name, pts3, radius, mat, wr=None, closed=False):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts3) - 1)
    for i, p in enumerate(pts3):
        sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = closed
    ob = link(bpy.data.objects.new(name, cu))
    cu.materials.append(mat)
    if wr:  # a curve takes no Displace: make it a mesh first
        for o in bpy.context.view_layer.objects:
            o.select_set(False)
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.convert(target="MESH")
        ob = bpy.context.active_object
        add_wrinkle(ob, wr)
    return ob


def box(name, lo, hi, mat, bevel=0.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = [(a + b) / 2 for a, b in zip(lo, hi)]
    ob.scale = [b - a for a, b in zip(lo, hi)]
    me.materials.append(mat)
    if bevel:
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        bv = ob.modifiers.new("bevel", "BEVEL")
        bv.width, bv.segments = bevel, 3
    return ob


def plane(name, w, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), sub=0):
    """A w × h plane with 0..1 UVs; rot in degrees. Built in XY, normal +Z."""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=max(1, sub), y_subdivisions=max(1, int(sub * h / w) if sub else 1), size=1.0)
    ob = bpy.context.active_object
    ob.name = name
    for v in ob.data.vertices:
        v.co.x *= w
        v.co.y *= h
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    ob.data.materials.append(mat)
    return ob


def cylinder(name, loc, r, depth, mat, rot=(0, 0, 0), verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc, rotation=[math.radians(a) for a in rot])
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = len(p.vertices) == 4
    return ob


def torus(name, loc, R, r, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=loc, rotation=[math.radians(a) for a in rot])
    ob = bpy.context.active_object
    ob.name = name
    ob.data.materials.append(mat)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def ground(mat, size=20, z=0.0):
    return plane("ground", size, size, mat, loc=(0, 0, z))


# ── garments ───────────────────────────────────────────────────────────────
TEE = "M140,22 C158,40 242,40 260,22 L330,46 Q366,70 396,122 L348,162 L322,142 L322,398 Q200,410 78,398 L78,142 L52,162 L4,122 Q34,70 70,46 Z"
TS, TCX, TCY = 0.002, 200, 210


def tee(name, colour, decals, back=False, loc=(0, 0), rot=0.0, seed=0.0):
    wr = [(wrinkle_tex(name + "_wr", 0.06, 1), 0.006), (wrinkle_tex(name + "_wr2", 0.22, 1), 0.02)]
    stitch_col = tuple(c * 0.8 for c in colour[:3]) + (1,)
    fab = surface(name + "_fab", colour, rough=0.92, sheen=0.3, bump=("weave", 1400, 0.08), decals=decals)
    rib = surface(name + "_rib", colour, rough=0.95, sheen=0.3, bump=("rib", 900, 0.15))
    st = surface(name + "_st", stitch_col, rough=0.9, sheen=0.4)
    pts = to_m(path_pts(TEE), TS, TCX, TCY)
    parts = [slab(name, pts, 0.006, 0.011, fab, voxel=0.0028, smooth=8, wr=wr)]
    z = 0.0085
    neck = "M140,22 C150,36 250,36 260,22" if back else "M140,22 C152,58 248,58 260,22"
    parts.append(tube(name + "_neck", [(x, y, z) for x, y in to_m(path_pts(neck, 24), TS, TCX, TCY)], 0.006, rib, wr=wr))
    if not back:
        parts.append(tube(name + "_neckb", [(x, y, z - 0.002) for x, y in to_m(path_pts("M146,26 C160,40 240,40 254,26", 20), TS, TCX, TCY)], 0.002, st, wr=wr))
    for d in ("M384,113 L337,152", "M16,113 L63,152", "M78,385 Q200,397 322,385"):
        parts.append(tube(name + "_hem", [(x, y, z) for x, y in to_m(path_pts(d, 24), TS, TCX, TCY)], 0.0009, st, wr=wr))
    root = bpy.data.objects.new(name + "_root", None)
    link(root)
    for p in parts:
        p.parent = root
    root.location = (loc[0], loc[1], 0)
    root.rotation_euler = (0, 0, math.radians(rot))
    return root


BOMBER = {
    "sleeve_l": "M135,58 Q92,70 82,110 L48,330 L92,338 L118,180 Z",
    "sleeve_r": "M365,58 Q408,70 418,110 L452,330 L408,338 L382,180 Z",
    "body": "M135,58 L180,40 Q250,62 320,40 L365,58 L382,180 L388,372 L112,372 L118,180 Z",
    "cuff_l": "M48,328 L92,336 L88,388 L42,382 Z",
    "cuff_r": "M452,328 L408,336 L412,388 L458,382 Z",
    "waist": "M112,370 L388,370 L384,422 L116,422 Z",
}
BS, BCX, BCY = 0.0024, 250, 230


def bomber(name, back=False, loc=(0, 0), rot=0.0):
    wr = [(wrinkle_tex(name + "_wr", 0.09, 1), 0.0035), (wrinkle_tex(name + "_wr3", 0.14, 1), 0.008), (wrinkle_tex(name + "_wr2", 0.26, 1), 0.02)]
    chest = [] if back else [{"img": LOGO, "rect": (0.158, 0.272, 0.085, 0.085 / LOGO_AR), "ink": INK_W, "rough": 0.55, "raise": 0.6}]
    backp = [{"img": os.path.join(ART, "bomber_back.png"), "rect": (0.0, 0.19, 0.32, 0.32 * 820 / 1600), "ink": INK_W, "rough": 0.6, "raise": 0.4}] if back else []
    nyl = surface(name + "_nyl", NYLON, rough=0.62, sheen=0.05, bump=("weave", 2200, 0.05), decals=chest + backp)
    nyl_plain = surface(name + "_nylp", NYLON, rough=0.62, sheen=0.05, bump=("weave", 2200, 0.05))
    rib = surface(name + "_rib", lin("101112"), rough=0.9, sheen=0.4, bump=("rib", 700, 0.35))
    metal = surface(name + "_zip", lin("3a3b3d"), rough=0.3, metal=1.0)
    parts = []
    for key, z, th, m in (("sleeve_l", 0.012, 0.024, nyl_plain), ("sleeve_r", 0.012, 0.024, nyl_plain), ("body", 0.016, 0.03, nyl),
                          ("cuff_l", 0.008, 0.014, rib), ("cuff_r", 0.008, 0.014, rib), ("waist", 0.01, 0.016, rib)):
        pts = to_m(path_pts(BOMBER[key]), BS, BCX, BCY)
        if back:
            pts = [(-x, y) for x, y in pts][::-1]
        parts.append(slab(name + "_" + key, pts, z, th, m, voxel=0.004, smooth=10, wr=wr))
    collar = "M180,40 Q250,54 320,40 L326,22 Q250,38 174,22 Z" if back else "M180,40 Q250,62 320,40 L328,24 Q250,50 172,24 Z"
    parts.append(slab(name + "_collar", to_m(path_pts(collar), BS, BCX, BCY), 0.026, 0.014, rib, voxel=0.003, smooth=6, wr=wr))
    top = 0.032
    if not back:
        zx = [(0.0, y, top) for y in [0.41 - k * 0.0215 for k in range(42)]]
        parts.append(tube(name + "_zip", zx, 0.0028, metal, wr=wr))
        parts.append(box(name + "_pull", (-0.006, 0.33, top - 0.002), (0.006, 0.37, top + 0.004), metal))
        for d in ("M138,300 L168,246", "M362,300 L332,246"):
            parts.append(tube(name + "_pocket", [(x, y, top - 0.004) for x, y in to_m(path_pts(d), BS, BCX, BCY)], 0.0022, rib, wr=wr))
        sp = slab(name + "_slv", to_m(path_pts("M391,112 L409,110 L414,154 L396,156 Z"), BS, BCX, BCY), 0.026, 0.008, nyl_plain, voxel=0.0025, smooth=4)
        parts.append(sp)
        patch = surface(name + "_patch", BLACK, rough=0.85, decals=[{"img": os.path.join(ART, "patch.png"), "uv": True, "raise": 0.2}])
        pw = 0.075
        pp = plane(name + "_patchp", pw, pw * 0.6, patch, loc=((88 - BCX) * BS, -(146 - BCY) * BS, 0.03), rot=(0, 0, 8))
        so = pp.modifiers.new("s", "SOLIDIFY")
        so.thickness = 0.003
        parts.append(pp)
    root = bpy.data.objects.new(name + "_root", None)
    link(root)
    for p in parts:
        p.parent = root
    root.location = (loc[0], loc[1], 0)
    root.rotation_euler = (0, 0, math.radians(rot))
    return root


def bezier(name, pts):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    return link(bpy.data.objects.new(name, cu))


def rbf_tag(name, colour, ink, pts, flipped=False):
    """A 300 × 42 mm remove-before-flight streamer along the curve pts, with its
    eyelet and split ring at the first point."""
    Lm, W = 0.30, 0.042
    curve = bezier(name + "_path", pts)
    front = {"img": os.path.join(ART, "rbf_front.png"), "uv": True, "ink": ink, "rough": 0.5, "raise": 0.8}
    backd = {"img": os.path.join(ART, "rbf_back.png"), "uv": True, "ink": ink, "rough": 0.5, "raise": 0.8, "flip": True}
    m_top = surface(name + "_top", colour, rough=0.75, sheen=0.12, bump=("weave", 3000, 0.1), decals=[backd if flipped else front])
    m_bot = surface(name + "_bot", colour, rough=0.75, sheen=0.12, bump=("weave", 3000, 0.1), decals=[front if flipped else backd])
    if flipped:  # the back art reads correctly from above when the top face shows it
        m_top = surface(name + "_top2", colour, rough=0.75, sheen=0.12, bump=("weave", 3000, 0.1),
                        decals=[dict(backd, flip=False)])
    m_rim = surface(name + "_rim", colour, rough=0.8, sheen=0.4)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=200, y_subdivisions=8, size=1.0)
    ob = bpy.context.active_object
    ob.name = name
    for v in ob.data.vertices:
        v.co.x = (v.co.x + 0.5) * Lm
        v.co.y *= W
    for m in (m_top, m_bot, m_rim):
        ob.data.materials.append(m)
    for p in ob.data.polygons:
        p.use_smooth = True
    so = ob.modifiers.new("solid", "SOLIDIFY")
    so.thickness, so.offset, so.material_offset, so.material_offset_rim = 0.0016, 0, 1, 2
    cm = ob.modifiers.new("curve", "CURVE")
    cm.object, cm.deform_axis = curve, "POS_X"
    metal = surface(name + "_metal", lin("b8bab9"), rough=0.22, metal=1.0)
    eye = torus(name + "_eye", (0.016, 0, 0), 0.0058, 0.0019, metal)
    em = eye.modifiers.new("curve", "CURVE")
    em.object, em.deform_axis = curve, "POS_X"
    p0, p1 = Vector(pts[0]), Vector(pts[1])
    d0 = (p1 - p0).normalized()
    g = p0 + d0 * 0.016
    ring_c = g - d0 * 0.017
    ang = math.degrees(math.atan2(d0.y, d0.x))
    torus(name + "_ring", (ring_c.x, ring_c.y, p0.z + 0.0015), 0.017, 0.0014, metal, rot=(12, 0, ang))
    return ob


def cap(name, colour, loc, rot=0.0):
    fab = surface(name + "_fab", colour, rough=0.9, sheen=0.6, bump=("weave", 1500, 0.1),
                  decals=[{"img": LOGO, "rect": (0.0, 0.052, 0.078, 0.078 / LOGO_AR), "plane": "XZ", "front": "Y", "flip": True, "ink": INK_W, "rough": 0.5, "raise": 0.9}])
    st = surface(name + "_st", tuple(c * 0.6 for c in colour[:3]) + (1,), rough=0.9)
    sx, sy, sz = 0.096, 0.104, 0.098
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=72, v_segments=36, radius=1.0)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-4], context="VERTS")
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bm.to_mesh(me)
    bm.free()
    crown = link(bpy.data.objects.new(name, me))
    me.materials.append(fab)
    for p in me.polygons:
        p.use_smooth = True
    so = crown.modifiers.new("s", "SOLIDIFY")
    so.thickness = 0.002
    crown.modifiers.new("sub", "SUBSURF").levels = 1
    parts = [crown]
    for k in range(6):
        a = math.radians(30 + 60 * k)
        seam = [(sx * 1.012 * math.cos(f) * math.cos(a), sy * 1.012 * math.cos(f) * math.sin(a), sz * 1.012 * math.sin(f)) for f in [math.radians(i) for i in range(0, 89, 3)]]
        parts.append(tube(name + "_seam", seam, 0.0011, st))
    btn = torus(name + "_btn", (0, 0, sz + 0.001), 0.005, 0.003, fab)
    parts.append(btn)
    # the brim: a curved peak off the front half
    me2 = bpy.data.meshes.new(name + "_brim")
    bm = bmesh.new()
    rows = []
    A = [math.radians(18 + i * 144 / 48) for i in range(49)]
    for a in A:
        base = Vector((sx * math.cos(a), sy * math.sin(a), 0.004))
        L = 0.078 * math.sin(a) ** 0.55
        out = Vector((math.cos(a), math.sin(a) * 1.08, 0)).normalized()
        row = []
        for u in [j / 8 for j in range(9)]:
            p = base + out * (L * u)
            p.z = 0.004 - 0.018 * u * u - 0.02 * (math.cos(a) ** 2) * u
            row.append(bm.verts.new(p))
        rows.append(row)
    for i in range(len(rows) - 1):
        for j in range(8):
            bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
    bm.to_mesh(me2)
    bm.free()
    brim = link(bpy.data.objects.new(name + "_brim", me2))
    me2.materials.append(fab)
    for p in me2.polygons:
        p.use_smooth = True
    s2 = brim.modifiers.new("s", "SOLIDIFY")
    s2.thickness = 0.0045
    brim.modifiers.new("sub", "SUBSURF").levels = 2
    parts.append(brim)
    root = link(bpy.data.objects.new(name + "_root", None))
    for p in parts:
        p.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, math.radians(rot))
    return root


def flatlay_lights(key=320, fill=60):
    light("AREA", (-1.4, 1.1, 2.6), (0, 0, 0), energy=key, size=1.8)
    light("AREA", (1.8, -1.2, 2.2), (0, 0, 0), energy=fill, size=2.5)


# ── shots ──────────────────────────────────────────────────────────────────
def shot_tees():
    reset(1600, 1000, 160)
    world((0.6, 0.6, 0.6, 1), 0.08)
    ground(surface("paper", SAND, rough=0.95, bump=("noise", 60, 0.08)))
    chest = {"img": LOGO, "rect": (0.126, 0.205, 0.09, 0.09 / LOGO_AR), "ink": INK_W, "rough": 0.6, "raise": 0.4}
    tee("tee_f", BLACK, [chest], loc=(-0.4, 0.02), rot=4)
    backp = {"img": os.path.join(ART, "tee_back.png"), "rect": (0.0, 0.07, 0.3, 0.3 * 1100 / 1400), "ink": INK_W, "rough": 0.6, "raise": 0.4}
    tee("tee_b", BLACK, [backp], back=True, loc=(0.42, -0.01), rot=-3)
    flatlay_lights()
    camera((0, 0, 3.95), (0, 0, 0), lens=80)
    render("tees")


def shot_bone():
    reset(1600, 1000, 160)
    world((0.6, 0.6, 0.6, 1), 0.05)
    ground(surface("slate", lin("2a2b2d"), rough=0.75, bump=("noise", 40, 0.15)))
    front = {"img": os.path.join(ART, "bone_tee_front.png"), "rect": (0.0, 0.1, 0.27, 0.27 * 700 / 1400), "ink": lin("0a0a0a"), "rough": 0.6, "raise": 0.4}
    tee("tee_bone", BONE, [front], loc=(-0.16, 0.0), rot=-6)
    cap("cap", BLACK, (0.5, 0.14, 0.03), rot=200)
    rbf_tag("tag", BLACK, INK_W, [(0.3, -0.3, 0.0016), (0.42, -0.27, 0.0016), (0.52, -0.31, 0.0016), (0.62, -0.26, 0.0016)])
    flatlay_lights(300, 55)
    camera((0.15, -1.9, 2.45), (0.15, 0.0, 0.0), lens=58)
    render("bone")


def shot_bomber(back=False):
    reset(1600, 1000, 160)
    world((0.6, 0.6, 0.6, 1), 0.08)
    ground(surface("concrete", lin("6f7271"), rough=0.85, bump=("noise", 30, 0.25)))
    if back:
        bomber("bomber_b", back=True, loc=(0.0, 0.0), rot=-2)
        camera((0, 0, 3.4), (0, 0, 0), lens=80)
    else:
        bomber("bomber", loc=(-0.28, 0.0), rot=2)
        rbf_tag("tag_a", BLACK, INK_W, [(0.36, 0.2, 0.0016), (0.5, 0.17, 0.0016), (0.62, 0.21, 0.0016), (0.7, 0.15, 0.0016)])
        rbf_tag("tag_b", BONE, lin("0a0a0a"), [(0.34, -0.12, 0.0016), (0.47, -0.07, 0.0016), (0.6, -0.1, 0.0016), (0.7, -0.05, 0.0016)], flipped=True)
        camera((0.0, 0, 4.2), (0.0, 0, 0), lens=80)
    flatlay_lights(170, 30)
    render("bomber_back" if back else "bomber")


def shot_rbf():
    reset(1600, 1000, 200)
    world((0.5, 0.55, 0.6, 1), 0.04)
    g = plane("nylon", 1.2, 1.2, surface("nyl", NYLON, rough=0.55, sheen=0.25), sub=500)
    for p in g.data.polygons:
        p.use_smooth = True
    add_wrinkle(g, (wrinkle_tex("g_wr", 0.12, 1), 0.024))
    rbf_tag("tag_a", BLACK, INK_W, [(-0.2, 0.03, 0.017), (-0.08, 0.05, 0.019), (0.04, 0.02, 0.022), (0.13, -0.01, 0.05), (0.16, 0.03, 0.09)])
    rbf_tag("tag_b", BONE, lin("0a0a0a"), [(-0.17, -0.07, 0.017), (-0.04, -0.09, 0.018), (0.08, -0.06, 0.02), (0.18, -0.09, 0.022)], flipped=True)
    rbf_tag("tag_c", RBF_RED, INK_W, [(-0.15, -0.17, 0.017), (-0.03, -0.16, 0.018), (0.09, -0.19, 0.02), (0.2, -0.16, 0.024)])
    light("AREA", (-0.6, 0.3, 0.7), (0, 0, 0), energy=32, size=0.8)
    light("AREA", (0.6, -0.8, 0.4), (0, 0, 0), energy=10, size=1.0)
    camera((0.16, -0.72, 0.38), (-0.02, -0.07, 0.02), lens=62, dof=((-0.02, -0.08, 0.02), 6.3))
    render("rbf")


def shot_facade():
    reset(1600, 1000, 256)
    world((0.006, 0.009, 0.02, 1), 1.0)
    asphalt = surface("asphalt", lin("0d0e10"), rough=0.12, bump=("noise", 4, 0.3))
    ground(asphalt, 300)
    conc = surface("concrete", lin("4a4b4c"), rough=0.85, bump=("noise", 8, 0.2))
    light("SUN", (0, 0, 10), (8, 12, 0), energy=0.08, color=(0.6, 0.7, 1.0))
    dark = surface("core", lin("0b0c0d"), rough=0.6)
    box("walk", (-40, -10, 0), (40, -6.6, 0.15), conc)
    box("core", (-18, -6, 0), (18, 8, 13.2), dark)
    for z0, z1 in ((0, 0.6), (3.4, 4.3), (7.2, 8.1), (10.8, 13.2)):
        box("band", (-18.3, -6.6, z0), (18.3, -6.0, z1), conc)
    xs = [-18 + 2.4 * k for k in range(16)]
    for x in xs:
        box("fin", (x - 0.09, -6.5, 0.6), (x + 0.09, -6.0, 10.8), conc)
    wm = windows_mat()
    lobby = surface("lobby", lin("f3ead8"), rough=0.5, emission=1.6)
    for z0, z1 in ((0.6, 3.4), (4.3, 7.2), (8.1, 10.8)):
        for x in xs[:-1]:
            cx = x + 1.2
            if z0 < 1 and abs(cx) < 2.5:
                plane("lobby", 2.2, z1 - z0 - 0.05, lobby, loc=(cx, -5.99, (z0 + z1) / 2), rot=(90, 0, 0))
                continue
            plane("win", 2.2, z1 - z0 - 0.1, wm, loc=(cx, -6.01, (z0 + z1) / 2), rot=(90, 0, 0))
    plane("glass", 36, 10.2, glass_mat(), loc=(0, -6.42, 5.7), rot=(90, 0, 0))
    lh = 2.0
    lw = lh * LOGO_AR
    plane("logo", lw, lh, emissive_logo("logo", (0, 0, lw, lh), "XY", strength=14), loc=(0, -6.63, 12.0), rot=(90, 0, 0))
    light("AREA", (0, -8.5, 13.5), (0, -6.6, 12), energy=900, size=6, color=(1, 0.92, 0.82))
    pole = surface("pole", lin("2c2d2e"), rough=0.4, metal=1.0)
    lamp = surface("lamp", lin("fff1d6"), rough=0.4, emission=30)
    flags = {"black": surface("flag_b", BLACK, rough=0.8, sheen=0.4, decals=[{"img": os.path.join(ART, "flag_black.png"), "uv": True, "raise": 0}]),
             "bone": surface("flag_w", BONE, rough=0.8, sheen=0.4, decals=[{"img": os.path.join(ART, "flag_bone.png"), "uv": True, "raise": 0}])}
    for x, y, pair in ((-11.5, -15.5, ("black", "bone")), (5.0, -11.0, ("bone", "black"))):
        cylinder("pole", (x, y, 3.6), 0.08, 7.2, pole)
        box("head", (x - 0.25, y - 0.2, 7.15), (x + 0.6, y + 0.2, 7.3), pole)
        plane("lampface", 0.8, 0.35, lamp, loc=(x + 0.18, y, 7.14), rot=(180, 0, 0))
        light("SPOT", (x + 0.18, y, 7.0), (x + 0.6, y - 0.4, 0), energy=2500, size=0.3, color=(1, 0.8, 0.55), spot=(95, 0.6))
        for side, key in ((-1, pair[0]), (1, pair[1])):
            fx = x + side * 0.52
            for z in (5.8, 3.4):
                cylinder("arm", (fx - side * 0.04, y, z), 0.018, 0.9, pole, rot=(0, 90, 0))
            f = plane("flag", 0.8, 2.0, flags[key], loc=(fx + side * 0.02, y - 0.05, 4.6), rot=(90, 0, 20), sub=24)
            wv = bpy.data.textures.new("wave", "CLOUDS")
            wv.noise_scale = 0.6
            d = f.modifiers.new("wave", "DISPLACE")
            d.texture, d.strength = wv, 0.06
    camera((-15.5, -26.0, 1.6), (-3.0, -6.0, 5.8), lens=24)
    render("facade")


def shot_booth():
    reset(1600, 1000, 192)
    world((0.5, 0.5, 0.5, 1), 0.03)
    ground(surface("carpet", lin("2c2d2f"), rough=0.95, bump=("noise", 300, 0.3)), 40)
    blk = surface("blk", lin("0b0b0b"), rough=0.5)
    box("wall", (-2.0, 0.0, 0.0), (2.0, 0.12, 2.5), blk)
    box("side", (-2.12, -2.2, 0.0), (-2.0, 0.12, 2.5), blk)
    tw = surface("tradewall", BLACK, rough=0.7, emission=0.9, decals=[{"img": os.path.join(ART, "tradewall.png"), "uv": True, "raise": 0}])
    plane("print", 4.0, 2.5, tw, loc=(0, -0.003, 1.25), rot=(90, 0, 0))
    box("counter", (0.2, -1.75, 0), (1.8, -1.15, 1.0), blk)
    ct = surface("counterprint", BLACK, rough=0.5, decals=[{"img": os.path.join(ART, "counter.png"), "uv": True, "raise": 0}])
    plane("cprint", 1.6, 0.8, ct, loc=(1.0, -1.752, 0.55), rot=(90, 0, 0))
    box("top", (0.17, -1.78, 1.0), (1.83, -1.12, 1.04), surface("top", BONE, rough=0.35), bevel=0.004)
    ru = surface("rollup", BLACK, rough=0.6, decals=[{"img": os.path.join(ART, "rollup.png"), "uv": True, "raise": 0}])
    plane("rollup", 0.85, 2.0, ru, loc=(2.45, -1.3, 1.1), rot=(90, 0, -18))
    alu = surface("alu", lin("9a9c9e"), rough=0.3, metal=1.0)
    cas = box("cassette", (0.9, -1.12, 0.0), (1.8, -0.9, 0.1), alu, bevel=0.01)
    cas.rotation_euler = (0, 0, math.radians(-18))
    cas.location = (2.45, -1.32, 0.05)
    light("AREA", (0, -1.6, 3.4), (0, -0.6, 0.8), energy=700, size=3)
    light("SPOT", (-1.2, -1.2, 3.1), (-1.0, 0, 1.4), energy=900, size=0.1, spot=(50, 0.5))
    light("SPOT", (1.2, -1.2, 3.1), (1.0, 0, 1.4), energy=900, size=0.1, spot=(50, 0.5))
    light("AREA", (3.5, -5.0, 2.2), (0, -1, 1), energy=500, size=3)
    camera((-2.3, -5.9, 1.65), (0.35, -0.6, 1.15), lens=29)
    render("booth")


def shot_reception():
    reset(1600, 1000, 192)
    world((0.5, 0.5, 0.5, 1), 0.04)
    ground(surface("floor", lin("6b6a66"), rough=0.22, bump=("noise", 6, 0.1)), 30)
    plaster = surface("plaster", BONE, rough=0.92, bump=("plaster", 90, 0.12))
    plane("wall", 9, 3.4, plaster, loc=(0, 0, 1.7), rot=(90, 0, 0))
    plane("wall2", 6, 3.4, plaster, loc=(-4.5, -3, 1.7), rot=(90, 0, 90))
    W, H = 2.64, 1.1
    mask = os.path.join(ART, "logo_mask.png")
    lm, nt = mat_new("letters")
    L = nt.links
    out = node(nt, "ShaderNodeOutputMaterial")
    tc = node(nt, "ShaderNodeTexCoord")
    tex = node(nt, "ShaderNodeTexImage", image=image(mask, noncolor=True), interpolation="Cubic")
    L.new(tc.outputs["UV"], tex.inputs[0])
    pl = nt.nodes.new("ShaderNodeBsdfPrincipled")
    pl.inputs["Base Color"].default_value = BONE
    pl.inputs["Roughness"].default_value = 0.92
    mt = nt.nodes.new("ShaderNodeBsdfPrincipled")
    mt.inputs["Base Color"].default_value = lin("1a1a1a")
    mt.inputs["Metallic"].default_value = 1.0
    mt.inputs["Roughness"].default_value = 0.32
    try:
        mt.inputs["Anisotropic"].default_value = 0.6
    except KeyError:
        pass
    ms = node(nt, "ShaderNodeMixShader")
    L.new(math_op(nt, "GREATER_THAN", tex.outputs["Color"], 0.5), ms.inputs[0])
    L.new(pl.outputs[0], ms.inputs[1])
    L.new(mt.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], out.inputs["Surface"])
    g = plane("letters", W, H, lm, loc=(0, -0.002, 1.85), rot=(90, 0, 0), sub=1100)
    t = bpy.data.textures.new("mask", "IMAGE")
    t.image = image(mask, noncolor=True)
    d = g.modifiers.new("relief", "DISPLACE")
    d.texture, d.texture_coords, d.strength, d.mid_level, d.direction = t, "UV", 0.025, 0.0, "NORMAL"
    blk = surface("desk", lin("0b0b0b"), rough=0.55)
    box("desk", (-1.1, -2.1, 0), (1.1, -1.4, 1.02), blk, bevel=0.005)
    box("desktop", (-1.13, -2.13, 1.02), (1.13, -1.37, 1.06), surface("desktop", lin("d9d8c4"), rough=0.3), bevel=0.004)
    dec = surface("decal", BONE, rough=0.6, decals=[{"img": os.path.join(ART, "counter.png"), "uv": True, "raise": 0}])
    for x in (-1.2, 0.0, 1.2):
        light("SPOT", (x, -0.45, 3.3), (x, 0.0, 1.6), energy=420, size=0.05, spot=(55, 0.6), color=(1, 0.93, 0.84))
    light("AREA", (2.5, -6.5, 2.4), (0, -1, 1.2), energy=500, size=3)
    light("AREA", (0, -2.5, 3.6), (0, -2.5, 0), energy=250, size=3)
    del dec
    camera((1.7, -6.2, 1.55), (0.0, 0.0, 1.45), lens=35)
    render("reception")


def shot_wayfinding():
    reset(1600, 1000, 192)
    world((0.5, 0.5, 0.5, 1), 0.05)
    plane("wall", 6, 4, surface("concrete", lin("8a8b89"), rough=0.88, bump=("plaster", 25, 0.35)), loc=(0, 0, 1.6), rot=(90, 0, 0))
    ground(surface("floor", lin("3a3a39"), rough=0.3, bump=("noise", 10, 0.1)), 10)
    face = surface("plate", BLACK, rough=0.35, decals=[{"img": os.path.join(ART, "wayfinding.png"), "uv": True, "rough": 0.55, "raise": 0.1}])
    p = plane("plate", 0.8, 0.36, face, loc=(0, -0.032, 1.55), rot=(90, 0, 0))
    p.data.materials.append(surface("plate_rim", BLACK, rough=0.4))
    so = p.modifiers.new("s", "SOLIDIFY")
    so.thickness, so.material_offset, so.material_offset_rim = 0.01, 1, 1
    bv = p.modifiers.new("b", "BEVEL")
    bv.width, bv.segments = 0.0015, 2
    steel = surface("steel", lin("c0c2c3"), rough=0.25, metal=1.0)
    for x in (-0.37, 0.37):
        for z in (1.39, 1.71):
            cylinder("standoff", (x, -0.02, z), 0.009, 0.04, steel, rot=(90, 0, 0))
            cylinder("cap", (x, -0.0405, z), 0.0095, 0.004, steel, rot=(90, 0, 0))
    light("SPOT", (0.9, -0.5, 2.9), (0, 0, 1.5), energy=260, size=0.05, spot=(60, 0.7), color=(1, 0.95, 0.88))
    light("AREA", (-1.6, -2.2, 1.6), (0, 0, 1.5), energy=60, size=2)
    camera((-0.75, -1.55, 1.5), (0.02, 0, 1.53), lens=50)
    render("wayfinding")


ALL = {"tees": shot_tees, "bone": shot_bone, "bomber": shot_bomber, "bomber_back": lambda: shot_bomber(True),
       "rbf": shot_rbf, "facade": shot_facade, "booth": shot_booth, "reception": shot_reception, "wayfinding": shot_wayfinding}

for key in SHOTS or list(ALL):
    ALL[key]()
