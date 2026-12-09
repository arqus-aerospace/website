"use client";

// The Pulse explainer: a 4×4 phased array and the beam it makes, computed, not
// drawn. Each step sets the sixteen complex weights (one per element); the
// lobe is the array factor of those weights over the sky in front of the
// panel (λ/2 spacing, a cosine element pattern), in dB, so side lobes and
// nulls are real. The little dial on each element is its phase.

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type C = [number, number]; // complex: re, im
type Mark = { dir: THREE.Vector3; hostile?: boolean };

const N = 4;
const IDX: [number, number][] = [];
for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) IDX.push([i - (N - 1) / 2, j - (N - 1) / 2]);

/** A direction in the panel's frame (z out of the panel) from elevation off boresight and azimuth, degrees. */
const dirOf = (theta: number, phi: number) => {
  const t = (theta * Math.PI) / 180, p = (phi * Math.PI) / 180;
  return new THREE.Vector3(Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t));
};

/** Weights that steer one beam toward u (unit amplitude per element). */
const steer = (u: THREE.Vector3): C[] => IDX.map(([x, y]) => {
  const ph = -Math.PI * (x * u.x + y * u.y);
  return [Math.cos(ph), Math.sin(ph)];
});
const add = (a: C[], b: C[]): C[] => a.map((v, k) => [v[0] + b[k][0], v[1] + b[k][1]]);
const scale = (a: C[], s: number): C[] => a.map((v) => [v[0] * s, v[1] * s]);
/** a minus its projection on j: full gain stays on a's beam, a null lands on j. */
const nullOn = (a: C[], j: C[]): C[] => {
  let re = 0, im = 0, jj = 0;
  for (let k = 0; k < a.length; k++) {
    re += j[k][0] * a[k][0] + j[k][1] * a[k][1];
    im += j[k][0] * a[k][1] - j[k][1] * a[k][0];
    jj += j[k][0] ** 2 + j[k][1] ** 2;
  }
  re /= jj; im /= jj;
  return a.map((v, k) => [v[0] - (re * j[k][0] - im * j[k][1]), v[1] - (re * j[k][1] + im * j[k][0])]);
};

type Step = {
  kicker: string;
  title: string;
  body: string;
  /** Weights and markers at time t (seconds since the step began). */
  at: (t: number) => { w: C[]; on: boolean[]; marks: Mark[] };
};

const ALL = Array(16).fill(true);
const ONE = IDX.map((_, k) => k === 5);
const BEAMS4 = [dirOf(38, 20), dirOf(34, 130), dirOf(40, 215), dirOf(30, 300)];
const HOPS = [dirOf(25, 40), dirOf(42, 160), dirOf(12, 250), dirOf(36, 300), dirOf(30, 90)];

const STEPS: Step[] = [
  {
    kicker: "01 · One element",
    title: "One element lights the whole sky",
    body: "A single patch radiates over the whole hemisphere in front of it. Only a sliver of its energy goes where it is needed.",
    at: () => ({ w: IDX.map((_, k) => (k === 5 ? [1, 0] : [0, 0])), on: ONE, marks: [] }),
  },
  {
    kicker: "02 · Sixteen together",
    title: "Sixteen in step make a beam",
    body: "Drive all sixteen elements in step and their waves add up straight ahead: sixteen times the field on axis, a pencil beam. A dish, without the dish.",
    at: () => ({ w: steer(dirOf(0, 0)), on: ALL, marks: [{ dir: dirOf(0, 0) }] }),
  },
  {
    kicker: "03 · Steering",
    title: "Phase is the steering wheel",
    body: "Delay each element a little more than its neighbour and the beam swings. No gimbal, no moving parts: it moves at solid-state speed. Watch the dials.",
    at: (t) => {
      const u = dirOf(32 + 10 * Math.sin(t * 0.7), (t * 50) % 360);
      return { w: steer(u), on: ALL, marks: [{ dir: u }] };
    },
  },
  {
    kicker: "04 · Many beams",
    title: "Up to eight beams at once",
    body: "Every channel is digital, so the same sixteen signals are combined several ways at the same time: separate beams, far apart, each with its own direction and frequency. Up to eight from one 50 cm panel.",
    at: () => ({ w: scale(BEAMS4.map(steer).reduce(add), 1 / 2), on: ALL, marks: BEAMS4.map((d) => ({ dir: d })) }),
  },
  {
    kicker: "05 · Nulling",
    title: "A null on the jammer, full gain on the link",
    body: "A jammer switches on beside our link. In software, the array steers a deep null onto it and keeps the beam on the node: the link holds.",
    at: (t) => {
      const node = dirOf(30, 30);
      const jam = dirOf(30 + 6 * Math.sin(t * 0.8), 70 + 8 * Math.sin(t * 0.5));
      const w = t < 1.6 ? steer(node) : nullOn(steer(node), steer(jam));
      return { w, on: ALL, marks: [{ dir: node }, { dir: jam, hostile: true }] };
    },
  },
  {
    kicker: "06 · Software-defined",
    title: "Every beam is software",
    body: "Beams, nulls, frequencies and waveforms all live in software, S to Ka band. The same panel links, listens and denies, and learns new tricks by upload, in orbit.",
    at: (t) => {
      const k = Math.floor(t / 0.9) % HOPS.length;
      return { w: steer(HOPS[k]), on: ALL, marks: [{ dir: HOPS[k] }] };
    },
  },
];

