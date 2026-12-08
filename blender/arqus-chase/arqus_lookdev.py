"""
Arqus — "Chase", look development v2: the shot after the Apollo-undocking
reference. The camera looks straight down from ~90 m above two spacecraft in
side profile; the Alps run underneath, 700 km below; one hard sun from the top
right. The pull-back rises straight up off the Earth to the constellation.

True scale, in metres. The Earth's centre sits 7,078 km below the origin so the
craft (near the origin) keep full float precision.

Needs Blender 4.2+ (tested on 5.3), Cycles, and these files in CFG["SPACE_DIR"]:
  s2_alps.jpg + bounds.json   Sentinel-2 cloudless 2016 mosaic (EOX, CC BY 4.0:
                              "Sentinel-2 cloudless - https://s2maps.eu by EOX IT
                              Services GmbH (Contains modified Copernicus Sentinel
                              data 2016)") in Web Mercator, with its lon/lat bounds
  bmng_10800.jpg              NASA Blue Marble Next Generation, June (NASA Earth Observatory)
  starmap_2020_4k.exr         NASA SVS Deep Star Maps 2020 (credit NASA/SVS)
and, from the website, earth_night_*.jpg and earth_bump_roughness_clouds_*.jpg
in CFG["EARTH_DIR"].

Reuses the first script (arqus_chase.py, same folder) for helpers and the
constellation, which it builds in its own units and scales up to metres.
"""

import json
import math
import os
import types

import bpy
import bmesh
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else ""

CFG = {
    "SPACE_DIR": "",
    "EARTH_DIR": "",
    "WIDTH": 1920,
    "SAMPLES": 64,
    "CHASE_LAT": 46.2,      # under the chase: the Valais Alps
    "CHASE_LON": 7.6,
    "GROUND_SPEEDUP": 2.0,  # the ground runs at twice orbital speed, for drama
}

R = 6378137.0            # Earth radius, m
H = 700000.0             # altitude of the chase, m
EC = Vector((0.0, 0.0, -(R + H)))   # the Earth's centre
SR = R / 1000.0          # the first script's units → metres
SUN_DIR = Vector((0.68, 0.55, 0.48)).normalized()   # toward the Sun: top right, grazing
# both craft roll toward the camera, so it sees them near side-on, as in the
# Apollo reference: turrets in profile, wings foreshortened
ROLL_S = -math.radians(60)
ROLL_T = -math.radians(50)

A = None                 # the first script, loaded as a module


def load_v1():
    global A
    p = os.path.join(HERE, "arqus_chase.py")
    m = types.ModuleType("arqus_chase")
    m.__file__ = p
    exec(compile(open(p, encoding="utf-8").read(), p, "exec"), m.__dict__)
    A = m
    return m


# ── materials ────────────────────────────────────────────────────────────────


def _n(nt, kind, **inputs):
    node = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k in node.inputs:
            node.inputs[k].default_value = v
        else:
            setattr(node, k, v)
    return node


def pbr(name, color, metal=0.0, rough=0.5, aniso=0.0, coat=0.0, crinkle=0.0, lines=0.0, stripes=0.0, emit=None, strength=0.0):
    """A Principled material with optional surface detail: crinkled foil,
    panel lines (grooves), radiator stripes."""
    m = A.mat_surface(name, color, metal, rough, emit=emit, strength=strength)
    nt = m.node_tree
    p = nt.nodes["BSDF"]
    for key, val in (("Anisotropic", aniso), ("Coat Weight", coat)):
        if key in p.inputs:
            p.inputs[key].default_value = val
    if not (crinkle or lines or stripes):
        return m
    tc = nt.nodes.new("ShaderNodeTexCoord")
    height = None

    def add(a, b):
        if a is None:
            return b
        s = _n(nt, "ShaderNodeMath", operation="ADD")
        nt.links.new(a, s.inputs[0])
        nt.links.new(b, s.inputs[1])
        return s.outputs[0]
    if crinkle:
        no = _n(nt, "ShaderNodeTexNoise", Scale=3.2, Detail=8.0, Roughness=0.62, Distortion=1.6)
        nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
        vo = _n(nt, "ShaderNodeTexVoronoi", Scale=1.8)
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        mix = _n(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
        nt.links.new(vo.outputs["Distance"], mix.inputs[0])
        mix.inputs[1].default_value = 0.6
        nt.links.new(no.outputs["Fac"], mix.inputs[2])
        sc = _n(nt, "ShaderNodeMath", operation="MULTIPLY")
        nt.links.new(mix.outputs[0], sc.inputs[0])
        sc.inputs[1].default_value = crinkle
        height = add(height, sc.outputs[0])
        # the foil's colour wanders a little with the folds
        hue = _n(nt, "ShaderNodeHueSaturation")
        hue.inputs["Color"].default_value = (*color, 1)
        nt.links.new(no.outputs["Fac"], hue.inputs["Value"])
        hue.inputs["Hue"].default_value = 0.5
        hue.inputs["Saturation"].default_value = 1.0
        rmp = _n(nt, "ShaderNodeMapRange")
        nt.links.new(no.outputs["Fac"], rmp.inputs["Value"])
        rmp.inputs["To Min"].default_value = 0.8
        rmp.inputs["To Max"].default_value = 1.15
        nt.links.new(rmp.outputs["Result"], hue.inputs["Value"])
        nt.links.new(hue.outputs["Color"], p.inputs["Base Color"])
    if lines:
        br = _n(nt, "ShaderNodeTexBrick", offset=0.0, squash=1.0)
        br.inputs["Scale"].default_value = 1.4
        br.inputs["Mortar Size"].default_value = 0.012
        br.inputs["Brick Width"].default_value = 0.9
        br.inputs["Row Height"].default_value = 0.45
        br.inputs["Color1"].default_value = (1, 1, 1, 1)
        br.inputs["Color2"].default_value = (1, 1, 1, 1)
        br.inputs["Mortar"].default_value = (0, 0, 0, 1)
        nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
        sc = _n(nt, "ShaderNodeMath", operation="MULTIPLY")
        nt.links.new(br.outputs["Fac"], sc.inputs[0])
        sc.inputs[1].default_value = -lines
        height = add(height, sc.outputs[0])
    if stripes:
        wv = _n(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="X")
        wv.inputs["Scale"].default_value = 3.0
        wv.inputs["Distortion"].default_value = 0.0
        nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
        sc = _n(nt, "ShaderNodeMath", operation="MULTIPLY")
        nt.links.new(wv.outputs["Fac"], sc.inputs[0])
        sc.inputs[1].default_value = stripes
        height = add(height, sc.outputs[0])
    bump = _n(nt, "ShaderNodeBump", Strength=0.32, Distance=0.02)
    nt.links.new(height, bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


def cells(name, cell, line, size=0.16):
    m = pbr(name, cell, 0.3, 0.12, coat=1.0)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = _n(nt, "ShaderNodeTexBrick", offset=0.0, squash=1.0)
    br.inputs["Scale"].default_value = 0.5 / size
    br.inputs["Mortar Size"].default_value = 0.02
    br.inputs["Brick Width"].default_value = 0.5
    br.inputs["Row Height"].default_value = 0.5
    br.inputs["Color1"].default_value = (*cell, 1)
    br.inputs["Color2"].default_value = (*[c * 1.25 for c in cell], 1)
    br.inputs["Mortar"].default_value = (*line, 1)
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], nt.nodes["BSDF"].inputs["Base Color"])
    return m


