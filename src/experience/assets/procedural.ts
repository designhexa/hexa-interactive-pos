/**
 * Procedural asset builders.
 * Used (1) at runtime as a fallback when a GLB is missing or fails, and
 * (2) by scripts/generate-models.ts to bake placeholder GLBs into /public.
 * They emit the same node/material names a production GLB must provide
 * (see core/contract.ts), so the configurator drives both identically.
 *
 * NOTE: these are stylised placeholders, NOT photoreal assets.
 * Pure Three.js — no DOM access — so it runs in Node too.
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MATERIAL, MAX_ICE, NODE } from '../core/contract';
import type { AssetKind, VisualState } from '../core/types';

const v2 = (x: number, y: number) => new THREE.Vector2(x, y);

function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material) {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function std(name: string, color: string, params: THREE.MeshPhysicalMaterialParameters = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, metalness: 0, ...params });
  m.name = name;
  return m;
}

/* ------------------------------------------------------------------ iced */
const GLASS_H = 2.6;
const BASE_T = 0.14;
const R_IN_BOTTOM = 0.515;
const R_IN_TOP = 0.645;
const rIn = (y: number) => R_IN_BOTTOM + ((y - BASE_T) * (R_IN_TOP - R_IN_BOTTOM)) / (GLASS_H - BASE_T);
export const LIQUID_SURFACE = 1.95;
const TOP_LAYER = 0.42;

/** A frustum slice of liquid that hugs the inner glass wall between y0..y1. */
/** Gap between liquid and inner glass wall — syrup streaks live in this gap. */
const WALL_GAP = 0.035;

function liquidSlice(y0: number, y1: number, inset = WALL_GAP, openEnded = false) {
  const g = new THREE.CylinderGeometry(rIn(y1) - inset, rIn(y0) - inset, y1 - y0, 48, 1, openEnded);
  g.translate(0, (y1 - y0) / 2 + y0, 0);
  return g;
}

/** Deterministic ice layout: top ring first so "Less Ice" keeps visible cubes. */
const ICE_LAYOUT: [number, number, number, number][] = [
  [0.22, 1.98, 0.12, 0.4],
  [-0.2, 2.02, 0.18, 1.1],
  [0.05, 2.06, -0.26, 2.3],
  [-0.24, 1.92, -0.16, 0.8],
  [0.3, 1.9, -0.18, 1.7],
  [-0.02, 2.14, 0.02, 0.2],
  [0.1, 1.74, 0.3, 2.9],
  [-0.3, 1.7, 0.1, 0.6],
  [0.18, 1.62, -0.05, 1.4],
  [-0.08, 1.58, -0.3, 2.0],
];

