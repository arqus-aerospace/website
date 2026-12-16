"""
Arqus — the two spacecraft of the "Chase", built to real size and real detail.

ARQUS 0: a ~300 kg guardian. A 1.1 x 0.95 x 0.95 m bus in black quilted MLI
with aluminised tape on every seam, mirror-tile radiators, two two-panel solar
wings on yokes, a two-axis laser turret on the top deck (a stepped telescope
with a scarf-cut sunshade, spider and primary visible inside), an 8 x 8 EW
phased array on the nose, a Hall thruster and four RCS clusters aft, star
trackers, patches, harness. Dark graphite and bone, one red ring at the
aperture.

UNIDENTIFIED: a generic ~600 kg imaging satellite. A hexagonal bus in gold
foil, a white telescope barrel with its door swung open toward us, a gimballed
X-band dish, one three-panel wing, star trackers, an amber beacon. Neither
craft is a real spacecraft.

Units are metres, +X forward (toward the target), +Z up, wings along Y.
Everything is built from code (no assets) so it stays reproducible.

Use from the film:  M.build(L, k_hero=1.6, k_target=1.6)
  - replaces L.CRAFT (S, T, G, lens, array, beacon) and sets L.PIVOT, L.MUZZLE,
    L.OPTICS, L.ARRAY to match the new models.
Look development:   M.turntable(out_dir)  (run inside a scene with only these)
"""

import math
import random

import bpy
import bmesh
from mathutils import Matrix, Vector, noise

A = None   # arqus_chase helpers (set by build / lookdev)
L = None   # arqus_lookdev module


# ── geometry ─────────────────────────────────────────────────────────────────

def _xf(builder, mat):
    """Runs a bmesh builder and transforms only what it added."""
    def b(bm):
        before = set(bm.verts)
        builder(bm)
        bmesh.ops.transform(bm, matrix=mat, verts=[v for v in bm.verts if v not in before])
    return b


def _many(*builders):
    def b(bm):
        for f in builders:
            f(bm)
    return b


def g_box(sx, sy, sz, at=(0, 0, 0)):
    return A.g_box(sx, sy, sz, at)


def g_cyl(r0, r1, depth, axis="Z", seg=32, at=(0, 0, 0)):
    return A.g_cyl(r0, r1, depth, axis, seg, at)


def g_tube(r_in, r_out, depth, seg=48, r_out_front=None, r_in_front=None):
    """A thick-walled open tube along +Z from 0 to depth."""
    rof = r_out if r_out_front is None else r_out_front
    rif = r_in if r_in_front is None else r_in_front
    prof = [(r_in, 0.0), (r_out, 0.0), (rof, depth), (rif, depth), (r_in, 0.0)]
    return A.g_lathe(prof, seg)


def g_annulus(r_in, r_out, depth, seg=64):
    return g_tube(r_in, r_out, depth, seg)


def g_hexprism(r_flat, length, axis="X"):
    """A hexagonal prism with flats at +/-Y (when the axis is X)."""
    r = r_flat / math.cos(math.pi / 6)
    def b(bm):
        bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=r, radius2=r, depth=length,
                              matrix=A._axis(axis))
    return b


def scarf(builder, plane_co, plane_no):
    """Cuts away everything on the + side of a plane (a sunshade's angled lip)."""
    def b(bm):
        builder(bm)
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=plane_co, plane_no=plane_no, clear_outer=True)
    return b


def quilt_z(x, y, w, h, amp, seed):
    """Height of an MLI blanket at (x, y) on a w x h panel: a pillow that
    tucks in at the edges, slow billows and a few sharp creases."""
    u, v = x / w + 0.5, y / h + 0.5
    edge = min(u, 1 - u, v, 1 - v)
    tuck = min(1.0, edge * min(w, h) / 0.035) ** 0.6
    p = Vector((x * 2.2 + seed * 7.1, y * 2.2 - seed * 3.3, seed * 1.7))
    billow = 0.5 + 0.5 * noise.noise(p)
    q = Vector((x * 6.0 + seed, y * 6.0 + seed * 2.0, 0.3 + seed))
    crease = (1.0 - abs(noise.noise(q))) ** 6
    q2 = Vector((x * 13.0 - seed, y * 11.0, 1.7 - seed))
    fine = (1.0 - abs(noise.noise(q2))) ** 8
    return tuck * amp * (0.35 + 0.55 * billow + 0.35 * crease + 0.12 * fine)


def g_quilt(w, h, amp=0.009, seed=0.0, res=0.011):
    """A blanket in the XY plane, normal +Z, base at z = 0."""
    nu, nv = max(2, int(w / res)), max(2, int(h / res))
    def b(bm):
        rows = []
        for j in range(nv + 1):
            y = (j / nv - 0.5) * h
            rows.append([bm.verts.new(((i / nu - 0.5) * w, y, 0.003 + quilt_z((i / nu - 0.5) * w, y, w, h, amp, seed)))
                         for i in range(nu + 1)])
        for j in range(nv):
            for i in range(nu):
                bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]))
    return b


def g_bolts(points, r=0.0055, h=0.0035, seg=6):
    """Hex heads at points in a plane (normal +Z)."""
    def b(bm):
        for (x, y) in points:
            bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r * 0.9, depth=h,
                                  matrix=Matrix.Translation((x, y, h / 2)))
    return b


def ring_pts(n, r, phase=0.0):
    return [(r * math.cos(phase + 2 * math.pi * k / n), r * math.sin(phase + 2 * math.pi * k / n)) for k in range(n)]