// the sky grid the lobe is drawn on: elevation 0..90 from boresight, azimuth 0..360
const NT = 46, NP = 96;
const R0 = 0.06, RMAX = 2.4, FLOOR_DB = -30;

export function PhasedArray() {
  const host = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const stepRef = useRef(step);
  const since = useRef(0);

  useEffect(() => {
    stepRef.current = step;
    since.current = performance.now();
  }, [step]);

  // it plays on its own, step after step, for as long as it is on screen
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 6000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(3.9, 2.7, 4.2);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0, 1.05, 0);
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.5;

    const BONE = new THREE.Color("#e1e0cc");
    const RED = new THREE.Color("#ff3020");
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 6, 4);
    scene.add(key);

    // the panel: lies flat, boresight up (+y in the scene). Panel frame
    // (x, y, z out) → scene (x, z, y)
    const toScene = (v: THREE.Vector3) => new THREE.Vector3(v.x, v.z, v.y);
    // the hardware, as on the bench: a black enclosure, a black lattice with
    // a 4×4 grid of windows, and in each a gold patch with its feed pin
    const panel = new THREE.Group();
    scene.add(panel);
    const black = new THREE.MeshStandardMaterial({ color: 0x1b1d21, metalness: 0.55, roughness: 0.42 });
    panel.scale.setScalar(1.35);
    // a low light across the panel, so the lattice edges read against the dark
    const graze = new THREE.DirectionalLight(0xffffff, 1.6);
    graze.position.set(-4, 1.2, -2);
    scene.add(graze);
    const pitch = 0.22, bar = 0.05, rim = 0.08, lift = 0.05;
    const half = 2 * pitch + rim / 2;
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      panel.add(b);
      return b;
    };
    box(2 * half, 0.1, 2 * half, 0, -0.05, 0, black); // the enclosure
    for (const s of [-1, 1]) {
      box(2 * half, lift, rim, 0, lift / 2, s * (half - rim / 2), black); // the rim
      box(rim, lift, 2 * half, s * (half - rim / 2), lift / 2, 0, black);
    }
    for (const c of [-pitch, 0, pitch]) {
      box(bar, lift, 2 * half, c, lift / 2, 0, black); // the lattice
      box(2 * half, lift, bar, 0, lift / 2, c, black);
    }
    const patches: THREE.Mesh[] = [];
    const pin = new THREE.MeshStandardMaterial({ color: 0xe8e6dc, metalness: 0.6, roughness: 0.3 });
    IDX.forEach(([x, y]) => {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 0.008, 0.15),
        new THREE.MeshStandardMaterial({ color: 0xb08a4a, metalness: 1, roughness: 0.35, emissive: new THREE.Color(0xc99a52), emissiveIntensity: 0 }),
      );
      p.position.set(x * pitch, 0.004, y * pitch);
      panel.add(p);
      patches.push(p);
      const f = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 10), pin);
      f.position.set(x * pitch + 0.035, 0.012, y * pitch - 0.035);
      panel.add(f);
    });

    // the lobe
    const pos = new Float32Array((NT + 1) * NP * 3);
    const col = new Float32Array((NT + 1) * NP * 3);
    const dirs: THREE.Vector3[] = [];
    for (let a = 0; a <= NT; a++)
      for (let b = 0; b < NP; b++) dirs.push(dirOf((a / NT) * 90, (b / NP) * 360));
    const index: number[] = [];
    const lines: number[] = [];
    for (let a = 0; a < NT; a++)
      for (let b = 0; b < NP; b++) {
        const i0 = a * NP + b, i1 = a * NP + ((b + 1) % NP), i2 = (a + 1) * NP + b, i3 = (a + 1) * NP + ((b + 1) % NP);
        index.push(i0, i2, i1, i1, i2, i3);
        if (a % 6 === 3) lines.push(i0, i1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setIndex(index);
    const fill = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(fill);
    // a few contour lines, nothing more
    const wgeo = new THREE.BufferGeometry();
    wgeo.setAttribute("position", geo.getAttribute("position"));
    wgeo.setAttribute("color", geo.getAttribute("color"));
    wgeo.setIndex(lines);
    scene.add(new THREE.LineSegments(wgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.45 })));

    // targets: a small dot each, bone for ours, red for a jammer
    const markPool = Array.from({ length: 6 }, () => {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), new THREE.MeshBasicMaterial({ color: BONE }));
      scene.add(dot);
      return dot;
    });

    const tmp = new THREE.Vector3();
    function draw() {
      const s = STEPS[stepRef.current];
      const t = reduced ? 0 : (performance.now() - since.current) / 1000;
      const { w, on, marks } = s.at(t);
      // normalise to the strongest the weights could ever reach on axis
      let norm = 0;
      for (const v of w) norm += Math.hypot(v[0], v[1]);
      norm = Math.max(norm, 1e-6);
      for (let k = 0; k < dirs.length; k++) {
        const u = dirs[k];
        let re = 0, im = 0;
        for (let n = 0; n < 16; n++) {
          const [x, y] = IDX[n];
          const ph = Math.PI * (x * u.x + y * u.y);
          const c = Math.cos(ph), sn = Math.sin(ph);
          re += w[n][0] * c - w[n][1] * sn;
          im += w[n][0] * sn + w[n][1] * c;
        }
        const amp = (Math.hypot(re, im) / norm) * Math.max(0, u.z) ** 0.6;
        const db = 20 * Math.log10(Math.max(amp, 1e-4));
        const g = Math.max(0, 1 - db / FLOOR_DB);
        const r = R0 + (RMAX - R0) * g * g;
        tmp.copy(toScene(u)).multiplyScalar(r);
        pos[k * 3] = tmp.x; pos[k * 3 + 1] = tmp.y; pos[k * 3 + 2] = tmp.z;
        const c = 0.08 + 0.92 * g ** 1.4;
        col[k * 3] = BONE.r * c; col[k * 3 + 1] = BONE.g * c; col[k * 3 + 2] = BONE.b * c;
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;
      // the patches glow with their drive
      patches.forEach((p, k) => {
        const m = p.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = on[k] ? 0.1 + 0.3 * Math.min(1, Math.hypot(w[k][0], w[k][1])) : 0;
        m.color.set(on[k] ? 0xb08a4a : 0x2a2520);
      });
      markPool.forEach((dot, i) => {
        const mk = marks[i];
        dot.visible = !!mk;
        if (!mk) return;
        dot.position.copy(toScene(mk.dir).multiplyScalar(RMAX + 0.4));
        (dot.material as THREE.MeshBasicMaterial).color.copy(mk.hostile ? RED : BONE);
      });
    }

    let raf = 0, visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      controls.update();
      draw();
      renderer.render(scene, camera);
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  // no copy: just the visual and the name of what it is showing
  return (
    <div className="mr-pa__stage" ref={host} role="img" aria-label="A 4 by 4 phased array forming, steering, splitting and nulling its beam">
    </div>
  );
}