def bevel(ob, w=0.015, seg=2):
    md = ob.modifiers.new("Bevel", "BEVEL")
    md.width = w
    md.segments = seg
    md.limit_method = "ANGLE"
    md.angle_limit = math.radians(35)
    return ob


def part(name, geo, mat, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, bev=0.015, smooth=False):
    ob = A.mesh_obj(name, geo, mat, loc, rot, parent, smooth_shade=smooth)
    if bev:
        bevel(ob, bev)
    return ob


# ── the Earth: Blue Marble globe, the Sentinel-2 Alps, clouds, atmosphere ────


def _math(nt, op, a=None, b=None, va=None, vb=None, c=None):
    n = nt.nodes.new("ShaderNodeMath")
    n.operation = op
    for i, (s, v) in enumerate(((a, va), (b, vb))):
        if s is not None:
            nt.links.new(s, n.inputs[i])
        elif v is not None:
            n.inputs[i].default_value = v
    if c is not None:
        n.inputs[2].default_value = c
    return n.outputs[0]


def _lonlat(nt):
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nrm = _n(nt, "ShaderNodeVectorMath", operation="NORMALIZE")
    nt.links.new(tc.outputs["Object"], nrm.inputs[0])
    xyz = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(nrm.outputs["Vector"], xyz.inputs[0])
    lon = _math(nt, "ARCTAN2", xyz.outputs["Y"], xyz.outputs["X"])
    lat = _math(nt, "ARCSINE", xyz.outputs["Z"])
    return lon, lat, tc


def _img(nt, path, color=True, interp="Cubic"):
    node = nt.nodes.new("ShaderNodeTexImage")
    node.image = bpy.data.images.load(path, check_existing=True)
    node.interpolation = interp
    node.extension = "EXTEND"
    if not color:
        node.image.colorspace_settings.name = "Non-Color"
    return node


def _find(d, stem):
    import glob
    hits = sorted(glob.glob(os.path.join(d, stem + "*")))
    return hits[-1] if hits else None


