// The opening chase on the homepage: our Sentinel closing on another
// satellite, its laser and its EW array, and the effects they play. Built from
// plain three.js shapes, no assets, in model units (the Sentinel's bus is about
// one unit long, +x forward, +y up); the theatre scales the whole rig down to
// its own "larger than life" model size.
//
// Both craft are stand-ins. The target is generic and unmarked on purpose: it
// should read as someone else's satellite without imitating a real one.

import * as THREE from "three";

const BONE = 0xe1e0cc;
const RED = 0xff3020;

/** A soft round light, for glints and the beacon. */
function glowTexture(core: string, edge: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, core);
  grad.addColorStop(0.12, core);
  grad.addColorStop(0.35, edge);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Solar cells: a dark grid with a thin bright frame. */
function cellTexture(cell: string, line: string) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = cell;
  g.fillRect(0, 0, 256, 512);
  g.strokeStyle = line;
  g.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  for (let y = 0; y <= 512; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  g.lineWidth = 8;
  g.strokeRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const std = (color: number, metalness: number, roughness: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

function mesh(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

/** A cylinder lying along +z (three's cylinders stand along +y). */
const zCyl = (rt: number, rb: number, h: number, seg = 24) =>
  new THREE.CylinderGeometry(rt, rb, h, seg).rotateX(Math.PI / 2);
/** …and one lying along +x. */
const xCyl = (rt: number, rb: number, h: number, seg = 24) =>
  new THREE.CylinderGeometry(rt, rb, h, seg).rotateZ(-Math.PI / 2);

export type Sentinel = {
  group: THREE.Group;
  /** Turns to aim; its barrel points along its own +z. */
  turret: THREE.Object3D;
  /** At the muzzle. */
  laserOrigin: THREE.Object3D;
  /** The centre of the EW array's face, which looks along +x. */
  arrayFace: THREE.Object3D;
  /** The array's radiating elements: their glow is the EW "on" light. */
  arrayGlow: THREE.MeshStandardMaterial;
  lens: THREE.MeshStandardMaterial;
};

/** Ours: dark graphite and bone, a laser turret on top, an EW array on the nose. */
export function buildSentinel(): Sentinel {
  const group = new THREE.Group();
  const hull = std(0x4a5058, 0.45, 0.48);
  const bone = std(BONE, 0.1, 0.55);
  const foil = std(0xc9a24a, 0.9, 0.3);
  const metal = std(0x9aa0a8, 0.8, 0.35);

  // the bus, with gold foil wrapped round its aft end
  group.add(mesh(new THREE.BoxGeometry(1.2, 0.66, 0.66), hull));
  group.add(mesh(new THREE.BoxGeometry(0.36, 0.68, 0.68), foil, -0.48, 0, 0));
  // a bone stripe down each flank, the one bit of livery
  group.add(mesh(new THREE.BoxGeometry(0.7, 0.06, 0.005), bone, 0.12, 0.18, 0.333));
  group.add(mesh(new THREE.BoxGeometry(0.7, 0.06, 0.005), bone, 0.12, 0.18, -0.333));
  // the engine bell at the back
  group.add(mesh(xCyl(0.08, 0.17, 0.22), metal, -0.76, 0, 0));

  // two wings, flat to the sky
  const cells = std(0xffffff, 0.35, 0.45, { map: cellTexture("#0f1626", "#5a6c8c") });
  for (const s of [1, -1]) {
    group.add(mesh(zCyl(0.025, 0.025, 0.34, 8), metal, -0.1, 0, s * 0.5));
    // canted toward the Sun side a little, so they read as panels, not edges
    const w = mesh(new THREE.BoxGeometry(0.78, 0.018, 1.7), [hull, hull, cells, hull, hull, hull], -0.1, 0, s * 1.52);
    w.rotation.z = 0.5;
    group.add(w);
  }

  // the laser turret: a ring base, a yoke, the barrel and its lens
  group.add(mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.08, 32), bone, 0.22, 0.37, 0));
  const turret = new THREE.Object3D();
  turret.position.set(0.22, 0.52, 0);
  group.add(turret);
  turret.add(mesh(new THREE.BoxGeometry(0.05, 0.16, 0.2), bone, 0.1, -0.06, 0));
  turret.add(mesh(new THREE.BoxGeometry(0.05, 0.16, 0.2), bone, -0.1, -0.06, 0));
  turret.add(mesh(zCyl(0.085, 0.1, 0.46), bone, 0, 0, 0.12));
  turret.add(mesh(zCyl(0.1, 0.1, 0.05), hull, 0, 0, 0.36));
  const lens = std(0x220806, 0.2, 0.1, { emissive: new THREE.Color(RED), emissiveIntensity: 0.15 });
  turret.add(mesh(zCyl(0.065, 0.065, 0.02), lens, 0, 0, 0.39));
  const laserOrigin = new THREE.Object3D();
  laserOrigin.position.set(0, 0, 0.41);
  turret.add(laserOrigin);

  // the EW array on the nose: a bone frame, a grid of elements
  group.add(mesh(new THREE.BoxGeometry(0.05, 0.56, 0.56), bone, 0.625, 0, 0));
  const arrayGlow = std(0x15171a, 0.3, 0.5, { emissive: new THREE.Color(BONE), emissiveIntensity: 0.05 });
  const cols = 6, rows = 6;
  const el = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.06, 0.06), arrayGlow, cols * rows);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++)
      el.setMatrixAt(i * rows + j, m4.makeTranslation(0.655, -0.2 + j * 0.08, -0.2 + i * 0.08));
  group.add(el);
  const arrayFace = new THREE.Object3D();
  arrayFace.position.set(0.68, 0, 0);
  group.add(arrayFace);

  // a whip antenna and a star tracker, for scale and life
  group.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.5, 6), metal, -0.3, -0.58, 0.18));
  group.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 16), hull, -0.2, 0.39, -0.2));

  return { group, turret, laserOrigin, arrayFace, arrayGlow, lens };
}

