import { copyFileSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const crateDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(crateDir, 'target/wasm32-unknown-unknown/release/guild_engine.wasm');
const dst = resolve(crateDir, 'guild_engine.wasm');

copyFileSync(src, dst);
const raw = readFileSync(dst);
const gz = gzipSync(raw, { level: 9 });
console.log(JSON.stringify({ synced: 'rust/guild-engine/guild_engine.wasm', raw_bytes: raw.length, gzip_bytes: gz.length }));
if (raw.length > 100 * 1024) throw new Error(`raw wasm too large: ${raw.length}`);
if (gz.length > 40 * 1024) throw new Error(`gzip wasm too large: ${gz.length}`);