def build_earth():
    sd, ed = CFG["SPACE_DIR"], CFG["EARTH_DIR"]
    b = json.load(open(os.path.join(sd, "bounds.json")))
    m, nt, out = A._new_mat("Earth")
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.name = "BSDF"
    lon, lat, tc = _lonlat(nt)

    # global: equirectangular Blue Marble
    u = _math(nt, "MULTIPLY_ADD", lon, vb=1 / (2 * math.pi), c=0.5)
    v = _math(nt, "MULTIPLY_ADD", lat, vb=1 / math.pi, c=0.5)
    uv = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(u, uv.inputs["X"])
    nt.links.new(v, uv.inputs["Y"])
    day = _img(nt, os.path.join(sd, "bmng_10800.jpg"))
    nt.links.new(uv.outputs[0], day.inputs["Vector"])

    # the Alps: Sentinel-2 in Web Mercator, blended in with soft edges
    def merc(deg):
        r = math.radians(deg)
        return math.log(math.tan(math.pi / 4 + r / 2))
    l0, l1 = math.radians(b["lon0"]), math.radians(b["lon1"])
    m0, m1 = merc(b["lat0"]), merc(b["lat1"])
    pu = _math(nt, "MULTIPLY_ADD", lon, vb=1 / (l1 - l0), c=-l0 / (l1 - l0))
    mlat = _math(nt, "LOGARITHM", _math(nt, "TANGENT", _math(nt, "MULTIPLY_ADD", lat, vb=0.5, c=math.pi / 4)), vb=math.e)
    pv = _math(nt, "MULTIPLY_ADD", mlat, vb=1 / (m1 - m0), c=-m0 / (m1 - m0))
    puv = nt.nodes.new("ShaderNodeCombineXYZ")
    nt.links.new(pu, puv.inputs["X"])
    nt.links.new(pv, puv.inputs["Y"])
    s2 = _img(nt, os.path.join(sd, "s2_alps.jpg"))
    nt.links.new(puv.outputs[0], s2.inputs["Vector"])
    edge = _math(nt, "MINIMUM", _math(nt, "MINIMUM", pu, _math(nt, "SUBTRACT", va=1.0, b=pu)),
                 _math(nt, "MINIMUM", pv, _math(nt, "SUBTRACT", va=1.0, b=pv)))
    mask = nt.nodes.new("ShaderNodeMapRange")
    mask.interpolation_type = "SMOOTHSTEP"
    nt.links.new(edge, mask.inputs["Value"])
    mask.inputs["From Min"].default_value = 0.0
    mask.inputs["From Max"].default_value = 0.06
    # Sentinel-2 cloudless is a touch brighter and greener than Blue Marble
    s2g = nt.nodes.new("ShaderNodeHueSaturation")
    s2g.inputs["Saturation"].default_value = 0.85
    s2g.inputs["Value"].default_value = 0.92
    nt.links.new(s2.outputs["Color"], s2g.inputs["Color"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    nt.links.new(mask.outputs["Result"], mix.inputs["Factor"])
    nt.links.new(day.outputs["Color"], mix.inputs[6])
    nt.links.new(s2g.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], p.inputs["Base Color"])

    # roughness: water shines (the website's packed map: g = roughness)
    packed = _find(ed, "earth_bump_roughness_clouds")
    if packed:
        pk = _img(nt, packed, color=False)
        nt.links.new(uv.outputs[0], pk.inputs["Vector"])
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(pk.outputs["Color"], sep.inputs[0])
        rr = nt.nodes.new("ShaderNodeMapRange")
        nt.links.new(sep.outputs[1], rr.inputs["Value"])
        rr.inputs["To Min"].default_value = 0.28
        rr.inputs["To Max"].default_value = 0.9
        nt.links.new(rr.outputs["Result"], p.inputs["Roughness"])
    # city lights on the night side
    night = _find(ed, "earth_night")
    if night:
        ni = _img(nt, night)
        nt.links.new(uv.outputs[0], ni.inputs["Vector"])
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        dot = _n(nt, "ShaderNodeVectorMath", operation="DOT_PRODUCT")
        dot.inputs[1].default_value = tuple(SUN_DIR)
        nt.links.new(geo.outputs["Normal"], dot.inputs[0])
        nm = nt.nodes.new("ShaderNodeMapRange")
        nt.links.new(dot.outputs["Value"], nm.inputs["Value"])
        nm.inputs["From Min"].default_value = -0.12
        nm.inputs["From Max"].default_value = 0.1
        nm.inputs["To Min"].default_value = 3.0
        nm.inputs["To Max"].default_value = 0.0
        nt.links.new(ni.outputs["Color"], A._input(p, "Emission Color", "Emission"))
        nt.links.new(nm.outputs["Result"], A._input(p, "Emission Strength"))
    nt.links.new(p.outputs[0], out.inputs[0])

    earth = A.mesh_obj("Earth", A.g_sphere(R, 512, 256), m, smooth_shade=True)
    earth.location = EC
    earth.rotation_mode = "QUATERNION"
    lat0, lon0 = math.radians(CFG["CHASE_LAT"]), math.radians(CFG["CHASE_LON"])
    here = Vector((math.cos(lat0) * math.cos(lon0), math.cos(lat0) * math.sin(lon0), math.sin(lat0)))
    north = (Vector((0, 0, 1)) - here * here.z).normalized()
    east = north.cross(here)
    q0 = Matrix((east, north, here)).transposed().inverted().to_quaternion()
    # the ground runs west under us: the Earth turns about the north (+Y) axis
    w = 7500.0 * CFG["GROUND_SPEEDUP"] / (R + H)
    frames = list(range(1, A.fr(A.SECONDS) + 1, 2))
    A.bake(earth, "rotation_quaternion", frames,
           [Quaternion(Vector((0, 1, 0)), -w * A.ts(f)) @ q0 for f in frames])

    build_clouds(earth, packed)
    build_atmosphere()
    return "Earth: Blue Marble + Sentinel-2 Alps, clouds, atmosphere"


def build_clouds(earth, packed):
    """Cumulus fields 7 km up: procedural detail, gathered into systems by a
    slower noise, plus the global cloud map for the far view. They cast real
    shadows on the ground."""
    m, nt, out = A._new_mat("Clouds")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    fine = _n(nt, "ShaderNodeTexNoise", Scale=1 / 9000.0, Detail=14.0, Roughness=0.62, Distortion=0.35)
    nt.links.new(tc.outputs["Object"], fine.inputs["Vector"])
    big = _n(nt, "ShaderNodeTexNoise", Scale=1 / 220000.0, Detail=4.0, Roughness=0.5)
    nt.links.new(tc.outputs["Object"], big.inputs["Vector"])
    f = nt.nodes.new("ShaderNodeMapRange")
    nt.links.new(fine.outputs["Fac"], f.inputs["Value"])
    f.inputs["From Min"].default_value = 0.53
    f.inputs["From Max"].default_value = 0.68
    g = nt.nodes.new("ShaderNodeMapRange")
    nt.links.new(big.outputs["Fac"], g.inputs["Value"])
    g.inputs["From Min"].default_value = 0.47
    g.inputs["From Max"].default_value = 0.62
    fac = _math(nt, "MULTIPLY", f.outputs["Result"], g.outputs["Result"])
    if packed:
        lon, lat, _ = _lonlat(nt)
        u = _math(nt, "MULTIPLY_ADD", lon, vb=1 / (2 * math.pi), c=0.5)
        v = _math(nt, "MULTIPLY_ADD", lat, vb=1 / math.pi, c=0.5)
        uv = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(u, uv.inputs["X"])
        nt.links.new(v, uv.inputs["Y"])
        pk = _img(nt, packed, color=False)
        nt.links.new(uv.outputs[0], pk.inputs["Vector"])
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(pk.outputs["Color"], sep.inputs[0])
        gc = nt.nodes.new("ShaderNodeMapRange")
        nt.links.new(sep.outputs[2], gc.inputs["Value"])
        gc.inputs["From Min"].default_value = 0.25
        gc.inputs["From Max"].default_value = 0.9
        gc.inputs["To Max"].default_value = 0.9
        # the global map is 10 km a pixel: only from far out, never over the chase
        cd = nt.nodes.new("ShaderNodeCameraData")
        far = nt.nodes.new("ShaderNodeMapRange")
        nt.links.new(cd.outputs["View Distance"], far.inputs["Value"])
        far.inputs["From Min"].default_value = 1.5e6
        far.inputs["From Max"].default_value = 4e6
        # and the cumulus detail fades out as the camera climbs, before it
        # turns to speckle (it is ~9 km a puff)
        near = nt.nodes.new("ShaderNodeMapRange")
        nt.links.new(cd.outputs["View Distance"], near.inputs["Value"])
        near.inputs["From Min"].default_value = 1.2e6
        near.inputs["From Max"].default_value = 3e6
        near.inputs["To Min"].default_value = 1.0
        near.inputs["To Max"].default_value = 0.0
        fac = _math(nt, "MULTIPLY", fac, near.outputs["Result"])
        fac = _math(nt, "MAXIMUM", fac, _math(nt, "MULTIPLY", gc.outputs["Result"], far.outputs["Result"]))
    dif = _n(nt, "ShaderNodeBsdfDiffuse", Color=(0.92, 0.93, 0.95, 1))
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fac, mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(dif.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    A._blended(m)
    cl = A.mesh_obj("Clouds", A.g_sphere(R + 7000.0, 512, 256), m, smooth_shade=True)
    cl.parent = earth


def build_atmosphere():
    """A homogeneous scattering shell 80 km deep: a faint blue haze looking
    down, a bright rim at the limb."""
    m, nt, out = A._new_mat("Atmosphere")
    vs = _n(nt, "ShaderNodeVolumeScatter", Density=1.3e-6, Anisotropy=0.0)
    vs.inputs["Color"].default_value = (0.32, 0.55, 1.0, 1)
    va = _n(nt, "ShaderNodeVolumeAbsorption", Density=0.25e-6)
    va.inputs["Color"].default_value = (0.75, 0.85, 1.0, 1)
    add = nt.nodes.new("ShaderNodeAddShader")
    nt.links.new(vs.outputs[0], add.inputs[0])
    nt.links.new(va.outputs[0], add.inputs[1])
    nt.links.new(add.outputs[0], out.inputs["Volume"])
    atm = A.mesh_obj("Atmosphere", A.g_sphere(R + 80000.0, 512, 256), m, smooth_shade=True)
    atm.location = EC
    try:
        atm.visible_shadow = False
    except Exception:
        pass


def build_world():
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.35
    star = os.path.join(CFG["SPACE_DIR"], "starmap_2020_4k.exr")
    if os.path.exists(star):
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(star, check_existing=True)
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])
    try:   # the stars light nothing
        w.cycles_visibility.diffuse = False
        w.cycles_visibility.glossy = False
    except Exception:
        pass
    sun = bpy.data.lights.new("Sun", "SUN")
    sun.energy = 5.0
    sun.angle = math.radians(0.53)
    sun.color = A.srgb((255, 244, 230))
    ob = A.add_obj("Sun", sun)
    ob.rotation_mode = "QUATERNION"
    ob.rotation_quaternion = SUN_DIR.to_track_quat("Z", "Y")
    A.setup_compositor()