function buildIcedCup(state: VisualState) {
  const root = new THREE.Group();
  root.name = NODE.root;

  // Thick-walled tumbler via lathe (outer wall → rim → inner wall → base).
  const profile = [
    v2(0, 0),
    v2(0.53, 0),
    v2(0.55, 0.025),
    v2(0.68, GLASS_H),
    v2(R_IN_TOP, GLASS_H),
    v2(R_IN_BOTTOM, BASE_T),
    v2(0, BASE_T),
  ];
  const glass = mesh(
    NODE.glass,
    new THREE.LatheGeometry(profile, 64),
    std(MATERIAL.glass, '#ffffff', {
      roughness: 0.05,
      transmission: 1,
      thickness: 0.15,
      ior: 1.47,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      specularIntensity: 1,
    }),
  );
  glass.renderOrder = 2;
  glass.castShadow = false;
  root.add(glass);

  // Matte-ish liquid: low clearcoat/specular so dark coffee stays brown instead of washing out grey.
  const liquid = { roughness: 0.42, clearcoat: 0.12, clearcoatRoughness: 0.35, specularIntensity: 0.45 };
  root.add(mesh(NODE.liquidBase, liquidSlice(BASE_T + 0.004, 1.2, WALL_GAP, true), std(MATERIAL.liquidBase, state.baseColor, liquid)));
  const floor = mesh(`${NODE.liquidBase}_Floor`, new THREE.CircleGeometry(R_IN_BOTTOM - WALL_GAP, 48), std(MATERIAL.liquidBase, state.baseColor, liquid));
  floor.rotation.x = Math.PI / 2;
  floor.position.y = BASE_T + 0.004;
  root.add(floor);
  // Three thin slices fake the soft milk→espresso gradient (colours are lerped by the configurator).
  root.add(mesh(`${NODE.liquidMid}_A`, liquidSlice(1.2, 1.31, WALL_GAP, true), std(MATERIAL.liquidMidA, state.baseColor, liquid)));
  root.add(mesh(NODE.liquidMid, liquidSlice(1.31, 1.42, WALL_GAP, true), std(MATERIAL.liquidMid, state.topColor, liquid)));
  root.add(mesh(`${NODE.liquidMid}_B`, liquidSlice(1.42, LIQUID_SURFACE - TOP_LAYER, WALL_GAP, true), std(MATERIAL.liquidMidB, state.topColor, liquid)));

  // Top layer is built hanging down from the surface so scale.y = topDepth
  // thickens it downward (double shot) without moving the surface.
  const topGeo = new THREE.CylinderGeometry(rIn(LIQUID_SURFACE) - WALL_GAP + 0.003, rIn(LIQUID_SURFACE - TOP_LAYER) - WALL_GAP + 0.003, TOP_LAYER, 48);
  topGeo.translate(0, -TOP_LAYER / 2, 0);
  // Wrapped in a plain node: mesh nodes may get a dequantisation transform
  // from the asset optimiser, so animated transforms live on the parent.
  const top = new THREE.Group();
  top.name = NODE.liquidTop;
  top.position.y = LIQUID_SURFACE;
  top.add(mesh(`${NODE.liquidTop}_Mesh`, topGeo, std(MATERIAL.liquidTop, state.topColor, liquid)));
  root.add(top);

  const iceGeo = new RoundedBoxGeometry(0.36, 0.33, 0.34, 4, 0.085);
  const iceMat = std(MATERIAL.ice, '#e4f4f9', {
    roughness: 0.1,
    transmission: 0.92,
    thickness: 0.35,
    ior: 1.31,
    transparent: true,
    opacity: 0.9,
    specularIntensity: 1,
  });
  ICE_LAYOUT.slice(0, MAX_ICE).forEach(([x, y, z, r], i) => {
    const cube = new THREE.Group();
    cube.name = NODE.ice(i);
    cube.position.set(x, y - 0.1, z); // cubes sit partly submerged at the surface
    cube.rotation.set(r * 0.6, r, r * 0.35);
    cube.scale.setScalar(0.9 + ((i * 7) % 4) * 0.05);
    cube.add(mesh(`${NODE.ice(i)}_Mesh`, iceGeo, iceMat));
    root.add(cube);
  });

  // Caramel / syrup: tapered streaks running down the inner wall, ending in a drop.
  const drizzle = new THREE.Group();
  drizzle.name = NODE.drizzle;
  const accent = std(MATERIAL.accent, state.accentColor, { roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  for (let k = 0; k < 7; k++) {
    const theta = (k / 7) * Math.PI * 2 + 0.35;
    const top = LIQUID_SURFACE + 0.3 - (k % 3) * 0.08;
    const bottom = 0.95 + ((k * 53) % 7) * 0.1;
    const pts: THREE.Vector3[] = [];
    for (let n = 0; n <= 14; n++) {
      const y = top - (n / 14) * (top - bottom);
      const wobble = Math.sin(n * 0.8 + k * 1.7) * 0.05; // lateral meander
      const t = theta + wobble;
      const r = rIn(y) - WALL_GAP * 0.72;
      pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const SEG = 48;
    const geo = new THREE.TubeGeometry(curve, SEG, 1, 10);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const c = new THREE.Vector3();
    const v = new THREE.Vector3();
    for (let i = 0; i <= SEG; i++) {
      const t = i / SEG;
      curve.getPointAt(t, c);
      // thick at the rim, thin neck, then a rounded drop at the tip
      const neck = 0.03 - 0.014 * t;
      const drop = t > 0.82 ? 0.03 * Math.sin(((t - 0.82) / 0.18) * Math.PI * 0.92) : 0;
      const r = Math.max(0.004, neck + drop);
      for (let j = 0; j <= 10; j++) {
        const idx = i * 11 + j;
        v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(r).add(c);
        pos.setXYZ(idx, v.x, v.y, v.z);
      }
    }
    geo.computeVertexNormals();
    drizzle.add(mesh(`${NODE.drizzle}_${k}`, geo, accent));
  }
  root.add(drizzle);

  const strawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.1, 0.3, 0.05),
    new THREE.Vector3(0.2, 1.7, 0.06),
    new THREE.Vector3(0.36, 3.15, 0.1),
    new THREE.Vector3(0.42, 3.3, 0.1),
  ]);
  root.add(mesh(NODE.straw, new THREE.TubeGeometry(strawCurve, 32, 0.05, 12), std('M_Straw', '#29241e', { roughness: 0.6 })));
  return root;
}

