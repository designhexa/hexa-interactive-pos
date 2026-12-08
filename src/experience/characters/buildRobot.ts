import {
  BoxGeometry, BufferGeometry, LatheGeometry, SplineCurve, Vector2, CapsuleGeometry, DoubleSide, Float32BufferAttribute, Vector3, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface RobotVariant {
  id: string;
  name: string;
  tagline: string;
  /** round = robot lama; hexa = karakter baru dari gambar maskot (2 pose). */
  shape: 'round' | 'hexa';
  pose?: 'fist' | 'thumb';
  body: string;
  accent: string;
  eye: string;
}

export const ROBOT_VARIANTS: RobotVariant[] = [
  { id: 'klasik', name: 'Robot Klasik', tagline: 'Robot lama: bulat, ceria & suka melambai', shape: 'round', body: '#d8352a', accent: '#f4e6d0', eye: '#ffe27a' },
  { id: 'hexa-semangat', name: 'Hexa Semangat', tagline: 'Karakter baru: lompat & kepalan tangan', shape: 'hexa', pose: 'fist', body: '#E53935', accent: '#FFFFFF', eye: '#00B4FF' },
  { id: 'hexa-santai', name: 'Hexa Santai', tagline: 'Karakter baru: acungkan jempol', shape: 'hexa', pose: 'thumb', body: '#E53935', accent: '#FFFFFF', eye: '#00B4FF' },
];

export const getRobotVariant = (id: string) => ROBOT_VARIANTS.find((v) => v.id === id) ?? ROBOT_VARIANTS[0];

const mat = (color: string, rough = 0.38, metal = 0.05) =>
  new MeshStandardMaterial({ color: new Color(color), roughness: rough, metalness: metal });

/**
 * Chubby mascot robot: round head with dark visor + glowing eyes, ear pods,
 * antenna, capsule body, stub arms and feet. 1 unit ≈ 5 cm, height ≈ 10.
 * Named nodes: Head, Arm_L, Arm_R, Antenna_Bulb, Eye_L, Eye_R (animated by the viewer).
 */
export function buildRobot(variant: RobotVariant): Group {
  if (variant.shape === 'hexa') return buildHexa(variant);
  const root = new Group();
  root.name = 'Robot';
  const body = mat(variant.body);
  const accent = mat(variant.accent, 0.5);
  const visor = mat('#14110f', 0.15, 0.3);
  const eye = new MeshStandardMaterial({ color: variant.eye, emissive: variant.eye, emissiveIntensity: 1.6, roughness: 0.4 });
  const add = (parent: Group, m: Mesh, name: string, x = 0, y = 0, z = 0) => {
    m.name = name; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };

  // torso
  add(root, new Mesh(new CapsuleGeometry(1.9, 1.6, 8, 24), body), 'Torso', 0, 3.1, 0);
  add(root, new Mesh(new CylinderGeometry(1.25, 1.25, 0.12, 32), accent), 'Belly', 0, 3.0, 1.78).rotation.x = Math.PI / 2;
  // feet
  for (const s of [-1, 1]) add(root, new Mesh(new RoundedBoxGeometry(1.5, 0.9, 2.1, 4, 0.4), accent), `Foot_${s < 0 ? 'L' : 'R'}`, s * 1.05, 0.45, 0.25);

  // arms
  for (const s of [-1, 1]) {
    const arm = new Group();
    arm.name = s < 0 ? 'Arm_L' : 'Arm_R';
    arm.position.set(s * 2.15, 4.1, 0);
    add(arm, new Mesh(new CapsuleGeometry(0.5, 1.2, 6, 16), body), 'ArmMesh', s * 0.35, -0.8, 0).rotation.z = s * 0.3;
    add(arm, new Mesh(new SphereGeometry(0.62, 20, 16), accent), 'Hand', s * 0.75, -1.65, 0);
    root.add(arm);
  }

  // head
  const head = new Group();
  head.name = 'Head';
  head.position.set(0, 6.9, 0);
  add(head, new Mesh(new SphereGeometry(2.7, 40, 28), body), 'Skull').scale.set(1.12, 0.92, 0.98);
  const face = add(head, new Mesh(new SphereGeometry(2.1, 36, 24), visor), 'Visor', 0, 0.05, 1.05);
  face.scale.set(1.2, 0.85, 0.7);
  for (const s of [-1, 1]) {
    add(head, new Mesh(new CapsuleGeometry(0.34, 0.5, 4, 12), eye), s < 0 ? 'Eye_L' : 'Eye_R', s * 0.95, 0.2, 2.1);
    const pod = add(head, new Mesh(new CylinderGeometry(0.65, 0.65, 0.7, 24), accent), `Ear_${s < 0 ? 'L' : 'R'}`, s * 3.2, 0, 0);
    pod.rotation.z = Math.PI / 2;
  }
  add(head, new Mesh(new TorusGeometry(0.34, 0.07, 8, 20, Math.PI), eye), 'Smile', 0, -0.55, 2.2).rotation.z = Math.PI;
  add(head, new Mesh(new CylinderGeometry(0.1, 0.1, 0.9, 10), accent), 'Antenna', 0, 2.75, 0);
  add(head, new Mesh(new SphereGeometry(0.32, 16, 12), eye), 'Antenna_Bulb', 0, 3.3, 0);
  root.add(head);
  return root;
}

/* ───────────── Hexa (panduan "Karakter 3D Robot HEXA") ─────────────
 * Rasio (tinggi tanpa antena H = 13): kepala 0.45H · badan 0.35H · kaki 0.20H, lebar ±0.60H.
 * Palet: merah #E53935 · hitam #0D0D0D · putih #FFFFFF · abu #6B7280 (ring headphone) · biru emisi #00B4FF.
 * Komponen: kepala/helm, visor, headphone & antena, torso, lengan, sarung tangan, sabuk & tanda X, kaki, sepatu. */
export const HEXA_H = 13;
const SK = { x: 3.3, y: 2.925, z: 3.0 }; // helmet semi-axes (head = 0.45H tall)
const skullZ = (x: number, y: number) => SK.z * Math.sqrt(Math.max(0.02, 1 - (x / SK.x) ** 2 - (y / SK.y) ** 2));

/**
 * Squircle/ellipse patch laid on the helmet: dense grid so it bends with the surface; its rim sinks into
 * the shell so the visor and the eyes read as inset parts of one helmet.
 */
function curvedPlate(w: number, h: number, cy: number, proud: number, cx = 0, n = 4.2, rimSink = 0.15): BufferGeometry {
  const N = 28;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= N; j++) {
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1;
      const v = (j / N) * 2 - 1;
      const m = Math.max(Math.abs(u), Math.abs(v));
      const nn = (Math.abs(u) ** n + Math.abs(v) ** n) ** (1 / n) || 1;
      const x = (u * m * (w / 2)) / nn + cx;
      const y = (v * m * (h / 2)) / nn + cy;
      const rim = m > 0.9 ? ((m - 0.9) / 0.1) * (proud + rimSink) : 0;
      pos.push(x, y, skullZ(x, y) + proud - rim);
    }
  }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const a = j * (N + 1) + i;
      idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildHexa(variant: RobotVariant): Group {
  const root = new Group();
  root.name = 'Robot';
  const red = mat(variant.body, 0.32);
  const black = mat('#0D0D0D', 0.4, 0.1);
  const gray = mat('#6B7280', 0.45, 0.2);
  const white = mat('#FFFFFF', 0.45);
  const visor = mat('#050507', 0.08, 0.5);
  visor.side = DoubleSide;
  const eye = new MeshStandardMaterial({ color: variant.eye, emissive: variant.eye, emissiveIntensity: 0.9, roughness: 0.3, side: DoubleSide });
  const add = (parent: Group, m: Mesh, name: string, x = 0, y = 0, z = 0) => {
    m.name = name; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  /** Flat pointy-top hexagon plate facing +z. */
  const hex = (parent: Group, r: number, material: MeshStandardMaterial, name: string, x: number, y: number, z: number, tilt = 0) => {
    const g = new Group();
    g.position.set(x, y, z);
    g.rotation.x = tilt;
    const m = new Mesh(new CylinderGeometry(r, r, 0.16, 6), material);
    m.name = name; m.rotation.set(Math.PI / 2, 0, 0);
    g.add(m);
    m.rotateOnWorldAxis(new Vector3(0, 0, 1), Math.PI / 6);
    parent.add(g);
    return g;
  };
  const jump = variant.pose === 'fist';
  const body = new Group();
  body.name = 'Body';
  body.position.y = jump ? 1.5 : 0;
  root.add(body);

  // ── badan (0.35H): satu permukaan baju utuh, dari pinggul sampai bahu
  const suit = new SplineCurve([
    new Vector2(0.001, 2.5), new Vector2(1.4, 2.55), new Vector2(1.85, 2.9), new Vector2(2.0, 3.6),
    new Vector2(2.05, 4.6), new Vector2(1.95, 5.8), new Vector2(1.5, 6.8), new Vector2(0.9, 7.25), new Vector2(0.001, 7.35),
  ]).getPoints(56);
  add(body, new Mesh(new LatheGeometry(suit, 52), red), 'Torso').scale.set(1.05, 1, 0.88);
  add(body, new Mesh(new CylinderGeometry(1.3, 1.45, 0.45, 28), black), 'Neck', 0, 7.1, 0);
  // sabuk hitam + tanda X putih
  const belt = new Group();
  belt.name = 'Belt'; belt.position.y = 3.35; belt.scale.set(1.05, 1, 0.88);
  add(belt, new Mesh(new TorusGeometry(1.97, 0.28, 14, 48), black), 'BeltRing').rotation.x = Math.PI / 2;
  body.add(belt);
  for (const r of [Math.PI / 4, -Math.PI / 4]) add(body, new Mesh(new RoundedBoxGeometry(1.45, 0.3, 0.18, 2, 0.1), white), 'BuckleX', 0, 3.2, 1.98).rotation.z = r;
  // lencana dada: heksagon hitam, inset merah, tiga garis putih
  const badge = hex(body, 0.95, black, 'Badge', 0, 5.0, 1.74);
  hex(badge, 0.72, red, 'BadgeInset', 0, 0, 0.1);
  for (const y of [0.25, 0, -0.25]) add(badge, new Mesh(new RoundedBoxGeometry(0.66, 0.12, 0.08, 2, 0.04), white), 'BadgeBar', 0, y, 0.2);

  // ── kaki (0.20H, termasuk sepatu)
  const legs: Array<[number, number, number]> = jump ? [[-1.0, 0.15, 0], [1.0, -1.1, 0.4]] : [[-1.0, 0, 0], [1.0, 0, 0]];
  legs.forEach(([x, rx, z], i) => {
    const leg = new Group();
    leg.name = i ? 'Leg_R' : 'Leg_L';
    leg.position.set(x, 3.4, z);
    leg.rotation.x = rx;
    add(leg, new Mesh(new CapsuleGeometry(0.85, 0.9, 10, 20), red), 'Leg', 0, -1.2, 0);
    add(leg, new Mesh(new SphereGeometry(1.15, 28, 20), black), 'Boot', 0, -2.73, 0.4).scale.set(1, 0.58, 1.4);
    body.add(leg);
  });

  // ── lengan pose-A dengan strip putih dan sarung tangan hitam besar
  const arm = (side: -1 | 1, rotZ: number, rotX: number, thumbUp: boolean) => {
    const g = new Group();
    g.name = side < 0 ? 'Arm_L' : 'Arm_R';
    g.position.set(side * 1.95, 6.1, 0);
    g.rotation.set(rotX, 0, rotZ);
    add(g, new Mesh(new SphereGeometry(0.95, 24, 18), red), 'Shoulder');
    add(g, new Mesh(new CapsuleGeometry(0.82, 0.9, 10, 20), red), 'Sleeve', 0, -1.0, 0);
    add(g, new Mesh(new TorusGeometry(0.84, 0.18, 12, 28), white), 'Stripe', 0, -1.65, 0).rotation.x = Math.PI / 2;
    add(g, new Mesh(new SphereGeometry(1.0, 28, 20), black), 'Glove', 0, -2.7, 0.1).scale.set(1.05, 0.9, 1.15);
    if (thumbUp) add(g, new Mesh(new CapsuleGeometry(0.38, 0.6, 4, 10), black), 'Thumb', side * 0.15, -2.0, 0.4);
    body.add(g);
  };
  if (variant.pose === 'fist') {
    arm(1, Math.PI * 0.85, 0.3, false);
    arm(-1, -0.5, -0.3, false);
  } else {
    arm(1, Math.PI * 0.68, 0.35, true);
    arm(-1, -0.5, 0, false);
  }

  // ── kepala / helm (0.45H)
  const head = new Group();
  head.name = 'Head';
  head.position.set(0, HEXA_H - SK.y, 0);
  body.add(head);
  add(head, new Mesh(new SphereGeometry(1, 56, 40), red), 'Skull').scale.set(SK.x, SK.y, SK.z);
  // visor hitam rata dengan helm; mata biru emisi berada DI DALAM visor
  add(head, new Mesh(curvedPlate(5.9, 3.3, -0.35, 0.18), visor), 'Visor');
  const glow = (name: string, x: number) => {
    add(head, new Mesh(curvedPlate(1.15, 2.1, -0.35, 0.2, x, 2, 0.05), eye), name);
    add(head, new Mesh(curvedPlate(0.34, 0.46, 0.35, 0.22, x - 0.17, 2, 0.02), white), `${name}_Glint`);
  };
  if (variant.pose === 'thumb') {
    for (const r of [0.8, -0.8]) {
      const x = -1.5 - r * 0.2, y = -0.35 + (r > 0 ? -0.4 : 0.4);
      add(head, new Mesh(new BoxGeometry(1.1, 0.3, 0.06), eye), 'Eye_L', x, y, skullZ(x, y) + 0.2).rotation.z = r;
    }
    glow('Eye_R', 1.5);
  } else {
    glow('Eye_L', -1.5);
    glow('Eye_R', 1.5);
  }
  // logo kubus di dahi (margin dari visor)
  const logo = hex(head, 0.55, black, 'Logo', 0, 2.05, 2.1, -0.85);
  hex(logo, 0.41, red, 'LogoInset', 0, 0, 0.05);
  for (const r of [0, (Math.PI * 2) / 3, (-Math.PI * 2) / 3]) {
    const bar = add(logo, new Mesh(new BoxGeometry(0.09, 0.27, 0.08), black), 'LogoEdge');
    bar.position.set(-Math.sin(r) * 0.13, Math.cos(r) * 0.13, 0.12);
    bar.rotation.z = r;
  }
  // headphone (ring abu + tutup merah) dan antena tebal
  for (const s of [-1, 1]) {
    const n = s < 0 ? 'L' : 'R';
    const cup = new Group();
    cup.name = `Headphone_${n}`;
    cup.position.set(s * (SK.x + 0.3), -0.3, 0);
    cup.scale.set(1, 1.18, 1);
    add(cup, new Mesh(new CylinderGeometry(1.35, 1.35, 0.9, 32), gray), 'Ring').rotation.z = Math.PI / 2;
    add(cup, new Mesh(new CylinderGeometry(0.98, 0.98, 0.24, 28), red), 'Cap', s * 0.5, 0, 0).rotation.z = Math.PI / 2;
    add(cup, new Mesh(new CylinderGeometry(1.02, 1.02, 0.2, 28), black), 'Inner', -s * 0.45, 0, 0).rotation.z = Math.PI / 2;
    head.add(cup);
    add(head, new Mesh(new CapsuleGeometry(0.24, 2.9, 6, 12), red), `Antenna_${n}`, s * (SK.x + 0.05), 2.45, -0.05).rotation.z = -s * 0.03;
  }
  return root;
}
