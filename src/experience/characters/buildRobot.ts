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
  { id: 'hexa-semangat', name: 'Hexa Semangat', tagline: 'Karakter baru: lompat & kepalan tangan', shape: 'hexa', pose: 'fist', body: '#e0281e', accent: '#ffffff', eye: '#3cd7ff' },
  { id: 'hexa-santai', name: 'Hexa Santai', tagline: 'Karakter baru: acungkan jempol', shape: 'hexa', pose: 'thumb', body: '#e0281e', accent: '#ffffff', eye: '#3cd7ff' },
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

/**
 * Squircle patch laid over the front of the skull ellipsoid (semi-axes 3.48 / 2.93 / 3.11): a dense grid
 * so it can bend with the surface; its rim sinks into the shell so the visor reads as inset, not stuck-on.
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
      const k = 1 - (x / 3.48) ** 2 - (y / 2.93) ** 2;
      const zs = 3.11 * Math.sqrt(Math.max(0.02, k));
      const rim = m > 0.9 ? ((m - 0.9) / 0.1) * (proud + rimSink) : 0;
      pos.push(x, y, zs + proud - rim);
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

/**
 * Maskot Hexa — mengikuti turnaround sheet: kepala besar (egg), visor hitam bertakik dengan mata biru,
 * headphone cincin hitam + tutup merah, dua antena tipis tinggi, logo kubus di dahi, badan kecil,
 * lencana heksagon di dada, sabuk hitam + X putih, lengan pose-A dengan strip putih, sarung tangan & sepatu hitam.
 */