/* ------------------------------------------------------------- hot mug */
function heartShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.3);
  s.bezierCurveTo(-0.08, -0.2, -0.36, -0.06, -0.34, 0.12);
  s.bezierCurveTo(-0.32, 0.3, -0.1, 0.34, 0, 0.18);
  s.bezierCurveTo(0.1, 0.34, 0.32, 0.3, 0.34, 0.12);
  s.bezierCurveTo(0.36, -0.06, 0.08, -0.2, 0, -0.3);
  return s;
}

function buildHotMug(state: VisualState) {
  const root = new THREE.Group();
  root.name = NODE.root;
  const ceramic = std('M_Ceramic', '#f4eee4', { roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25 });

  const plate = mesh(
    NODE.plate,
    new THREE.LatheGeometry([v2(0, 0), v2(1.05, 0), v2(1.22, 0.1), v2(1.25, 0.14), v2(1.18, 0.13), v2(0.95, 0.07), v2(0, 0.07)], 72),
    ceramic,
  );
  root.add(plate);

  const cup = mesh(
    NODE.vessel,
    new THREE.LatheGeometry(
      [v2(0, 0.07), v2(0.4, 0.07), v2(0.44, 0.11), v2(0.6, 0.42), v2(0.76, 1.05), v2(0.79, 1.2), v2(0.75, 1.2), v2(0.72, 1.06), v2(0.56, 0.44), v2(0.42, 0.22), v2(0, 0.22)],
      72,
    ),
    ceramic,
  );
  root.add(cup);

  const handle = mesh('Handle', new THREE.TorusGeometry(0.25, 0.06, 16, 40, Math.PI * 1.15), ceramic);
  handle.position.set(0.87, 0.68, 0);
  handle.rotation.z = -Math.PI * 0.575;
  root.add(handle);

  const surfaceY = 1.0;
  const crema = mesh(NODE.liquidTop, new THREE.CircleGeometry(0.705, 64), std(MATERIAL.liquidTop, state.topColor, { roughness: 0.4 }));
  crema.rotation.x = -Math.PI / 2;
  crema.position.y = surfaceY;
  root.add(crema);

  const ring = mesh(NODE.liquidBase, new THREE.RingGeometry(0.5, 0.705, 64), std(MATERIAL.liquidBase, state.baseColor, { roughness: 0.6 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = surfaceY + 0.003;
  root.add(ring);

  const heart = mesh(NODE.foam, new THREE.ShapeGeometry(heartShape(), 24), std(MATERIAL.foam, state.accentColor, { roughness: 0.6 }));
  heart.rotation.x = -Math.PI / 2;
  heart.rotation.z = Math.PI / 2;
  heart.position.y = surfaceY + 0.006;
  heart.scale.setScalar(0.95);
  root.add(heart);
  return root;
}

/* -------------------------------------------------------------- pastry */
/** Tile a geometry's UVs so baked detail textures repeat at a realistic scale. */
function scaleUV(geo: THREE.BufferGeometry, su: number, sv: number) {
  const uv = geo.attributes.uv as THREE.BufferAttribute | undefined;
  if (!uv) return;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
}

function plateFor(root: THREE.Group) {
  const plate = mesh(
    NODE.plate,
    new THREE.LatheGeometry([v2(0, 0), v2(1.5, 0), v2(1.68, 0.12), v2(1.64, 0.15), v2(1.35, 0.06), v2(0, 0.06)], 72),
    std('M_Ceramic', '#f6f1e8', { roughness: 0.3, clearcoat: 0.4 }),
  );
  root.add(plate);
}

function buildCroissant(state: VisualState) {
  const root = new THREE.Group();
  root.name = NODE.root;
  plateFor(root);
  const pastry = new THREE.Group();
  pastry.name = NODE.pastry;

  // One continuous crescent: a tube along an arc whose radius swells in the
  // middle, tapers to the horns and ripples to suggest laminated layers.
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24 - 0.5) * 2.5;
    pts.push(new THREE.Vector3(Math.sin(a) * 1.15, 0, (1 - Math.cos(a)) * 0.95 - 0.45));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const TUB = 120;
  const RAD = 28;
  const RIDGES = 7;
  const geo = new THREE.TubeGeometry(curve, TUB, 1, RAD, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const centre = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= TUB; i++) {
    const t = i / TUB;
    curve.getPointAt(t, centre);
    const body = Math.pow(Math.sin(Math.PI * t), 0.75);
    const ridge = 0.5 + 0.5 * Math.cos(t * Math.PI * 2 * RIDGES);
    const r = 0.06 + 0.5 * body * (0.9 + 0.1 * ridge);
    for (let j = 0; j <= RAD; j++) {
      const k = i * (RAD + 1) + j;
      v.fromBufferAttribute(pos, k).sub(centre).multiplyScalar(r);
      v.y *= 0.74;
      v.add(centre);
      v.y += r * 0.7;
      pos.setXYZ(k, v.x, v.y, v.z);
      // Darker grooves between layers, lighter crests (multiplies the crust colour).
      const shade = 0.72 + 0.28 * ridge;
      colors.set([shade, shade * 0.97, shade * 0.93], k * 3);
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  scaleUV(geo, 2.2, 1.6); // tile the baked crust detail maps along/around the crescent
  const crust = std(MATERIAL.crust, state.topColor, { roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.45, vertexColors: true });
  pastry.add(mesh('Crescent', geo, crust));
  pastry.position.y = 0.06;
  root.add(pastry);
  return root;
}

function buildPainAuChocolat(state: VisualState) {
  const root = new THREE.Group();
  root.name = NODE.root;
  plateFor(root);
  const pastry = new THREE.Group();
  pastry.name = NODE.pastry;
  const crust = std(MATERIAL.crust, state.topColor, { roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5 });
  const choc = std(MATERIAL.chocolate, state.baseColor, { roughness: 0.35, clearcoat: 0.6 });

  const bodyGeo = new RoundedBoxGeometry(1.75, 0.58, 1.05, 3, 0.24);
  scaleUV(bodyGeo, 2, 2);
  const body = mesh('Body', bodyGeo, crust);
  body.position.y = 0.3;
  pastry.add(body);
  [-0.34, 0, 0.34].forEach((z, i) => {
    const foldGeo = new RoundedBoxGeometry(1.66, 0.2, 0.34, 3, 0.09);
    scaleUV(foldGeo, 2, 1);
    const fold = mesh(`Fold_${i}`, foldGeo, crust);
    fold.position.set(0, 0.6 - Math.abs(z) * 0.12, z);
    fold.rotation.x = z * 0.25;
    pastry.add(fold);
  });
  const batons = new THREE.Group();
  batons.name = NODE.chocolate;
  [-0.22, 0.24].forEach((z, i) =>
    [-1, 1].forEach((side) => {
      const b = mesh(`Baton_${i}_${side}`, new RoundedBoxGeometry(0.16, 0.13, 0.26, 2, 0.04), choc);
      b.position.set(side * 0.86, 0.28 + i * 0.04, z);
      batons.add(b);
    }),
  );
  pastry.add(batons);
  pastry.position.y = 0.06;
  root.add(pastry);
  return root;
}

const BUILDERS: Record<AssetKind, (s: VisualState) => THREE.Group> = {
  'iced-cup': buildIcedCup,
  'hot-mug': buildHotMug,
  croissant: buildCroissant,
  'pain-au-chocolat': buildPainAuChocolat,
};

export function buildProcedural(kind: AssetKind, state: VisualState): THREE.Group {
  return BUILDERS[kind](state);
}