# ── the two spacecraft, at real size ─────────────────────────────────────────


CRAFT = {}


def build_craft():
    """Ours: a dark octagonal bus with a gold-foiled aft end, white radiators,
    a bone laser turret on top, an octagonal EW array as its nose, two canted
    wings. Theirs: a silver-foiled box with a big dish, one wing and an optics
    port looking back at us. Both generic; neither is a real spacecraft."""
    g = A.g_box
    hull = pbr("Hull", A.srgb((38, 40, 44)), 0.6, 0.38, aniso=0.3, lines=0.6)
    bone = pbr("Bone", A.BONE, 0.05, 0.45, lines=0.3)
    gold = pbr("Gold MLI", A.srgb((206, 150, 60)), 1.0, 0.22, aniso=0.6, crinkle=1.0)
    silver = pbr("Silver MLI", A.srgb((210, 212, 216)), 1.0, 0.24, aniso=0.6, crinkle=1.0)
    rad = pbr("Radiator", A.srgb((222, 222, 216)), 0.0, 0.55, stripes=0.25)
    dark = pbr("Dark Metal", A.srgb((22, 22, 24)), 1.0, 0.32, aniso=0.5)
    steel = pbr("Steel", A.srgb((150, 154, 160)), 1.0, 0.3, aniso=0.4)
    sol = cells("Solar Cells", A.srgb((10, 16, 34)), A.srgb((150, 160, 175)))
    lens = pbr("Laser Lens", A.srgb((20, 4, 4)), 0.0, 0.05, coat=1.0, emit=A.RED, strength=0.2)
    array = pbr("EW Elements", A.srgb((30, 31, 34)), 0.4, 0.4, emit=A.BONE, strength=0.05)

    def oct_prism(r1, r2, depth):
        def b(bm):
            bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=r1, radius2=r2, depth=depth,
                                  matrix=Matrix.Rotation(math.pi / 2, 4, "Y") @ Matrix.Rotation(math.pi / 8, 4, "Z"))
        return b

    S = A.empty("SENTINEL")
    part("S Bus", oct_prism(0.82, 0.82, 2.4), hull, (0.0, 0, 0), parent=S, bev=0.02)
    part("S Aft MLI", oct_prism(0.84, 0.84, 0.85), gold, (-1.05, 0, 0), parent=S, bev=0.03)
    part("S Fore", oct_prism(0.82, 0.62, 0.42), hull, (1.41, 0, 0), parent=S, bev=0.015)
    for s in (1, -1):
        part("S Radiator", g(1.3, 0.025, 0.55), rad, (0.2, s * 0.8, 0.0), parent=S, bev=0.006)
    part("S Radiator Top", g(1.1, 0.5, 0.025), rad, (-0.15, 0.0, 0.8), parent=S, bev=0.006)
    # engine: a bell, its throat, a heat shield ring
    bell = part("S Bell", A.g_lathe([(0.17 + 0.3 * (k / 10) ** 1.6, -0.75 * k / 10) for k in range(11)], 48), dark,
                (-1.5, 0, 0), (0, -math.pi / 2, 0), parent=S, bev=0, smooth=True)
    bell.modifiers.new("Solid", "SOLIDIFY").thickness = 0.015
    part("S Throat", A.g_cyl(0.24, 0.2, 0.12, "X", 32), steel, (-1.5, 0, 0), parent=S, bev=0.005, smooth=True)
    # RCS quads, two visible from above
    for s in (1, -1):
        q = A.empty("S RCS", (0.55, s * 0.62, 0.62), parent=S)
        part("S RCS Box", g(0.2, 0.2, 0.12), hull, parent=q, bev=0.01)
        for d in ((1, 0, 0), (-1, 0, 0), (0, s, 0)):
            dv = Vector(d)
            part("S RCS Nozzle", A.g_cyl(0.025, 0.045, 0.07, "Z", 16), steel, tuple(dv * 0.13),
                 tuple(Vector((0, 0, 1)).rotation_difference(dv).to_euler()), parent=q, bev=0, smooth=True)
    # the laser turret on top
    part("S Turret Ring", A.g_cyl(0.32, 0.29, 0.1, "Z", 48), bone, (0.75, 0, 0.83), parent=S, bev=0.01, smooth=True)
    T = A.empty("S TURRET", (0.75, 0, 1.08), parent=S)
    T.rotation_mode = "QUATERNION"
    for s in (1, -1):
        part("S Yoke", g(0.34, 0.06, 0.3), bone, (0, s * 0.2, -0.08), parent=T, bev=0.012)
    part("S Barrel", A.g_cyl(0.16, 0.13, 0.85, "X", 48), bone, (0.2, 0, 0), parent=T, bev=0.008, smooth=True)
    part("S Barrel Band", A.g_cyl(0.165, 0.165, 0.06, "X", 48), dark, (0.48, 0, 0), parent=T, bev=0.004, smooth=True)
    part("S Hood", A.g_cyl(0.15, 0.15, 0.16, "X", 48), dark, (0.68, 0, 0), parent=T, bev=0.004, smooth=True)
    part("S Lens", A.g_cyl(0.11, 0.11, 0.02, "X", 48), lens, (0.76, 0, 0), parent=T, bev=0, smooth=True)
    # the EW array: an octagonal face of radiating elements on the nose
    part("S Array Frame", oct_prism(0.62, 0.62, 0.06), bone, (1.65, 0, 0), parent=S, bev=0.008)

    def elements(bm):
        for i in range(-4, 5):
            for j in range(-4, 5):
                y, z = i * 0.11, j * 0.11
                if y * y + z * z < 0.5 ** 2:
                    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((1.69, y, z)) @ Matrix.Diagonal((0.02, 0.085, 0.085, 1)))
    A.mesh_obj("S Array Elements", elements, array, parent=S)
    # star trackers with baffles, a whip, a small dish
    for k, y in enumerate((0.3, -0.3)):
        part("S Tracker", g(0.16, 0.14, 0.12), dark, (-0.5, y, 0.86), parent=S, bev=0.008)
        part("S Baffle", A.g_cyl(0.07, 0.09, 0.16, "Z", 24), steel, (-0.5, y, 0.98), (0.35 * (1 if y > 0 else -1), 0, 0), parent=S, bev=0, smooth=True)
    part("S Whip", A.g_cyl(0.008, 0.008, 1.1, "X", 8), steel, (0.4, -0.7, -0.5), parent=S, bev=0)
    part("S Dish", A.g_lathe([(0.3 * k / 8, 0.12 * (k / 8) ** 2) for k in range(9)], 32), bone, (-0.7, -0.86, 0.3), (math.pi / 2.4, 0, 0), parent=S, bev=0, smooth=True)
    # two wings, canted toward the Sun
    for s in (1, -1):
        part("S Wing Boom", A.g_cyl(0.03, 0.03, 0.7, "Y", 12), steel, (-0.3, s * 1.15, 0), parent=S, bev=0, smooth=True)
        wing = A.empty("S Wing", (-0.3, s * 1.5, 0), parent=S)
        wing.rotation_euler = (0, math.radians(18), 0)
        for k in range(2):
            part("S Panel", g(1.2, 1.0, 0.03), sol, (0, s * (0.55 + k * 1.05), 0), parent=wing, bev=0.004)
            part("S Panel Frame", g(1.22, 1.02, 0.02), steel, (0, s * (0.55 + k * 1.05), -0.012), parent=wing, bev=0.002)

    # theirs
    G = A.empty("TARGET")
    part("T Bus", g(1.5, 1.4, 1.4), silver, parent=G, bev=0.03)
    part("T Top", g(1.3, 1.2, 0.03), dark, (0, 0, 0.71), parent=G, bev=0.005)
    part("T Band", g(1.52, 1.42, 0.25), A.mat_surface("T Band", A.srgb((200, 160, 70)), 1.0, 0.3), (0, 0, -0.3), parent=G, bev=0.01)
    part("T Optics", A.g_cyl(0.3, 0.24, 0.55, "X", 48), dark, (-0.98, 0.2, 0.2), parent=G, bev=0.006, smooth=True)
    glass = pbr("T Glass", A.srgb((4, 6, 10)), 0.0, 0.02, coat=1.0)
    part("T Glass", A.g_cyl(0.2, 0.2, 0.02, "X", 48), glass, (-1.26, 0.2, 0.2), parent=G, bev=0, smooth=True)
    dish = part("T Dish", A.g_lathe([(1.2 * k / 12, 0.42 * (k / 12) ** 2) for k in range(13)], 64),
                A.mat_surface("T Dish", A.srgb((235, 235, 230)), 0.1, 0.55), (0.2, 1.4, 0.4), (math.radians(65), 0, 0), parent=G, bev=0, smooth=True)
    dish.modifiers.new("Solid", "SOLIDIFY").thickness = 0.02
    part("T Feed", A.g_cyl(0.015, 0.015, 0.8, "Z", 8), steel, (0.2, 1.1, 0.65), (math.radians(65), 0, 0), parent=G, bev=0)
    part("T Wing Boom", A.g_cyl(0.03, 0.03, 0.6, "Y", 12), steel, (0, -0.95, 0), parent=G, bev=0, smooth=True)
    tw = A.empty("T Wing", (0, -1.25, 0), parent=G)
    tw.rotation_euler = (0, math.radians(-20), 0)
    tsol = cells("T Cells", A.srgb((22, 26, 44)), A.srgb((190, 190, 200)), 0.13)
    for k in range(3):
        part("T Panel", g(1.0, 0.9, 0.03), tsol, (0, -(0.48 + k * 0.95), 0), parent=tw, bev=0.004)
    beacon = A.mat_glow("Target Beacon", A.AMBER, 30.0, 1.0)
    bo = A.mesh_obj("T Beacon", A.g_ico(0.03), beacon, (-0.6, -0.5, 0.74), parent=G)
    A.no_shadow(bo)

    CRAFT.update(S=S, T=T, G=G, lens=lens, array=array, beacon=beacon)
    return "craft built"


