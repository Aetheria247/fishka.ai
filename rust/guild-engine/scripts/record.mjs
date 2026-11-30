import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const crateDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const wasmBytes = readFileSync(resolve(crateDir, 'guild_engine.wasm'));
const { instance } = await WebAssembly.instantiate(wasmBytes, {});
const ex = instance.exports;
const dec = new TextDecoder();

function readOut(len) {
  const ptr = ex.ge_out_ptr();
  if (len !== ex.ge_out_len()) throw new Error('ge_out_len mismatch');
  return dec.decode(new Uint8Array(ex.memory.buffer, ptr, len));
}

function runSeq(scenario, pairs) {
  const steps = [readOut(ex.ge_reset(scenario))];
  for (const [actor, action] of pairs) {
    steps.push(readOut(ex.ge_apply(actor, action)));
  }
  return `{"scenario_id":${scenario},"steps":[${steps.join(',')}]}`;
}

const catalog = readOut(ex.ge_catalog());
const solo = runSeq(0, [[0,0],[0,1],[0,4],[0,3],[0,5],[1,5],[4,7],[4,8],[0,9],[3,9],[3,9],[3,10],[0,12],[0,14],[0,15],[0,11]]);
const collab = runSeq(1, [[0,0],[2,2],[5,2],[0,1],[0,3],[1,6],[4,7],[0,1],[0,3],[1,5],[4,7],[4,8],[2,13],[3,9],[3,10],[0,11]]);
const folds = [0, 0b000011, 0b011111, 0b111111].map((m) => readOut(ex.ge_fold(m)));
const out = `{"catalog":${catalog},"runs":[${solo},${collab}],"folds":[${folds.join(',')}]}\n`;

JSON.parse(out);
const outPath = resolve(crateDir, 'recorded.json');
writeFileSync(outPath, out, 'utf8');
console.log(JSON.stringify({ wrote: 'rust/guild-engine/recorded.json', bytes: Buffer.byteLength(out, 'utf8') }));