export type Target = {
  group: THREE.Group;
  /** Its camera port, which faces back toward us. */
  optics: THREE.Object3D;
  beacon: THREE.Sprite;
};

/** Theirs: bright and boxy, a big dish, one wing, an optics port looking back. */
export function buildTarget(): Target {
  const group = new THREE.Group();
  const white = std(0xd9d9d4, 0.35, 0.5);
  const foil = std(0xb8913c, 0.9, 0.35);
  const metal = std(0x8a9099, 0.8, 0.35);
  const glass = std(0x05070a, 0.9, 0.05);

  group.add(mesh(xCyl(0.38, 0.38, 1.0, 6), white));
  group.add(mesh(xCyl(0.392, 0.392, 0.42, 6), foil, 0.12, 0, 0));
  // the optics port on the aft face, looking back along the track
  group.add(mesh(xCyl(0.14, 0.16, 0.2, 24), metal, -0.58, 0.08, 0));
  group.add(mesh(xCyl(0.11, 0.11, 0.02, 24), glass, -0.69, 0.08, 0));
  const optics = new THREE.Object3D();
  optics.position.set(-0.7, 0.08, 0);
  group.add(optics);

  // a large dish on a boom
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i++) { const r = (i / 12) * 0.5; prof.push(new THREE.Vector2(r, r * r * 0.7)); }
  const dish = mesh(new THREE.LatheGeometry(prof, 32), std(0xe8e8e2, 0.2, 0.6, { side: THREE.DoubleSide }), 0.15, 0.75, 0);
  dish.rotation.z = 0.5;
  group.add(dish);
  group.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8), metal, 0.1, 0.5, 0));

  // one wing
  const cells = std(0xffffff, 0.3, 0.5, { map: cellTexture("#1b2333", "#8090a8") });
  group.add(mesh(zCyl(0.02, 0.02, 0.4, 8), metal, 0, 0, -0.55));
  group.add(mesh(new THREE.BoxGeometry(0.62, 0.016, 1.3), [white, white, cells, white, white, white], 0, 0, -1.4));

  const beacon = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture("rgba(255,236,200,1)", "rgba(255,170,60,0.35)"),
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  beacon.position.set(-0.2, 0.42, 0.3);
  beacon.scale.setScalar(0.35);
  group.add(beacon);

  return { group, optics, beacon };
}

