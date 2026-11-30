/**
 * Asset QA for product GLBs.
 *
 *   npm run assets:validate                     # every file registered in the experience registry
 *   npm run assets:validate -- path/to.glb iced-cup   # any GLB against an asset kind
 *
 * Fails (exit 1) on missing contract nodes, bad scale or budget overruns;
 * warns on advisory issues. Run it before dropping a new model into public/models.
 */
import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO, type Document } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { BUDGET, DRIVEN_MATERIALS, REQUIRED_NODES, UNIT_IN_METERS } from '../src/experience/core/contract';
import type { AssetKind } from '../src/experience/core/types';

await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
io.setLogger({ debug() {}, info() {}, warn() {}, error() {} } as never);

interface Report {
  file: string;
  errors: string[];
  warnings: string[];
  info: string[];
}

function triangles(doc: Document) {
  let n = 0;
  for (const mesh of doc.getRoot().listMeshes())
    for (const prim of mesh.listPrimitives()) {
      const idx = prim.getIndices();
      n += (idx ? idx.getCount() : (prim.getAttribute('POSITION')?.getCount() ?? 0)) / 3;
    }
  return Math.round(n);
}

function worldBounds(doc: Document) {
  // Bounds of the default scene in model units (a rough size check, not exact).
  const max = [-Infinity, -Infinity, -Infinity];
  const min = [Infinity, Infinity, Infinity];
  const walk = (node: ReturnType<Document['getRoot']>['listNodes'] extends () => (infer N)[] ? N : never) => {
    const mesh = node.getMesh();
    if (mesh) {
      const m = node.getWorldMatrix();
      for (const prim of mesh.listPrimitives()) {
        const pos = prim.getAttribute('POSITION');
        if (!pos) continue;
        // getElement() de-normalises quantised (meshopt / KHR_mesh_quantization) positions.
        const v = [0, 0, 0];
        for (let i = 0; i < pos.getCount(); i++) {
          pos.getElement(i, v);
          const x = v[0], y = v[1], z = v[2];
          const p = [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
          for (let k = 0; k < 3; k++) {
            min[k] = Math.min(min[k], p[k]);
            max[k] = Math.max(max[k], p[k]);
          }
        }
      }
    }
    node.listChildren().forEach(walk as never);
  };
  for (const scene of doc.getRoot().listScenes()) scene.listChildren().forEach(walk as never);
  return { min, max, size: max.map((v, i) => v - min[i]) };
}

export async function validate(file: string, kind: AssetKind): Promise<Report> {
  const r: Report = { file: basename(file), errors: [], warnings: [], info: [] };
  const bytes = statSync(file).size;
  const doc = await io.readBinary(new Uint8Array(readFileSync(file)));
  const root = doc.getRoot();

  r.info.push(`${(bytes / 1024).toFixed(0)} KB, ${triangles(doc)} tris, ${root.listMaterials().length} materials, ${root.listTextures().length} textures`);
  if (bytes > BUDGET.maxBytes) r.errors.push(`File is ${(bytes / 1e6).toFixed(2)} MB (budget ${BUDGET.maxBytes / 1e6} MB). Compress textures (KTX2) and meshes (meshopt).`);
  if (triangles(doc) > BUDGET.maxTriangles) r.errors.push(`Too many triangles (budget ${BUDGET.maxTriangles}).`);

  const names = new Set(root.listNodes().map((n) => n.getName()));
  for (const need of REQUIRED_NODES[kind]) if (!names.has(need)) r.errors.push(`Missing required node "${need}".`);
  const matNames = new Set(root.listMaterials().map((m) => m.getName()));
  for (const need of DRIVEN_MATERIALS[kind]) if (!matNames.has(need)) r.warnings.push(`Material "${need}" not found — that option won't recolour.`);
  if (kind === 'iced-cup') {
    const ice = [...names].filter((n) => /^Ice_\d+$/.test(n)).length;
    if (ice < 3) r.warnings.push(`Only ${ice} Ice_n nodes; "Normal Ice" shows up to 10 cubes.`);
    if (ice > 10) r.warnings.push(`${ice} Ice_n nodes; only the first 10 are used.`);
  }

  // Scale: 1 unit = 5 cm. A drink glass is ~13 cm tall (≈2.6 units); pastries ~12–16 cm wide.
  const { size } = worldBounds(doc);
  const tallest = Math.max(...size) * UNIT_IN_METERS * 100;
  r.info.push(`size ≈ ${size.map((s) => (s * UNIT_IN_METERS * 100).toFixed(1)).join(' × ')} cm (x·y·z)`);
  if (tallest < 6 || tallest > 40) r.errors.push(`Largest dimension is ${tallest.toFixed(1)} cm — model units must be 1 unit = 5 cm (expected roughly 8–30 cm).`);

  for (const t of root.listTextures()) {
    const s = t.getSize();
    if (s && Math.max(...s) > BUDGET.maxTextureSize) r.errors.push(`Texture "${t.getName()}" is ${s.join('×')} (max ${BUDGET.maxTextureSize}).`);
    if (s && (s[0] & (s[0] - 1) || s[1] & (s[1] - 1))) r.warnings.push(`Texture "${t.getName()}" is not power-of-two (${s.join('×')}).`);
  }
  if (root.listAnimations().length) r.warnings.push('Contains animations; the viewer does not play them.');
  const ext = doc.getRoot().listExtensionsUsed().map((e) => e.extensionName);
  if (ext.includes('KHR_draco_mesh_compression')) r.warnings.push('Draco needs a decoder download; prefer EXT_meshopt_compression.');
  return r;
}

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const targets: [string, AssetKind][] = [];
if (args.length >= 2) targets.push([resolve(args[0]), args[1] as AssetKind]);
else {
  const { EXPERIENCES } = await import('../src/experience/assets/registry');
  for (const d of Object.values(EXPERIENCES)) {
    const f = resolve(here, '../public/models', `${d.id}.glb`);
    if (existsSync(f)) targets.push([f, d.kind]);
    else console.log(`– ${d.id}.glb not found (runtime falls back to procedural model)`);
  }
}

let failed = 0;
for (const [file, kind] of targets) {
  const r = await validate(file, kind);
  const ok = r.errors.length === 0;
  if (!ok) failed++;
  console.log(`${ok ? '✔' : '✘'} ${r.file} [${kind}]  ${r.info.join(' · ')}`);
  r.errors.forEach((e) => console.log(`    ✘ ${e}`));
  r.warnings.forEach((w) => console.log(`    ! ${w}`));
}
console.log(failed ? `\n${failed} asset(s) failed QA.` : '\nAll assets pass QA.');
process.exit(failed ? 1 : 0);