# ── the chase, laser, EW ─────────────────────────────────────────────────────

OPTICS = Vector((-1.27, 0.2, 0.2))
PIVOT = Vector((0.75, 0, 1.08))
MUZZLE = Vector((0.78, 0, 0))
ARRAY = Vector((1.7, 0, 0))


def target_pose(t):
    e = A.ease(min(1.0, t / A.T_HOLD))
    return Vector((8.8 - 2.0 * e, 0.6, -0.3)), (ROLL_T + 0.03 * math.sin(t * 0.4), 0.02, math.radians(8) + 0.004 * t)


def _m(loc, rot):
    from mathutils import Euler
    return Matrix.Translation(loc) @ Euler(rot, "XYZ").to_matrix().to_4x4()


def animate_chase():
    """Keys the whole chase; the stills just pick frames from it."""
    S, T, G = CRAFT["S"], CRAFT["T"], CRAFT["G"]
    S.rotation_euler = (ROLL_S, 0, 0)
    SQ = S.rotation_euler.to_quaternion()
    pivot = SQ @ PIVOT
    frames = list(range(1, A.fr(A.T_HOLD + A.T_PULL) + 1))
    poses = [target_pose(A.ts(f)) for f in frames]
    A.bake(G, "location", frames, [p[0] for p in poses])
    A.bake(G, "rotation_euler", frames, [p[1] for p in poses])
    quats, muz, opt = [], [], []
    for f in frames:
        t = A.ts(f)
        o = _m(*target_pose(t)) @ OPTICS
        aim = Vector((1, 0, 0)).rotation_difference(SQ.inverted() @ (o - pivot))
        q = Quaternion().slerp(aim, A.smooth(2.1, 2.9, t))
        quats.append(q)
        muz.append(SQ @ (PIVOT + q @ MUZZLE))
        opt.append(o)
    A.bake(T, "rotation_quaternion", frames, quats)

    def beam(bm):
        bmesh.ops.create_cone(bm, cap_ends=False, segments=16, radius1=1, radius2=1, depth=1, matrix=Matrix.Translation((0, 0, 0.5)))
    core_m = A.mat_glow("Laser Core", A.srgb((255, 244, 232)), 60.0, 0.0)
    halo_m = A.mat_glow("Laser Halo", A.RED, 20.0, 0.0)
    glint_m = A.mat_glow("Laser Glint", (1, 1, 1), 300.0, 0.0)
    core = A.mesh_obj("Laser Core", beam, core_m)
    halo = A.mesh_obj("Laser Halo", beam, halo_m)
    glint = A.mesh_obj("Laser Glint", A.g_ico(1.0, 3), glint_m)
    for ob in (core, halo, glint):
        A.no_shadow(ob)
        ob.rotation_mode = "QUATERNION"
    a, b = A.fr(2.9), A.fr(4.3)
    for m in (core_m, halo_m, glint_m):
        A.key_glow(m, a - 1, alpha=0.0)
        A.key_glow(m, b + 1, alpha=0.0)
    for f in range(a, b + 1):
        t = A.ts(f)
        k = f - 1
        L = A.smooth(3.0, 3.15, t) * (1 - A.smooth(3.95, 4.15, t)) * (0.88 + 0.12 * math.sin(t * 93) * math.sin(t * 37))
        d = opt[k] - muz[k]
        q = d.to_track_quat("Z", "Y")
        for ob, r in ((core, 0.006), (halo, 0.03)):
            ob.location = muz[k]
            ob.rotation_quaternion = q
            ob.scale = (r, r, d.length)
            for path in ("location", "rotation_quaternion", "scale"):
                ob.keyframe_insert(path, frame=f)
        glint.location = opt[k]
        glint.scale = [0.05 + 0.07 * L] * 3
        glint.keyframe_insert("location", frame=f)
        glint.keyframe_insert("scale", frame=f)
        A.key_glow(core_m, f, alpha=0.95 * L)
        A.key_glow(halo_m, f, alpha=0.18 * L)
        A.key_glow(glint_m, f, alpha=L)
        A.key_surface_emit(CRAFT["lens"], f, 0.2 + 25 * L)

    # EW: the array lights, a few faint wavefronts, the beacon dies
    waves = []
    for i in range(3):
        m = A.mat_glow(f"EW Wave {i}", A.BONE, 6.0, 0.0)
        ob = A.mesh_obj(f"EW Wave {i}", A.g_torus(1.0, 0.012, 96, 8), m)
        ob.rotation_mode = "QUATERNION"
        A.no_shadow(ob)
        waves.append((ob, m))
    a, b = A.fr(4.4), A.fr(6.8)
    for ob, m in waves:
        A.key_glow(m, a - 1, alpha=0.0)
        A.key_glow(m, b + 1, alpha=0.0)
    for f in range(a, b + 1):
        t = A.ts(f)
        ew = A.smooth(4.5, 4.8, t) * (1 - A.smooth(6.3, 6.6, t))
        to = opt[f - 1]
        d = to - ARRAY
        dn = d.normalized()
        for i, (ob, m) in enumerate(waves):
            u = ((t / 1.2) + i / 3) % 1.0
            ob.location = ARRAY + dn * (u * d.length * 0.9)
            ob.rotation_quaternion = dn.to_track_quat("Z", "Y")
            ob.scale = [0.55 + 0.9 * u] * 3
            for path in ("location", "rotation_quaternion", "scale"):
                ob.keyframe_insert(path, frame=f)
            A.key_glow(m, f, alpha=ew * 0.16 * math.sin(math.pi * u))
        A.key_surface_emit(CRAFT["array"], f, 0.05 + 4.0 * ew * (0.8 + 0.2 * math.sin(t * 22)))
    for f in range(1, A.fr(6.2)):
        t = A.ts(f)
        on = (1.0 if math.sin(t * 2 * math.pi * 0.9) > 0.35 else 0.0) if t < 5.3 else (0.8 if int(t * 37) % 3 == 0 else 0.0) * max(0.0, 1 - (t - 5.3) / 0.7)
        A.key_glow(CRAFT["beacon"], f, alpha=on)
    return "chase keyed"


