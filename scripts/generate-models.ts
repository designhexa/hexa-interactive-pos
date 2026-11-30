/**
 * Bake placeholder GLBs for every registered experience into public/models.
 *
 *   npm run assets:models
 *
 * These are generated from the procedural builders (stylised placeholders).
 * Replace any file with a photoreal GLB that follows src/experience/core/contract.ts
 * — no code change needed. Recommended production pipeline:
 *   npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { bakeTextures } from './lib/proceduralTextures';

// GLTFExporter (binary) uses FileReader, which Node lacks.
class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((buf) => {
      this.result = buf;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((buf) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`;
      this.onloadend?.();
    });
  }
}
(globalThis as unknown as { FileReader: unknown }).FileReader = NodeFileReader;

const { EXPERIENCES } = await import('../src/experience/assets/registry');
const { buildProcedural } = await import('../src/experience/assets/procedural');

const outDir = resolve(dirname(fileURLToPath(import.meta.url)), '../public/models');
mkdirSync(outDir, { recursive: true });

await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });

// Silence the exporter's normal-normalisation notice.
const warn = console.warn;
console.warn = (...a: unknown[]) => (String(a[0]).includes('normalized normal') ? undefined : warn(...a));
io.setLogger({ debug() {}, info() {}, warn: (m: string) => warn(m), error: (m: string) => warn(m) } as never);

const tex = bakeTextures(256);

for (const d of Object.values(EXPERIENCES)) {
  const scene = new THREE.Scene();
  scene.add(buildProcedural(d.kind, d.base));
  const raw = new Uint8Array((await new GLTFExporter().parseAsync(scene, { binary: true })) as ArrayBuffer);
  // Same optimisation pass a production asset gets: weld, dedup, meshopt (EXT_meshopt_compression).
  const doc = await io.readBinary(raw);
  // Detail maps are neutral (grey / normal) so the configurator's colour tint still decides the hue.
  const root = doc.getRoot();
  const mk = (name: string, png: Uint8Array) => root.listTextures().find((t) => t.getName() === name) ?? doc.createTexture(name).setImage(png).setMimeType('image/png');
  for (const m of root.listMaterials()) {
    if (m.getName() === 'M_Crust') {
      m.setBaseColorTexture(mk('crust_albedo', tex.crustAlbedo)).setNormalTexture(mk('crust_normal', tex.crustNormal)).setNormalScale(0.9);
    }
    if (m.getName() === 'M_Ice') m.setNormalTexture(mk('ice_normal', tex.iceNormal)).setNormalScale(0.5);
  }
  await doc.transform(weld(),
    // Never merge materials: their names are part of the configurator contract.
    dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH, PropertyType.TEXTURE] }),
    prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const glb = await io.writeBinary(doc);
  writeFileSync(resolve(outDir, `${d.id}.glb`), glb);
  console.log(`✔ ${d.id}.glb  ${(raw.byteLength / 1024).toFixed(0)} KB → ${(glb.byteLength / 1024).toFixed(0)} KB`);
}