export type Effects = {
  group: THREE.Group;
  /**
   * Places and lights everything for this moment. Positions are in the
   * group's parent's local space. `laser` and `ew` are 0..1 envelopes; `t`
   * runs in seconds for the flicker and the wavefronts.
   */
  update(o: { from: THREE.Vector3; to: THREE.Vector3; arrayAt: THREE.Vector3; laser: number; ew: number; t: number }): void;
};

const WAVES = 4;
const WAVE_S = 1.1; // seconds for one wavefront to cross

export function buildEffects(): Effects {
  const group = new THREE.Group();
  const add = (color: number) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  });

  // the beam: a hot core inside a soft red halo, both unit-long along +y
  const coreMat = add(0xfff1e4);
  const haloMat = add(RED);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true).translate(0, 0.5, 0), coreMat);
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 16, 1, true).translate(0, 0.5, 0), haloMat);
  group.add(core, halo);

  const glintMat = new THREE.SpriteMaterial({
    map: glowTexture("rgba(255,250,244,1)", "rgba(255,80,60,0.35)"),
    transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const glint = new THREE.Sprite(glintMat);
  const muzzle = new THREE.Sprite(glintMat.clone());
  group.add(glint, muzzle);

  // the wavefronts: thin rings that grow as they roll toward the target
  const waves = Array.from({ length: WAVES }, () => {
    const w = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 64), add(BONE));
    (w.material as THREE.MeshBasicMaterial).side = THREE.DoubleSide;
    group.add(w);
    return w;
  });

  const dir = new THREE.Vector3();
  const Yax = new THREE.Vector3(0, 1, 0);
  const Zax = new THREE.Vector3(0, 0, 1);

  function update({ from, to, arrayAt, laser, ew, t }: Parameters<Effects["update"]>[0]) {
    dir.subVectors(to, from);
    const len = dir.length();
    dir.divideScalar(len || 1);
    const flicker = 0.85 + 0.15 * Math.sin(t * 93) * Math.sin(t * 37);
    const L = laser * flicker;
    for (const [m, r] of [[core, 0.009], [halo, 0.03]] as const) {
      m.visible = laser > 0.001;
      m.position.copy(from);
      m.quaternion.setFromUnitVectors(Yax, dir);
      m.scale.set(r, len, r);
    }
    coreMat.opacity = 0.95 * L;
    haloMat.opacity = 0.2 * L;
    glint.visible = muzzle.visible = laser > 0.001;
    glint.position.copy(to);
    glint.scale.setScalar(0.32 + 0.45 * L);
    glintMat.opacity = L;
    muzzle.position.copy(from);
    muzzle.scale.setScalar(0.22 + 0.12 * L);
    (muzzle.material as THREE.SpriteMaterial).opacity = 0.8 * L;

    // the EW: wavefronts leave the array one after another and fade as they go
    dir.subVectors(to, arrayAt);
    const span = dir.length();
    dir.divideScalar(span || 1);
    waves.forEach((w, i) => {
      const u = (((t / WAVE_S) + i / WAVES) % 1 + 1) % 1;
      const m = w.material as THREE.MeshBasicMaterial;
      w.visible = ew > 0.001;
      w.position.copy(arrayAt).addScaledVector(dir, u * span * 0.92);
      w.quaternion.setFromUnitVectors(Zax, dir);
      w.scale.setScalar(0.22 + 0.55 * u);
      m.opacity = ew * 0.32 * Math.sin(Math.PI * u) * (1 - 0.4 * u);
    });
  }

  return { group, update };
}