function buildHexa(variant: RobotVariant): Group {
  const root = new Group();
  root.name = 'Robot';
  const red = mat(variant.body, 0.3);
  const black = mat('#141012', 0.4, 0.1);
  const gray = mat('#38363a', 0.45, 0.2);
  const white = mat('#f6f2ee', 0.45);
  const visor = mat('#050507', 0.08, 0.5);
  visor.side = DoubleSide;
  const eye = new MeshStandardMaterial({ color: variant.eye, emissive: variant.eye, emissiveIntensity: 1.6, roughness: 0.3 });
  const add = (parent: Group, m: Mesh, name: string, x = 0, y = 0, z = 0) => {
    m.name = name; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  /** Flat hexagon plate facing +z (pointy-top). */
  const hex = (parent: Group, r: number, material: MeshStandardMaterial, name: string, x: number, y: number, z: number, tilt = 0) => {
    const g = new Group();
    g.position.set(x, y, z);
    g.rotation.x = tilt;
    const m = new Mesh(new CylinderGeometry(r, r, 0.16, 6), material);
    m.name = name; m.rotation.set(Math.PI / 2, 0, 0);
    m.rotation.y = 0;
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

  // torso (slightly tapered feel via scale), neck, belt + white X
  const suit = new SplineCurve([
    new Vector2(0.001, 2.1), new Vector2(1.3, 2.18), new Vector2(1.72, 2.5), new Vector2(1.86, 3.05),
    new Vector2(1.9, 3.9), new Vector2(1.86, 4.8), new Vector2(1.6, 5.5), new Vector2(0.95, 5.88), new Vector2(0.001, 5.98),
  ]).getPoints(48);
  add(body, new Mesh(new LatheGeometry(suit, 48), red), 'Torso').scale.set(1.1, 1, 0.92);
  add(body, new Mesh(new CylinderGeometry(1.25, 1.4, 0.45, 28), black), 'Neck', 0, 5.6, 0);
  const belt = new Group();
  belt.name = 'Belt'; belt.position.y = 3.05; belt.scale.set(1.1, 1, 0.92);
  add(belt, new Mesh(new TorusGeometry(1.86, 0.27, 14, 48), black), 'BeltRing').rotation.x = Math.PI / 2;
  body.add(belt);
  for (const r of [Math.PI / 4, -Math.PI / 4]) add(body, new Mesh(new RoundedBoxGeometry(1.15, 0.27, 0.16, 2, 0.1), white), 'BuckleX', 0, 3.05, 1.98).rotation.z = r;
  // chest badge: black hexagon, red inset, three white bars
  const badge = hex(body, 0.8, black, 'Badge', 0, 4.55, 1.72);
  hex(badge, 0.6, red, 'BadgeInset', 0, 0, 0.1);
  for (const y of [0.28, 0, -0.28]) add(badge, new Mesh(new RoundedBoxGeometry(0.62, 0.11, 0.08, 2, 0.04), white), 'BadgeBar', 0, y * 0.75, 0.2);

  // legs + boots
  const legs: Array<[number, number, number]> = jump ? [[-1.0, 0.15, 0], [1.0, -1.1, 0.4]] : [[-1.0, 0, 0], [1.0, 0, 0]];
  legs.forEach(([x, rx, z], i) => {
    const leg = new Group();
    leg.name = i ? 'Leg_R' : 'Leg_L';
    leg.position.set(x, 2.9, z);
    leg.rotation.x = rx;
    add(leg, new Mesh(new CapsuleGeometry(0.85, 0.9, 10, 20), red), 'Leg', 0, -0.95, 0);
    add(leg, new Mesh(new SphereGeometry(1.15, 28, 20), black), 'Boot', 0, -2.28, 0.35).scale.set(1, 0.58, 1.4);
    body.add(leg);
  });

  // arms (A-pose by default) with white strip and black mitten glove
  const arm = (side: -1 | 1, rotZ: number, rotX: number, thumbUp: boolean) => {
    const g = new Group();
    g.name = side < 0 ? 'Arm_L' : 'Arm_R';
    g.position.set(side * 1.7, 5.0, 0);
    add(g, new Mesh(new SphereGeometry(0.95, 24, 18), red), 'Shoulder');
    g.rotation.set(rotX, 0, rotZ);
    add(g, new Mesh(new CapsuleGeometry(0.82, 0.9, 10, 20), red), 'Sleeve', 0, -0.95, 0);
    add(g, new Mesh(new TorusGeometry(0.82, 0.19, 12, 28), white), 'Stripe', 0, -1.45, 0).rotation.x = Math.PI / 2;
    add(g, new Mesh(new SphereGeometry(1.0, 28, 20), black), 'Glove', 0, -2.6, 0.1).scale.set(1.05, 0.88, 1.15);
    if (thumbUp) add(g, new Mesh(new CapsuleGeometry(0.3, 0.55, 4, 10), black), 'Thumb', side * 0.15, -1.9, 0.35);
    body.add(g);
  };
  if (variant.pose === 'fist') {
    arm(1, Math.PI * 0.85, 0.3, false);
    arm(-1, -0.6, -0.3, false);
  } else {
    arm(1, Math.PI * 0.68, 0.35, true);
    arm(-1, -0.6, 0, false);
  }

  // head
  const head = new Group();
  head.name = 'Head';
  head.position.set(0, 8.3, 0);
  body.add(head);
  add(head, new Mesh(new SphereGeometry(3.05, 48, 32), red), 'Skull').scale.set(1.14, 0.96, 1.02);
  add(head, new Mesh(curvedPlate(5.7, 3.3, -0.2, 0.18), visor), 'Visor');
  add(head, new Mesh(curvedPlate(1.7, 0.4, 1.55, 0.18), visor), 'VisorNotch');
  // eyes live INSIDE the visor: ellipse patches hugging the visor surface (no protrusion)
  const surf = (x: number, y: number) => 3.11 * Math.sqrt(Math.max(0.02, 1 - (x / 3.48) ** 2 - (y / 2.93) ** 2));
  const glow = (name: string, x: number) => {
    add(head, new Mesh(curvedPlate(1.0, 1.9, -0.2, 0.2, x, 2, 0.05), eye), name);
    add(head, new Mesh(curvedPlate(0.3, 0.4, 0.35, 0.22, x - 0.15, 2, 0.02), white), `${name}_Glint`);
  };
  if (variant.pose === 'thumb') {
    for (const r of [0.8, -0.8]) {
      const x = -1.3 - r * 0.15, y = -0.2 + (r > 0 ? -0.35 : 0.35);
      add(head, new Mesh(new BoxGeometry(1.0, 0.26, 0.06), eye), 'Eye_L', x, y, surf(x, y) + 0.2).rotation.z = r;
    }
    glow('Eye_R', 1.35);
  } else {
    glow('Eye_L', -1.35);
    glow('Eye_R', 1.35);
  }
  // forehead cube logo: black hexagon outline + inner "Y"
  const logo = hex(head, 0.5, black, 'Logo', 0, 2.5, 1.74, -1.0);
  hex(logo, 0.37, red, 'LogoInset', 0, 0, 0.05);
  for (const r of [0, (Math.PI * 2) / 3, (-Math.PI * 2) / 3]) {
    const bar = add(logo, new Mesh(new BoxGeometry(0.08, 0.24, 0.08), black), 'LogoEdge', 0, 0, 0.12);
    bar.position.set(-Math.sin(r) * 0.12, Math.cos(r) * 0.12, 0.12);
    bar.rotation.z = r;
  }
  // headphones + thin tall antennas
  for (const s of [-1, 1]) {
    const n = s < 0 ? 'L' : 'R';
    const cup = new Group();
    cup.name = `Headphone_${n}`;
    cup.position.set(s * 3.5, -0.3, 0);
    cup.scale.set(1, 1.18, 1);
    add(cup, new Mesh(new CylinderGeometry(1.3, 1.3, 0.9, 32), gray), 'Ring').rotation.z = Math.PI / 2;
    add(cup, new Mesh(new CylinderGeometry(0.95, 0.95, 0.24, 28), red), 'Cap', s * 0.5, 0, 0).rotation.z = Math.PI / 2;
    add(cup, new Mesh(new CylinderGeometry(1.0, 1.0, 0.2, 28), black), 'Inner', -s * 0.45, 0, 0).rotation.z = Math.PI / 2;
    head.add(cup);
    add(head, new Mesh(new CapsuleGeometry(0.2, 2.6, 6, 12), red), `Antenna_${n}`, s * 3.45, 2.3, -0.05).rotation.z = -s * 0.03;
  }
  return root;
}