# ── the camera ───────────────────────────────────────────────────────────────


def camera():
    cam = bpy.data.cameras.new("Camera")
    cam.sensor_fit = "HORIZONTAL"
    cam.sensor_width = 36.0
    cam.clip_start = 0.5
    cam.clip_end = 3e8
    cam.dof.use_dof = True
    cam.dof.aperture_fstop = 2.8
    ob = A.add_obj("Camera", cam)
    ob.rotation_mode = "QUATERNION"
    bpy.context.scene.camera = ob
    return ob


def chase_cam(t):
    """Straight down from above, the pair in the right half of the frame (the
    headline has the left), creeping in."""
    e = A.ease(min(1.0, t / A.T_HOLD))
    pos = Vector((-0.9 + 0.5 * e, 0.3, 66.0 - 6.0 * e))
    return pos, Quaternion((1, 0, 0, 0)), 100.0, (0.0, 0.0), pos.z


def rise_cam(alt, lens, shift=(0.0, 0.0)):
    """Straight up off the Earth, still looking straight down."""
    return Vector((0.0, 0.0, alt)), Quaternion((1, 0, 0, 0)), lens, shift, alt


def far_cam():
    far = EC + A.FAR_DIR * A.FAR_DIST["16:9"] * R
    return far, (EC - far).to_track_quat("-Z", "Y"), 32.0, (-0.2, 0.0), (EC - far).length