def edge_pts(w, h, pitch, inset):
    pts = []
    for sx in (-1, 1):
        n = max(2, int((h - 2 * inset) / pitch))
        pts += [(sx * (w / 2 - inset), -h / 2 + inset + (h - 2 * inset) * k / n) for k in range(n + 1)]
    for sy in (-1, 1):
        n = max(2, int((w - 2 * inset) / pitch))
        pts += [(-w / 2 + inset + (w - 2 * inset) * k / n, sy * (h / 2 - inset)) for k in range(1, n)]
    return pts


def face_matrix(normal, center, spin=0.0):
    """A matrix taking the XY plane (normal +Z) onto a face."""
    n = Vector(normal).normalized()
    q = Vector((0, 0, 1)).rotation_difference(n)
    return Matrix.Translation(center) @ q.to_matrix().to_4x4() @ Matrix.Rotation(spin, 4, "Z")


# ── objects ──────────────────────────────────────────────────────────────────

def obj(name, builder, mat, parent, matrix=None, loc=(0, 0, 0), rot=(0, 0, 0), smooth=False, bevel=0.0, wn=False):
    ob = A.mesh_obj(name, builder, mat, loc, rot, parent, smooth_shade=smooth)
    if matrix is not None:
        ob.matrix_parent_inverse = Matrix.Identity(4)
        ob.matrix_basis = matrix
    if bevel:
        md = ob.modifiers.new("Bevel", "BEVEL")
        md.width = bevel
        md.segments = 2
        md.limit_method = "ANGLE"
        md.angle_limit = math.radians(40)
        md.harden_normals = True
        for p in ob.data.polygons:
            p.use_smooth = True
    if wn:
        ob.modifiers.new("WN", "WEIGHTED_NORMAL").keep_sharp = True
    return ob


def cable(name, pts, r, mat, parent, res=10):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = r
    cu.bevel_resolution = 3
    cu.resolution_u = res
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for bp, p in zip(sp.bezier_points, pts):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    cu.materials.append(mat)
    ob = A.add_obj(name, cu)
    ob.parent = parent
    return ob


def label(name, body, size, mat, parent, matrix):
    cu = bpy.data.curves.new(name, "FONT")
    cu.body = body
    cu.size = size
    cu.extrude = 0.0004
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    f = A._font()
    if f:
        cu.font = f
    cu.materials.append(mat)
    ob = A.add_obj(name, cu)
    ob.parent = parent
    ob.matrix_basis = matrix
    return ob


# ── materials ────────────────────────────────────────────────────────────────

