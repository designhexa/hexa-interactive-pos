import {
  BoxGeometry, CapsuleGeometry, Color, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry,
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
 * Maskot Hexa (dari gambar): kepala merah dengan visor hitam + mata cyan, headphone hitam,
 * dua antena, logo kubus di dahi, badan merah dengan sabuk hitam + gesper X, sarung tangan & sepatu hitam.
 */
function buildHexa(variant: RobotVariant): Group {
  const root = new Group();
  root.name = 'Robot';
  const red = mat(variant.body, 0.32);
  const black = mat('#1b1416', 0.4, 0.1);
  const white = mat('#f6f2ee', 0.5);
  const visor = mat('#0a0c12', 0.1, 0.4);
  const eye = new MeshStandardMaterial({ color: variant.eye, emissive: variant.eye, emissiveIntensity: 1.8, roughness: 0.4 });
  const add = (parent: Group, m: Mesh, name: string, x = 0, y = 0, z = 0) => {
    m.name = name; m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
  };
  const jump = variant.pose === 'fist';
  const body = new Group();
  body.name = 'Body';
  body.position.y = jump ? 1.6 : 0;
  root.add(body);

  // torso + belt + X buckle + chest badge
  add(body, new Mesh(new CapsuleGeometry(1.55, 1.0, 8, 24), red), 'Torso', 0, 3.0, 0);
  add(body, new Mesh(new TorusGeometry(1.78, 0.2, 10, 32), black), 'Belt', 0, 2.4, 0).rotation.x = Math.PI / 2;
  add(body, new Mesh(new RoundedBoxGeometry(1.1, 0.9, 0.3, 3, 0.15), white), 'Buckle', 0, 2.4, 1.78);
  for (const r of [Math.PI / 4, -Math.PI / 4]) add(body, new Mesh(new BoxGeometry(0.8, 0.14, 0.12), black), 'BuckleX', 0, 2.4, 1.97).rotation.z = r;
  add(body, new Mesh(new RoundedBoxGeometry(0.9, 1.0, 0.2, 3, 0.15), black), 'Badge', 0, 3.7, 1.55);
  for (const y of [3.9, 3.7, 3.5]) add(body, new Mesh(new BoxGeometry(0.55, 0.08, 0.06), red), 'BadgeLine', 0, y, 1.68);

  // legs
  const legs: Array<[number, number, number, number]> = jump ? [[-0.9, 0.9, 0.2, 0.25], [1.0, 1.7, 0.9, -0.9]] : [[-0.95, 0.5, 0, 0], [0.95, 0.5, 0, 0]];
  legs.forEach(([x, y, z, rx], i) => {
    const leg = new Group();
    leg.name = i ? 'Leg_R' : 'Leg_L';
    leg.position.set(x, y + (jump ? 0.9 : 1.1), z);
    leg.rotation.x = rx;
    add(leg, new Mesh(new CapsuleGeometry(0.62, 0.9, 6, 16), red), 'Thigh', 0, 0.3, 0);
    add(leg, new Mesh(new SphereGeometry(0.95, 24, 18), black), 'Boot', 0, -0.7, 0.2).scale.set(1, 0.8, 1.25);
    body.add(leg);
  });

  // arms: pose-driven (static; animated only by the idle bob)
  const arm = (side: -1 | 1, rotZ: number, rotX: number, thumbUp: boolean, fist: boolean) => {
    const g = new Group();
    g.name = side < 0 ? 'Arm_L' : 'Arm_R';
    g.position.set(side * 2.0, 4.3, 0);
    g.rotation.set(rotX, 0, rotZ);
    add(g, new Mesh(new CapsuleGeometry(0.55, 1.1, 6, 16), red), 'Sleeve', 0, -0.8, 0);
    add(g, new Mesh(new TorusGeometry(0.58, 0.1, 8, 20), white), 'Stripe', 0, -0.35, 0).rotation.x = Math.PI / 2;
    const hand = add(g, new Mesh(new SphereGeometry(0.78, 24, 18), black), 'Glove', 0, -1.9, 0);
    if (thumbUp) add(g, new Mesh(new CapsuleGeometry(0.22, 0.45, 4, 10), black), 'Thumb', 0.05, -1.2, 0.1);
    if (fist) hand.scale.set(1, 1.05, 1);
    body.add(g);
  };
  if (variant.pose === 'fist') {
    arm(1, Math.PI * 0.85, 0.3, false, true); // raised fist
    arm(-1, -0.5, -0.3, false, false);
  } else {
    arm(1, Math.PI * 0.78, 0.6, true, false); // thumbs-up
    arm(-1, -0.15, 0, false, false);
  }

  // head — big chibi proportions like the mascot art
  const head = new Group();
  head.name = 'Head';
  head.position.set(0, 7.3, 0);
  body.add(head);
  add(head, new Mesh(new SphereGeometry(3.0, 48, 32), red), 'Skull').scale.set(1.18, 0.98, 1.02);
  // rounded black visor sitting proud of the shell, thin red rim comes from the shell around it
  add(head, new Mesh(new RoundedBoxGeometry(5.5, 3.4, 1.4, 6, 1.0), visor), 'Visor', 0, -0.2, 2.45);
  const glow = (name: string, w: number, h2: number, x: number, y: number, rot = 0) => {
    const m = add(head, new Mesh(new CapsuleGeometry(w, h2, 6, 16), eye), name, x, y, 3.2);
    m.rotation.z = rot; m.scale.z = 0.45;
  };
  if (variant.pose === 'thumb') {
    // left eye: ">" chevron, right eye: oval
    for (const r of [0.8, -0.8]) {
      const m = add(head, new Mesh(new BoxGeometry(0.95, 0.22, 0.12), eye), 'Eye_L', -1.2 - r * 0.15, -0.2 + (r > 0 ? -0.3 : 0.3), 3.15);
      m.rotation.z = r;
    }
    glow('Eye_R', 0.42, 0.9, 1.25, -0.2);
  } else {
    glow('Eye_L', 0.5, 0.85, -1.25, -0.2);
    glow('Eye_R', 0.5, 0.85, 1.25, -0.2);
  }
  // forehead cube logo (black hex badge)
  add(head, new Mesh(new CylinderGeometry(0.62, 0.62, 0.16, 6), black), 'Logo', 0, 2.05, 2.15).rotation.x = Math.PI / 2 - 0.62;
  // headphones + side antennas
  for (const s of [-1, 1]) {
    const n = s < 0 ? 'L' : 'R';
    add(head, new Mesh(new CylinderGeometry(1.25, 1.25, 1.1, 32), black), `Muff_${n}`, s * 3.45, -0.2, 0).rotation.z = Math.PI / 2;
    add(head, new Mesh(new CylinderGeometry(0.85, 0.85, 0.22, 28), red), `MuffCap_${n}`, s * 4.05, -0.2, 0).rotation.z = Math.PI / 2;
    add(head, new Mesh(new TorusGeometry(1.5, 0.1, 8, 24, Math.PI * 0.55), white), `Band_${n}`, s * 3.0, 0.6, 0).rotation.set(0, Math.PI / 2, s * 0.15 + 1.0);
    const ant = add(head, new Mesh(new CapsuleGeometry(0.27, 2.1, 6, 12), red), `Antenna_${n}`, s * 3.7, 2.3, 0);
    ant.rotation.z = -s * 0.2;
  }
  return root;
}