def set_cam(ob, pose):
    pos, quat, lens, shift, focus = pose
    ob.location = pos
    ob.rotation_quaternion = quat
    ob.data.lens = lens
    ob.data.shift_x, ob.data.shift_y = shift
    ob.data.dof.focus_distance = focus
    ob.data.dof.use_dof = pos.z < 1000


# ── build, render ────────────────────────────────────────────────────────────


def setup_scene():
    load_v1()
    A.CFG["ASPECT"] = "16:9"
    A.CFG["WIDTH"] = CFG["WIDTH"]
    A.CFG["ENGINE"] = "CYCLES"
    A.CFG["SAMPLES"] = CFG["SAMPLES"]
    A.setup_scene()
    sc = bpy.context.scene
    cy = sc.cycles
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.02
    cy.max_bounces = 8
    cy.transparent_max_bounces = 16
    cy.volume_bounces = 1
    cy.sample_clamp_indirect = 8.0
    try:
        cy.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.render.motion_blur_shutter = 0.35
    for look in ("AgX - High Contrast", "High Contrast", "AgX - Medium High Contrast"):
        try:
            sc.view_settings.look = look
            break
        except Exception:
            continue
    sc.view_settings.exposure = 0.0


def build_all():
    setup_scene()
    cam = camera()
    build_world()
    out = [build_earth(), build_craft(), animate_chase()]
    # the constellation from the first script, in its own units, scaled to metres
    root = A.empty("CONSTELLATION", EC)
    root.scale = (SR, SR, SR)
    before = set(bpy.data.objects)
    A.CFG["LABELS"] = True
    out.append(A.build_constellation())
    for ob in set(bpy.data.objects) - before:
        if ob.parent is None:
            ob.parent = root
    return "\n".join(out), cam


STILLS = [
    ("approach", 1.5, "chase"),
    ("laser", 3.6, "chase"),
    ("ew", 5.6, "chase"),
    ("rise", 9.0, ("rise", 1.6e6, 50.0)),
    ("globe", 11.0, ("rise", 1.45e7, 32.0, (-0.2, 0.0))),
    ("fleet", 33.0, "far"),
]


def render_stills(out_dir, only=None, scale=100):
    _, cam = build_all()
    sc = bpy.context.scene
    sc.render.resolution_percentage = scale
    done = []
    for name, t, how in STILLS:
        if only and name not in only:
            continue
        sc.frame_set(A.fr(t))
        if how == "chase":
            set_cam(cam, chase_cam(t))
        elif how == "far":
            set_cam(cam, far_cam())
        else:
            set_cam(cam, rise_cam(*how[1:]))
        # the constellation's labels only read at the far view
        for ob in bpy.data.objects:
            # labels, dots and rings only read from far out; closer they are
            # giant spheres and tubes (they are sized for the far view)
            if ob.name.startswith(("Label ", "ARQUS ", "Ring ", "Trail ")):
                ob.hide_render = how != "far"
        sc.render.filepath = os.path.join(out_dir, f"v2_{name}.png")
        bpy.ops.render.render(write_still=True)
        done.append(sc.render.filepath)
    return done


# ── a higher-fidelity hero: an imported model, re-surfaced ───────────────────
# Imported models (glTF/OBJ) arrive with flat, non-metallic colours. These
# rules give each of their materials a real surface by name. Stand-in only:
# a third-party model must not be presented as Arqus hardware.

SURFACE_RULES = [
    # (substring in the material name, surface)
    ("solarpanel-front", "cells"), ("calipso-solar", "cells"), ("solar", "cells"),
    ("solarpanel-back", "composite"), ("solarpanel-lite", "frame"), ("solarpanel-red", "kapton"),
    ("silver", "silver"), ("mirror", "silver"), ("shield-s", "silver"),
    ("bronze", "bronze"), ("gold", "gold"), ("shield", "gold"), ("mainsect", "gold"), ("dish-outside", "gold"),
    ("dish-inside", "white"), ("white", "white"), ("detector-boxtop", "white"), ("detector-box22", "grey"),
    ("detector-box", "white"), ("black", "black"), ("lens", "glass"), ("tubes", "metal"),
    ("grey", "grey"), ("rear-disk", "grey"),
]


def surfaces():
    """One material per surface kind, shared by every slot that maps to it."""
    S = {}
    S["gold"] = pbr("Hero Gold MLI", A.srgb((210, 152, 58)), 1.0, 0.2, aniso=0.6, crinkle=1.0)
    S["bronze"] = pbr("Hero Bronze MLI", A.srgb((170, 128, 72)), 1.0, 0.26, aniso=0.5, crinkle=0.8)
    S["silver"] = pbr("Hero Silver MLI", A.srgb((214, 216, 220)), 1.0, 0.18, aniso=0.6, crinkle=1.0)
    S["black"] = pbr("Hero Black Kapton", A.srgb((14, 14, 15)), 0.2, 0.38, lines=0.4)
    S["grey"] = pbr("Hero Anodised", A.srgb((120, 122, 126)), 0.85, 0.36, aniso=0.4, lines=0.4)
    S["white"] = pbr("Hero White Paint", A.srgb((226, 226, 220)), 0.0, 0.55, stripes=0.15)
    S["metal"] = pbr("Hero Metal", A.srgb((90, 92, 96)), 1.0, 0.3, aniso=0.5)
    S["frame"] = pbr("Hero Frame", A.srgb((190, 192, 196)), 1.0, 0.3)
    S["composite"] = pbr("Hero Composite", A.srgb((52, 54, 58)), 0.3, 0.6, lines=0.3)
    S["kapton"] = pbr("Hero Kapton", A.srgb((150, 70, 30)), 0.3, 0.35, crinkle=0.6)
    S["glass"] = pbr("Hero Glass", A.srgb((6, 8, 12)), 0.0, 0.02, coat=1.0)
    S["cells"] = cells("Hero Cells", A.srgb((8, 14, 32)), A.srgb((150, 160, 175)), 0.12)
    return S