def _n(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k in n.inputs:
            n.inputs[k].default_value = v
        else:
            setattr(n, k, v)
    return n


def _set(p, name, val):
    if name in p.inputs:
        p.inputs[name].default_value = val


def principled(name, color, metal=0.0, rough=0.5, spec=0.5, coat=0.0, aniso=0.0, film=0.0, emit=None, strength=0.0):
    m = A.mat_surface(name, color, metal, rough, emit=emit, strength=strength)
    p = m.node_tree.nodes["BSDF"]
    _set(p, "Specular IOR Level", spec)
    _set(p, "Coat Weight", coat)
    _set(p, "Coat Roughness", 0.03)
    _set(p, "Anisotropic", aniso)
    if film:
        _set(p, "Thin Film Thickness", film)
        _set(p, "Thin Film IOR", 1.45)
    return m


def _rough_var(m, lo, hi, scale=9.0):
    """Roughness that wanders a little: handling marks, uneven oxide."""
    nt = m.node_tree
    p = nt.nodes["BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    no = _n(nt, "ShaderNodeTexNoise", Scale=scale, Detail=6.0, Roughness=0.6)
    nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
    mr = _n(nt, "ShaderNodeMapRange")
    mr.inputs["To Min"].default_value = lo
    mr.inputs["To Max"].default_value = hi
    nt.links.new(no.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], p.inputs["Roughness"])
    return m


def _crinkle(m, strength=0.25, scale=14.0):
    """Fine crinkle in foil, on top of the modelled folds."""
    nt = m.node_tree
    p = nt.nodes["BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vo = _n(nt, "ShaderNodeTexVoronoi", Scale=scale)
    nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
    no = _n(nt, "ShaderNodeTexNoise", Scale=scale * 1.7, Detail=8.0, Roughness=0.7, Distortion=1.2)
    nt.links.new(tc.outputs["Object"], no.inputs["Vector"])
    add = _n(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
    nt.links.new(vo.outputs["Distance"], add.inputs[0])
    add.inputs[1].default_value = 0.7
    nt.links.new(no.outputs["Fac"], add.inputs[2])
    bump = _n(nt, "ShaderNodeBump", Strength=strength, Distance=0.002)
    nt.links.new(add.outputs[0], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


def _tiles(m, size, mortar=0.06, dark=(0.02, 0.02, 0.02), axes="XY"):
    """A grid of tiles (OSR mirrors, cells): grooves in the normal and a
    slightly different value per tile."""
    nt = m.node_tree
    p = nt.nodes["BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = _n(nt, "ShaderNodeTexBrick", offset=0.0, squash=1.0)
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Brick Width"].default_value = size[0]
    br.inputs["Row Height"].default_value = size[1]
    br.inputs["Mortar Size"].default_value = mortar * min(size)
    br.inputs["Mortar Smooth"].default_value = 0.2
    base = p.inputs["Base Color"].default_value[:]
    br.inputs["Color1"].default_value = base
    br.inputs["Color2"].default_value = tuple(c * 0.85 for c in base[:3]) + (1,)
    br.inputs["Mortar"].default_value = (*dark, 1)
    if axes != "XY":
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        com = nt.nodes.new("ShaderNodeCombineXYZ")
        nt.links.new(tc.outputs["Object"], sep.inputs[0])
        nt.links.new(sep.outputs[axes[0]], com.inputs[0])
        nt.links.new(sep.outputs[axes[1]], com.inputs[1])
        nt.links.new(com.outputs[0], br.inputs["Vector"])
    else:
        nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], p.inputs["Base Color"])
    bump = _n(nt, "ShaderNodeBump", Strength=0.6, Distance=0.001)
    nt.links.new(br.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], p.inputs["Normal"])
    return m


def materials():
    s = A.srgb
    M = {}
    M["mli_black"] = _crinkle(principled("MLI Black Kapton", s((16, 16, 18)), 0.0, 0.22, spec=0.6, coat=0.3), 0.5, 22.0)
    M["mli_gold"] = _crinkle(principled("MLI Gold Kapton", s((222, 160, 60)), 0.9, 0.3, aniso=0.3), 0.9, 26.0)
    M["mli_silver"] = _crinkle(principled("MLI Silver", s((206, 208, 212)), 1.0, 0.22, aniso=0.3), 0.8, 26.0)
    M["tape"] = _rough_var(principled("Aluminised Tape", s((196, 198, 202)), 1.0, 0.3, aniso=0.6), 0.22, 0.42, 30.0)
    M["tape_kapton"] = principled("Kapton Tape", s((150, 70, 22)), 0.0, 0.25, coat=0.6)
    M["bone"] = _rough_var(principled("Bone Paint", A.BONE, 0.0, 0.5, spec=0.4), 0.42, 0.62)
    M["white"] = _rough_var(principled("White Paint", s((232, 232, 226)), 0.0, 0.58, spec=0.35), 0.5, 0.7)
    M["anod"] = _rough_var(principled("Black Anodised", s((24, 24, 26)), 1.0, 0.36, aniso=0.4), 0.3, 0.45)
    M["alu"] = _rough_var(principled("Bare Aluminium", s((168, 170, 174)), 1.0, 0.28, aniso=0.6), 0.2, 0.38, 20.0)
    M["steel"] = principled("Steel", s((140, 142, 146)), 1.0, 0.24)
    M["titanium"] = principled("Titanium", s((118, 112, 104)), 1.0, 0.3, film=380.0)
    M["black"] = principled("Optical Black", s((5, 5, 6)), 0.0, 0.9, spec=0.1)
    M["glass"] = principled("Optic Glass", s((4, 6, 10)), 0.0, 0.02, spec=0.8, coat=1.0, film=260.0)
    M["mirror"] = principled("Mirror", s((210, 212, 216)), 1.0, 0.03)
    M["ceramic"] = _rough_var(principled("Boron Nitride", s((214, 210, 200)), 0.0, 0.7), 0.6, 0.8)
    M["red"] = principled("Arqus Red", A.RED, 0.0, 0.38, spec=0.5)
    M["osr"] = _tiles(principled("OSR Mirrors", s((200, 204, 210)), 1.0, 0.05), (0.04, 0.04), 0.03, dark=A.srgb((60, 62, 66)))
    M["osr_white"] = _tiles(principled("White Radiator", s((236, 236, 232)), 0.0, 0.35, coat=0.5), (0.1, 0.1), 0.03)
    M["cells"] = _cells("Solar Cells", s((12, 18, 44)))
    M["cells_t"] = _cells("Solar Cells Theirs", s((22, 24, 40)), size=(0.07, 0.035))
    M["cfrp"] = _rough_var(principled("CFRP", s((30, 31, 33)), 0.2, 0.45), 0.4, 0.55, 40.0)
    M["patch"] = principled("Patch Antenna", s((236, 232, 220)), 0.0, 0.45)
    M["copper"] = principled("Copper", s((200, 120, 80)), 1.0, 0.3)
    M["lens"] = principled("Laser Window", s((20, 4, 4)), 0.0, 0.04, spec=0.8, coat=1.0, emit=A.RED, strength=0.0)
    M["array"] = principled("EW Elements", s((176, 150, 104)), 1.0, 0.3, emit=A.BONE, strength=0.05)
    M["beacon"] = A.mat_glow("Target Beacon", A.AMBER, 30.0, 1.0)
    return M


def _cells(name, color, size=(0.08, 0.04)):
    """Coverglass over triple-junction cells: a blue-black with a violet
    thin-film sheen, bright interconnects between cells, a clear coat that
    takes the Sun and the Earth as reflections."""
    m = principled(name, color, 0.35, 0.22, spec=0.6, coat=1.0, film=320.0)
    _tiles(m, size, 0.04, dark=A.srgb((70, 74, 84)))
    return m


# ── ARQUS 0 ──────────────────────────────────────────────────────────────────

BUS = Vector((1.10, 0.95, 0.95))


def blanket(name, w, h, M, parent, matrix, seed, amp=0.009, mat="mli_black", tape=True, buttons=True):
    """A quilted blanket on a face, its edges taped, tie-down buttons in a grid."""
    out = [obj(name, g_quilt(w, h, amp, seed), M[mat], parent, matrix, smooth=True)]
    if tape:
        t, d = 0.035, 0.004
        tb = _many(g_box(w, t, d, (0, h / 2 - t / 2, d / 2)), g_box(w, t, d, (0, -h / 2 + t / 2, d / 2)),
                   g_box(t, h - 2 * t, d, (w / 2 - t / 2, 0, d / 2)), g_box(t, h - 2 * t, d, (-w / 2 + t / 2, 0, d / 2)))
        out.append(obj(name + " Tape", tb, M["tape"], parent, matrix, bevel=0.0012))
    if buttons:
        pts = []
        nx, ny = max(1, round(w / 0.3)), max(1, round(h / 0.3))
        for i in range(1, nx):
            for j in range(1, ny):
                x, y = -w / 2 + w * i / nx, -h / 2 + h * j / ny
                pts.append((x, y, quilt_z(x, y, w, h, amp, seed)))

        def bb(bm):
            for (x, y, z) in pts:
                bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.009, radius2=0.007, depth=0.003,
                                      matrix=Matrix.Translation((x, y, z * 0.55)))
        out.append(obj(name + " Buttons", bb, M["anod"], parent, matrix, smooth=True))
    return out


def build_arqus0(M, parent):
    S = parent
    X, Y, Z = BUS.x / 2, BUS.y / 2, BUS.z / 2
    # the structure: honeycomb panels on an aluminium frame
    obj("A Bus", g_box(*BUS), M["anod"], S, bevel=0.012)
    for sx in (-1, 1):
        for sy in (-1, 1):
            obj("A Longeron", g_box(BUS.x + 0.01, 0.03, 0.03, (0, sy * (Y - 0.01), sx * (Z - 0.01))), M["alu"], S, bevel=0.004)
            obj("A Post", g_box(0.03, 0.03, BUS.z + 0.01, (sx * (X - 0.01), sy * (Y - 0.01), 0)), M["alu"], S, bevel=0.004)
    # MLI: top, bottom, aft, and a border round the radiators and the array
    seed = 0.0
    for nrm, ctr, w, h in (((0, 0, 1), (0, 0, Z), BUS.x - 0.04, BUS.y - 0.04),
                           ((0, 0, -1), (0, 0, -Z), BUS.x - 0.04, BUS.y - 0.04),
                           ((-1, 0, 0), (-X, 0, 0), BUS.z - 0.04, BUS.y - 0.04),
                           ((1, 0, 0), (X, 0, 0), BUS.z - 0.04, BUS.y - 0.04),
                           ((0, 1, 0), (0, Y, 0), BUS.x - 0.04, BUS.z - 0.04),
                           ((0, -1, 0), (0, -Y, 0), BUS.x - 0.04, BUS.z - 0.04)):
        seed += 1.37
        spin = 0.0 if abs(nrm[0]) < 0.5 else math.pi / 2
        blanket("A MLI", w, h, M, S, face_matrix(nrm, ctr, spin), seed)
    # radiators on +/-Y: mirror tiles on a bolted aluminium panel
    for sy in (-1, 1):
        w, h = 0.78, 0.58
        mt = face_matrix((0, sy, 0), (-0.06, sy * (Y + 0.012), 0.0))
        obj("A Radiator Frame", g_box(w + 0.04, h + 0.04, 0.012, (0, 0, 0.006)), M["alu"], S, mt, bevel=0.003)
        obj("A Radiator", g_box(w, h, 0.004, (0, 0, 0.014)), M["osr"], S, mt)
        obj("A Radiator Bolts", _xf(g_bolts(edge_pts(w + 0.02, h + 0.02, 0.06, 0.0)), Matrix.Translation((0, 0, 0.012))),
            M["steel"], S, mt, smooth=True)
    # the name, small, stencilled on the MLI of the camera side
    label("A Name", "ARQUS 0", 0.07, M["bone"], S,
          face_matrix((0, -1, 0), (-0.36, -Y - 0.022, 0.39), 0.0))
    label("A Name Top", "ARQUS 0", 0.06, M["bone"], S,
          face_matrix((0, 0, 1), (-0.38, -0.33, Z + 0.016)))

    # ── the laser turret on the top deck ──
    TK = 1.35                                   # the turret, a little larger than life
    mount = A.empty("A Turret Mount", (0.12, 0.0, Z), parent=S)
    mount.scale = (TK,) * 3
    piv = Vector((0.12, 0.0, Z + 0.25 * TK))
    obj("A Turret Base", g_cyl(0.19, 0.18, 0.05, "Z", 64, (0, 0, 0.035)), M["bone"], mount, smooth=True, bevel=0.004)
    obj("A Turret Base Bolts", _xf(g_bolts(ring_pts(16, 0.165)), Matrix.Translation((0, 0, 0.06))), M["steel"], mount, smooth=True)
    obj("A Turret Bearing", g_cyl(0.15, 0.15, 0.03, "Z", 64, (0, 0, 0.075)), M["alu"], mount, smooth=True)
    T = A.empty("A TURRET", (0, 0, 0.25), parent=mount)
    T.rotation_mode = "QUATERNION"
    # azimuth drum and yoke (they ride with the barrel)
    obj("A Drum", g_cyl(0.14, 0.13, 0.07, "Z", 64, (0, 0, -0.13)), M["bone"], T, smooth=True, bevel=0.004)
    for sy in (-1, 1):
        yk = _many(g_box(0.12, 0.035, 0.2, (0, sy * 0.165, -0.04)), g_cyl(0.055, 0.055, 0.03, "Y", 32, (0, sy * 0.185, 0)))
        obj("A Yoke", yk, M["bone"], T, bevel=0.006)
        obj("A Elev Motor", g_cyl(0.045, 0.045, 0.05, "Y", 32, (0, sy * 0.22, 0)), M["anod"], T, smooth=True, bevel=0.003)
        obj("A Elev Cap", _xf(g_bolts(ring_pts(6, 0.03)), Matrix.Rotation(-sy * math.pi / 2, 4, "X")),
            M["steel"], T, loc=(0, sy * 0.245, 0), smooth=True)
    # the optical bench: electronics box with fins aft, the barrel forward
    obj("A Head Box", g_box(0.2, 0.2, 0.18, (-0.13, 0, 0)), M["bone"], T, bevel=0.01)
    for k in range(7):
        obj("A Fin", g_box(0.012, 0.17, 0.05, (-0.2 + k * 0.022, 0, 0.11)), M["alu"], T, bevel=0.002)
    obj("A Barrel", g_cyl(0.105, 0.105, 0.34, "X", 64, (0.13, 0, 0)), M["bone"], T, smooth=True, bevel=0.003)
    for x in (0.02, 0.17, 0.29):
        obj("A Barrel Band", g_cyl(0.11, 0.11, 0.018, "X", 64, (x, 0, 0)), M["anod"], T, smooth=True)
    # sunshade: thicker, scarf-cut, black inside
    shade = scarf(_xf(g_tube(0.112, 0.122, 0.2, 64), Matrix.Translation((0.3, 0, 0)) @ A._axis("X")),
                  Vector((0.42, 0, 0)), Vector((1, 0, 0.45)).normalized())
    obj("A Sunshade", shade, M["bone"], T, smooth=True)
    liner = scarf(_xf(g_tube(0.104, 0.112, 0.2, 64), Matrix.Translation((0.3, 0, 0)) @ A._axis("X")),
                  Vector((0.42, 0, 0)), Vector((1, 0, 0.45)).normalized())
    obj("A Liner", liner, M["black"], T, smooth=True)
    for x in (0.34, 0.38):
        obj("A Vane", _xf(g_annulus(0.075, 0.105, 0.006, 64), Matrix.Translation((x, 0, 0)) @ A._axis("X")), M["black"], T, smooth=True)
    obj("A Red Ring", _xf(g_annulus(0.104, 0.128, 0.014, 64), Matrix.Translation((0.284, 0, 0)) @ A._axis("X")), M["red"], T, smooth=True)
    obj("A Window", g_cyl(0.095, 0.095, 0.01, "X", 64, (0.31, 0, 0)), M["lens"], T, smooth=True)
    obj("A Secondary", g_cyl(0.028, 0.03, 0.03, "X", 32, (0.37, 0, 0)), M["anod"], T, smooth=True)
    for k in range(3):
        a = k * 2 * math.pi / 3 + math.pi / 2
        sp = A.empty("A Spider Arm", (0.37, 0, 0), parent=T)
        sp.rotation_euler = (a, 0, 0)
        obj("A Spider", g_box(0.004, 0.003, 0.075, (0, 0, 0.065)), M["anod"], sp)
    # service loop: a cable bundle from the drum up the yoke into the head
    for sy in (-1, 1):
        cable("A Service Loop", [(-0.05, sy * 0.12, -0.12), (-0.1, sy * 0.2, -0.08), (-0.14, sy * 0.15, -0.02), (-0.16, sy * 0.1, 0.0)],
              0.009, M["tape_kapton"], T)

    # ── the EW phased array on the nose ──
    ax = X + 0.03
    nose = face_matrix((1, 0, 0), (ax, 0, 0), math.pi / 2)
    obj("A Array Frame", g_box(0.82, 0.82, 0.05, (0, 0, 0)), M["bone"], S, nose, bevel=0.006)
    obj("A Array Board", g_box(0.74, 0.74, 0.01, (0, 0, 0.026)), M["cfrp"], S, nose)
    pitch, n = 0.088, 8

    def elements(bm):
        for i in range(n):
            for j in range(n):
                x, y = (i - (n - 1) / 2) * pitch, (j - (n - 1) / 2) * pitch
                bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation((x, y, 0.034)) @ Matrix.Diagonal((0.062, 0.062, 0.006, 1)))
    obj("A Array Elements", elements, M["array"], S, nose, bevel=0.0015)

    def feeds(bm):
        for i in range(n):
            for j in range(n):
                x, y = (i - (n - 1) / 2) * pitch, (j - (n - 1) / 2) * pitch
                for dx, dy in ((0.012, 0.0), (0.0, 0.012)):
                    bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.004, radius2=0.004, depth=0.006,
                                          matrix=Matrix.Translation((x + dx, y + dy, 0.04)))
    obj("A Array Feeds", feeds, M["copper"], S, nose, smooth=True)
    obj("A Array Bolts", _xf(g_bolts(edge_pts(0.78, 0.78, 0.07, 0.0)), Matrix.Translation((0, 0, 0.025))), M["steel"], S, nose, smooth=True)
    array_pt = Vector((ax + 0.04, 0, 0))

    # ── propulsion aft: a Hall thruster and four RCS clusters ──
    aft = face_matrix((-1, 0, 0), (-X - 0.012, 0, 0))
    obj("A Thruster Plate", g_cyl(0.2, 0.2, 0.02, "Z", 64, (0, 0, 0.01)), M["bone"], S, aft, smooth=True, bevel=0.003)
    obj("A Thruster Plate Bolts", _xf(g_bolts(ring_pts(12, 0.18)), Matrix.Translation((0, 0, 0.02))), M["steel"], S, aft, smooth=True)
    obj("A Thruster Body", g_cyl(0.125, 0.12, 0.09, "Z", 64, (0, 0, 0.065)), M["anod"], S, aft, smooth=True, bevel=0.004)
    obj("A Thruster Channel", _xf(g_annulus(0.062, 0.098, 0.012, 96), Matrix.Translation((0, 0, 0.108))), M["ceramic"], S, aft, smooth=True)
    obj("A Thruster Pole", g_cyl(0.058, 0.055, 0.03, "Z", 64, (0, 0, 0.11)), M["steel"], S, aft, smooth=True)
    obj("A Thruster Gap", g_cyl(0.097, 0.097, 0.002, "Z", 96, (0, 0, 0.1105)), M["black"], S, aft, smooth=True)
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        obj("A Coil", g_cyl(0.022, 0.022, 0.08, "Z", 24, (0.14 * math.cos(a), 0.14 * math.sin(a), 0.06)), M["copper"], S, aft, smooth=True)
    obj("A Cathode", g_cyl(0.012, 0.012, 0.09, "Z", 24, (0, 0.17, 0.07)), M["titanium"], S, aft, smooth=True)
    obj("A Cathode Tip", g_cyl(0.016, 0.01, 0.02, "Z", 24, (0, 0.17, 0.12)), M["ceramic"], S, aft, smooth=True)
    for sy in (-1, 1):
        for sz in (-1, 1):
            c = A.empty("A RCS", (-X + 0.06, sy * (Y - 0.06), sz * (Z + 0.03)), parent=S)
            obj("A RCS Block", g_box(0.07, 0.07, 0.04), M["alu"], c, bevel=0.004)
            for d in ((-1, 0, 0), (0, sy, 0), (0, 0, sz)):
                dv = Vector(d)
                m = Matrix.Translation(dv * 0.045) @ Vector((0, 0, 1)).rotation_difference(dv).to_matrix().to_4x4()
                obj("A RCS Nozzle", _xf(A.g_lathe([(0.004, -0.01), (0.006, 0.0), (0.012, 0.02)], 16), m), M["titanium"], c, smooth=True)

    # ── avionics on the decks ──
    for sy in (-1, 1):
        st = A.empty("A Star Tracker", (-0.38, sy * 0.24, Z + 0.02), parent=S)
        st.rotation_euler = (sy * math.radians(-25), math.radians(-20), 0)
        obj("A ST Box", g_box(0.09, 0.09, 0.07, (0, 0, 0.035)), M["anod"], st, bevel=0.004)
        obj("A ST Baffle", A.g_lathe([(0.03, 0.07), (0.034, 0.07), (0.06, 0.2), (0.056, 0.2), (0.03, 0.07)], 48), M["bone"], st, smooth=True)
        obj("A ST Lens", g_cyl(0.028, 0.028, 0.004, "Z", 32, (0, 0, 0.072)), M["glass"], st, smooth=True)
    obj("A GNSS", g_cyl(0.05, 0.045, 0.02, "Z", 48, (-0.2, 0.3, Z + 0.025)), M["patch"], S, smooth=True, bevel=0.003)
    for sx in (-1, 1):
        obj("A Sun Sensor", _many(g_box(0.04, 0.04, 0.015, (sx * 0.47, -0.38, Z + 0.02)),
                                  g_cyl(0.008, 0.008, 0.003, "Z", 16, (sx * 0.47, -0.38, Z + 0.029))), M["alu"], S, bevel=0.002)
    for sz in (-1, 1):
        for sx in (-0.25, 0.25):
            m = face_matrix((0, 0, sz), (sx - 0.1, 0.25 if sz < 0 else 0.33, sz * (Z + 0.014)))
            obj("A S-band", g_box(0.09, 0.09, 0.008, (0, 0, 0.004)), M["patch"], S, m, bevel=0.002)
            obj("A S-band Dot", g_cyl(0.008, 0.008, 0.004, "Z", 16, (0, 0, 0.01)), M["copper"], S, m, smooth=True)
    # separation ring on the bottom deck
    bot = face_matrix((0, 0, -1), (0.0, 0.0, -Z - 0.01))
    obj("A Sep Ring", _xf(g_annulus(0.17, 0.2, 0.04, 96), Matrix.Identity(4)), M["alu"], S, bot, smooth=True, bevel=0.002)
    obj("A Sep Bolts", _xf(g_bolts(ring_pts(24, 0.185)), Matrix.Translation((0, 0, 0.04))), M["steel"], S, bot, smooth=True)
    # magnetometer boom
    obj("A Mag Boom", g_cyl(0.008, 0.008, 0.55, "X", 12, (-X - 0.24, -0.35, -Z + 0.1)), M["cfrp"], S, smooth=True)
    obj("A Mag Head", g_box(0.04, 0.04, 0.04, (-X - 0.53, -0.35, -Z + 0.1)), M["white"], S, bevel=0.004)

    # ── the solar wings ──
    sun_tilt = math.radians(18)
    for sy in (-1, 1):
        base = Vector((-0.06, sy * (Y + 0.005), 0.0))
        obj("A SADA", g_cyl(0.07, 0.065, 0.07, "Y", 48, base + Vector((0, sy * 0.035, 0))), M["alu"], S, smooth=True, bevel=0.003)
        obj("A SADA Cap", g_cyl(0.05, 0.05, 0.02, "Y", 48, base + Vector((0, sy * 0.08, 0))), M["anod"], S, smooth=True)
        W = A.empty("A Wing", base + Vector((0, sy * 0.09, 0)), parent=S)
        W.rotation_euler = (0, sun_tilt, 0)
        pw, ph, gap, yl = 0.92, 0.76, 0.025, 0.3
        # yoke: two tubes from the drive to the panel's inner corners
        for sx in (-1, 1):
            p0, p1 = Vector((0, 0, 0)), Vector((sx * (pw / 2 - 0.06), sy * yl, 0))
            d = p1 - p0
            m = Matrix.Translation((p0 + p1) / 2) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
            obj("A Yoke Tube", g_cyl(0.012, 0.012, d.length, "Z", 16), M["cfrp"], W, m, smooth=True)
        obj("A Yoke Hinge", g_cyl(0.018, 0.018, pw - 0.08, "X", 24, (0, sy * yl, 0)), M["alu"], W, smooth=True)
        for k in range(2):
            yc = sy * (yl + 0.02 + ph / 2 + k * (ph + gap))
            P = A.empty("A Panel", (0, yc, 0), parent=W)
            obj("A Panel Core", g_box(pw, ph, 0.022), M["cfrp"], P, bevel=0.003)
            obj("A Cells", g_box(pw - 0.03, ph - 0.03, 0.002, (0, 0, 0.012)), M["cells"], P)
            # busbars along the strings
            for x in (-pw / 2 + 0.02, pw / 2 - 0.02):
                obj("A Busbar", g_box(0.008, ph - 0.04, 0.0025, (x, 0, 0.0125)), M["alu"], P)
            # hold-down bosses and hinges
            for x in (-pw / 2 + 0.03, pw / 2 - 0.03):
                for yy in (-ph / 2 + 0.03, ph / 2 - 0.03):
                    obj("A Boss", g_cyl(0.014, 0.014, 0.03, "Z", 16, (x, yy, -0.012)), M["alu"], P, smooth=True)
            for x in (-0.3, 0.3):
                obj("A Hinge", g_cyl(0.01, 0.01, 0.07, "X", 16, (x, sy * (ph / 2 + gap / 2), 0)), M["steel"], P, smooth=True)
        # the wing harness along the yoke
        cable("A Wing Harness", [(0, 0, -0.02), (0.05, sy * 0.1, -0.03), (0.12, sy * 0.22, -0.02), (0.2, sy * (yl + 0.01), -0.015)],
              0.007, M["tape_kapton"], W)
    return T, piv, Vector((0.43 * TK, 0, 0)), array_pt


