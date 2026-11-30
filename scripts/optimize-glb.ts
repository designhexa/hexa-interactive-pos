/**
 * Optimise a GLB for the web without touching the configurator contract.
 *
 *   npm run assets:optimize -- in.glb out.glb
 *
 * weld → dedup (never merges materials: names matter) → prune → meshopt.
 * For KTX2 textures (recommended for photoreal assets) run afterwards:
 *   npx @gltf-transform/cli ktx2 out.glb out.glb --slots "baseColorTexture" --mode etc1s
 *   npx @gltf-transform/cli ktx2 out.glb out.glb --slots "normalTexture,occlusionRoughnessMetalnessTexture" --mode uastc
 */
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: npm run assets:optimize -- in.glb out.glb');
  process.exit(1);
}
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
io.setLogger({ debug() {}, info() {}, warn() {}, error() {} } as never);

const doc = await io.readBinary(new Uint8Array(readFileSync(input)));
// NOTE: no flatten() — animated nodes (Liquid_Top, Ice_n) must stay as named parents.
void flatten;
await doc.transform(
  weld(),
  dedup({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH, PropertyType.TEXTURE] }),
  prune({ keepLeaves: true }), // keep empty named nodes the configurator looks up
  meshopt({ encoder: MeshoptEncoder, level: 'high' }),
);
writeFileSync(output, await io.writeBinary(doc));
console.log(`${(statSync(input).size / 1024).toFixed(0)} KB → ${(statSync(output).size / 1024).toFixed(0)} KB  (${output})`);