def resurface(objects):
    S = surfaces()
    unmatched = set()
    for ob in objects:
        if ob.type != "MESH":
            continue
        for slot in ob.material_slots:
            name = (slot.material.name if slot.material else "").lower()
            kind = next((k for key, k in SURFACE_RULES if key in name), None)
            if kind is None:
                unmatched.add(name)
                kind = "grey"
            slot.material = S[kind]
        for p in ob.data.polygons:
            p.use_smooth = True
    return sorted(unmatched)


def import_model(path, name="HERO MODEL"):
    """Imports a glTF/GLB or OBJ under one empty; returns (root, objects)."""
    before = set(bpy.data.objects)
    if path.lower().endswith((".glb", ".gltf")):
        bpy.ops.import_scene.gltf(filepath=path)
    else:
        bpy.ops.wm.obj_import(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = A.empty(name)
    for o in new:
        if o.parent is None:
            o.parent = root
        for c in o.users_collection:
            c.objects.unlink(o)
        A.coll().objects.link(o)
    return root, new


# ── the space look (Filmic, a hard sun, two glares, lens, OPS grade) ─────────


def space_look(sun_strength=100.0, exposure=0.0):
    """The recipe: a 100 mm lens, black space, one sun at strength 100,
    Filmic / Medium High Contrast; in compositing two glare nodes mixed and
    added back, a lens distortion with a touch of dispersion, and an
    offset/power/slope balance with a dark blue offset and a light orange slope."""
    sc = bpy.context.scene
    for vt, looks in (("Filmic", ("Filmic - Medium High Contrast", "Medium High Contrast")), ("AgX", ("AgX - Medium High Contrast", "Medium High Contrast"))):
        try:
            sc.view_settings.view_transform = vt
        except Exception:
            continue
        for lk in looks:
            try:
                sc.view_settings.look = lk
                break
            except Exception:
                continue
        break
    sc.view_settings.exposure = exposure
    sun = bpy.data.objects.get("Sun")
    if sun:
        sun.data.energy = sun_strength
    if not hasattr(sc, "compositing_node_group"):
        return "space look: colour only (compositor API differs)"
    ng = bpy.data.node_groups.new("Space Look", "CompositorNodeTree")
    sc.compositing_node_group = ng
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N = ng.nodes
    rl = N.new("CompositorNodeRLayers")

    def glare(kind, **kw):
        g = N.new("CompositorNodeGlare")
        g.inputs["Type"].default_value = kind
        for k, v in kw.items():
            g.inputs[k].default_value = v
        ng.links.new(rl.outputs["Image"], g.inputs["Image"])
        return g
    fog = glare("Fog Glow", Threshold=0.9, Size=0.55, Strength=0.6)
    streak = glare("Streaks", Threshold=1.2, Streaks=4, **{"Streaks Angle": 0.785}, Fade=0.92, Strength=0.5)
    gout = lambda g: g.outputs["Glare"] if "Glare" in g.outputs else g.outputs[0]

    def mix(blend, fac, a, b):
        m = N.new("ShaderNodeMix")
        m.data_type = "RGBA"
        m.blend_type = blend
        m.inputs["Factor"].default_value = fac
        ng.links.new(a, m.inputs[6])
        ng.links.new(b, m.inputs[7])
        return m.outputs[2]
    both = mix("MIX", 0.45, gout(fog), gout(streak))
    img = mix("ADD", 0.7, rl.outputs["Image"], both)
    ld = N.new("CompositorNodeLensdist")
    ld.inputs["Fit"].default_value = True
    ld.inputs["Distortion"].default_value = -0.012
    ld.inputs["Dispersion"].default_value = 0.01
    ng.links.new(img, ld.inputs["Image"])
    cb = N.new("CompositorNodeColorBalance")
    for v in ("Offset/Power/Slope (ASC-CDL)", "Offset/Power/Slope", "ASC-CDL"):
        try:
            cb.inputs["Type"].default_value = v
            break
        except Exception:
            continue
    rgba = {s.name: s for s in cb.inputs if s.type == "RGBA"}
    rgba["Offset"].default_value = (0.0, 0.004, 0.018, 1)      # dark blue
    rgba["Slope"].default_value = (1.07, 1.0, 0.9, 1)          # light orange
    ng.links.new(ld.outputs["Image"], cb.inputs["Image"])
    out = N.new("NodeGroupOutput")
    ng.links.new(cb.outputs["Image"], out.inputs[0])
    return "space look on"


def swap_in_hero(path, length=7.0, rot=(0.0, 0.0, 0.0), offset=(0.0, 0.0, 0.0)):
    """Replaces our procedural bus with an imported model, scaled to `length`
    metres along its longest side, keeping the turret and the Pulse panel."""
    S = CRAFT["S"]
    keep = ("S TURRET", "S Turret Ring", "S Yoke", "S Barrel", "S Barrel Band", "S Hood", "S Lens", "S Array")
    for ob in list(S.children_recursive):
        if not ob.name.startswith(keep):
            bpy.data.objects.remove(ob, do_unlink=True)
    root, objs = import_model(path, "S HERO")
    resurface(objs)
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs if o.type == "MESH" for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    k = length / max(hi - lo)
    root.scale = (k, k, k)
    root.rotation_euler = rot
    root.location = Vector(offset) - (root.rotation_euler.to_matrix() @ ((lo + hi) / 2)) * k
    root.parent = S
    return root