# ── the target: a generic imaging satellite ─────────────────────────────────

def build_target(M, parent):
    G = parent
    LEN, RF = 1.3, 0.62                 # bus length (X) and across flats / 2
    side = 2 * RF * math.tan(math.pi / 6)
    obj("T Bus", g_hexprism(RF, LEN, "X"), M["alu"], G, bevel=0.01)
    # gold foil on the six sides, taped
    for k in range(6):
        a = k * math.pi / 3                      # flats at +/-Y, +/-60
        nrm = Vector((0, math.cos(a), math.sin(a)))
        blanket("T MLI", LEN - 0.05, side - 0.05, M, G, face_matrix(nrm, nrm * (RF + 0.002), 0.0) @ Matrix.Identity(4),
                seed=10 + k * 1.9, amp=0.012, mat="mli_gold", buttons=False)
    # the six edges: taped, so the hexagon reads
    rc = RF / math.cos(math.pi / 6)
    for k in range(6):
        a = math.pi / 6 + k * math.pi / 3
        obj("T Edge Tape", g_cyl(0.022, 0.022, LEN, "X", 12, (0, rc * math.cos(a), rc * math.sin(a))), M["tape"], G, smooth=True)
    # end decks: white radiator aft, white paint forward
    obj("T Aft Deck", g_hexprism(RF - 0.01, 0.02, "X"), M["osr_white"], G, loc=(LEN / 2 + 0.01, 0, 0))
    obj("T Fore Deck", g_hexprism(RF - 0.01, 0.02, "X"), M["white"], G, loc=(-LEN / 2 - 0.01, 0, 0))
    # the telescope barrel, toward us (-X), with its door swung open
    tx = -LEN / 2 - 0.02
    obj("T Barrel", _xf(g_tube(0.36, 0.39, 0.62, 96), Matrix.Translation((tx, 0, 0.02)) @ A._axis("X") @ Matrix.Rotation(math.pi, 4, "X")),
        M["white"], G, smooth=True)
    for x in (0.08, 0.3, 0.52):
        obj("T Barrel Rib", _xf(g_annulus(0.388, 0.402, 0.02, 96), Matrix.Translation((tx - x, 0, 0.02)) @ A._axis("X")),
            M["alu"], G, smooth=True)
    obj("T Liner", _xf(g_tube(0.35, 0.36, 0.62, 96), Matrix.Translation((tx, 0, 0.02)) @ A._axis("X") @ Matrix.Rotation(math.pi, 4, "X")),
        M["black"], G, smooth=True)
    for x in (0.2, 0.4):
        obj("T Baffle", _xf(g_annulus(0.29, 0.36, 0.008, 96), Matrix.Translation((tx - x, 0, 0.02)) @ A._axis("X")), M["black"], G, smooth=True)
    obj("T Primary", g_cyl(0.33, 0.33, 0.02, "X", 96, (tx + 0.0, 0, 0.02)), M["glass"], G, smooth=True)
    obj("T Secondary", g_cyl(0.07, 0.075, 0.05, "X", 48, (tx - 0.5, 0, 0.02)), M["anod"], G, smooth=True)
    for k in range(4):
        sp = A.empty("T Spider Arm", (tx - 0.5, 0, 0.02), parent=G)
        sp.rotation_euler = (k * math.pi / 2 + math.pi / 4, 0, 0)
        obj("T Spider", g_box(0.006, 0.004, 0.29, (0, 0, 0.215)), M["anod"], sp)
    hinge = Vector((tx - 0.62, 0, 0.02 + 0.39))
    obj("T Door Hinge", g_cyl(0.018, 0.018, 0.2, "Y", 24, hinge), M["alu"], G, smooth=True)
    door = A.empty("T Door", hinge, parent=G)
    door.rotation_euler = (0, math.radians(-118), 0)
    obj("T Door", g_cyl(0.4, 0.4, 0.025, "X", 96, (0, 0, -0.4)), M["white"], door, smooth=True, bevel=0.004)
    obj("T Door Inside", g_cyl(0.37, 0.37, 0.004, "X", 96, (-0.014, 0, -0.4)), M["black"], door, smooth=True)
    optics = Vector((tx - 0.55, 0, 0.02))
    # star trackers round the barrel's root
    for a in (math.radians(40), math.radians(140), math.radians(260)):
        st = A.empty("T Star Tracker", parent=G)
        d = Vector((-0.7, 0.71 * math.cos(a), 0.71 * math.sin(a))).normalized()
        st.matrix_basis = Matrix.Translation((tx, 0.5 * math.cos(a), 0.5 * math.sin(a))) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
        obj("T ST Box", g_box(0.1, 0.1, 0.08, (0, 0, 0.04)), M["anod"], st, bevel=0.004)
        obj("T ST Baffle", A.g_lathe([(0.03, 0.08), (0.034, 0.08), (0.065, 0.24), (0.061, 0.24), (0.03, 0.08)], 48), M["white"], st, smooth=True)
    # the gimballed X-band dish under the bus
    dk = A.empty("T Dish Gimbal", (0.3, 0, -RF / math.cos(math.pi / 6) + 0.03), parent=G)
    obj("T Dish Mast", g_cyl(0.04, 0.035, 0.18, "Z", 32, (0, 0, -0.09)), M["alu"], dk, smooth=True)
    dish = A.empty("T Dish", (0, 0, -0.2), parent=dk)
    dish.rotation_euler = (math.radians(150), math.radians(25), 0)
    refl = obj("T Dish Reflector", A.g_lathe([(0.34 * k / 14, 0.1 * (k / 14) ** 2) for k in range(15)], 64), M["white"], dish, smooth=True)
    refl.modifiers.new("Solid", "SOLIDIFY").thickness = 0.008
    obj("T Dish Rim", _xf(g_annulus(0.335, 0.345, 0.012, 64), Matrix.Translation((0, 0, 0.096))), M["alu"], dish, smooth=True)
    for k in range(3):
        a = k * 2 * math.pi / 3
        p0, p1 = Vector((0.3 * math.cos(a), 0.3 * math.sin(a), 0.09)), Vector((0, 0, 0.26))
        d = p1 - p0
        m = Matrix.Translation((p0 + p1) / 2) @ Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
        obj("T Dish Strut", g_cyl(0.005, 0.005, d.length, "Z", 8), M["alu"], dish, m, smooth=True)
    obj("T Dish Feed", g_cyl(0.025, 0.035, 0.06, "Z", 24, (0, 0, 0.26)), M["anod"], dish, smooth=True)
    # one three-panel wing on -Y
    obj("T SADA", g_cyl(0.08, 0.075, 0.08, "Y", 48, (0.1, -RF - 0.04, 0)), M["alu"], G, smooth=True)
    W = A.empty("T Wing", (0.1, -RF - 0.08, 0), parent=G)
    W.rotation_euler = (0, math.radians(-20), 0)
    obj("T Wing Boom", g_cyl(0.02, 0.02, 0.36, "Y", 16, (0, -0.18, 0)), M["cfrp"], W, smooth=True)
    pw, ph, gap = 1.05, 0.9, 0.03
    for k in range(3):
        P = A.empty("T Panel", (0, -(0.38 + ph / 2 + k * (ph + gap)), 0), parent=W)
        obj("T Panel Core", g_box(pw, ph, 0.024), M["cfrp"], P, bevel=0.003)
        obj("T Cells", g_box(pw - 0.03, ph - 0.03, 0.002, (0, 0, 0.013)), M["cells_t"], P)
        for x in (-0.35, 0.35):
            obj("T Hinge", g_cyl(0.01, 0.01, 0.07, "X", 16, (x, -(ph / 2 + gap / 2), 0)), M["steel"], P, smooth=True)
    # the amber beacon (it blinks until we jam it)
    bk = A.empty("T Beacon Mount", (-0.2, -0.5 * RF, 0.866 * RF), parent=G)
    bk.rotation_euler = (math.radians(30), 0, 0)
    obj("T Beacon Housing", g_cyl(0.03, 0.025, 0.04, "Z", 24, (0, 0, 0.02)), M["alu"], bk, smooth=True)
    bo = obj("T Beacon", A.g_ico(0.022, 2), M["beacon"], bk, loc=(0, 0, 0.055))
    A.no_shadow(bo)
    # thrusters aft
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        obj("T Nozzle", _xf(A.g_lathe([(0.008, 0.0), (0.012, 0.01), (0.03, 0.06)], 24),
                            Matrix.Translation((LEN / 2 + 0.02, 0.42 * math.cos(a), 0.42 * math.sin(a))) @ A._axis("X")),
            M["titanium"], G, smooth=True)
    return optics


# ── into the film ────────────────────────────────────────────────────────────

def _clear(root):
    for ob in list(root.children_recursive) + [root]:
        bpy.data.objects.remove(ob, do_unlink=True)


def build(lookdev, k_hero=1.6, k_target=1.6):
    """Replaces the film's craft with these, scaled by k (the film cheats the
    craft up so they read next to a real-sized planet)."""
    global A, L
    L = lookdev
    A = L.A
    for key in ("S", "G"):
        if L.CRAFT.get(key):
            _clear(L.CRAFT[key])
    M = materials()
    S = A.empty("SENTINEL")
    T, piv, muzzle, array_pt = build_arqus0(M, S)
    S.scale = (k_hero,) * 3
    G = A.empty("TARGET")
    optics = build_target(M, G)
    G.scale = (k_target,) * 3
    L.CRAFT.update(S=S, T=T, G=G, lens=M["lens"], array=M["array"], beacon=M["beacon"])
    # animate_chase works in S's unscaled frame for the turret
    L.PIVOT = piv * k_hero
    L.MUZZLE = muzzle * k_hero
    L.OPTICS = optics
    from mathutils import Euler
    L.ARRAY = Euler((L.ROLL_S, 0, 0)).to_quaternion() @ (array_pt * k_hero)
    return M


def standalone(chase_module):
    """For look development without the Earth: only the two craft."""
    global A
    A = chase_module
    M = materials()
    S = A.empty("SENTINEL")
    build_arqus0(M, S)
    G = A.empty("TARGET", (4.5, 0, 0))
    build_target(M, G)
    return S, G, M
