/* flasher_core.js - what flash.html decides, with nothing to do with a page.
 *
 * flash.html writes Geedo's own firmware onto him over the USB cable
 * (Web Serial, through Espressif's esptool-js). This file is the part of it
 * that has to be right whatever the page looks like:
 *
 *   - which bytes may be written where. His flash is laid out once, for
 *     life (partitions.csv); his WiFi lives at 0x9000 and his animations,
 *     packs, name and settings at 0x350000. A manifest that would touch
 *     either is refused, so nothing published here can wipe what he knows.
 *   - that the files are the ones the manifest names (sha256), and that
 *     they look like what they claim to be: a bootloader, a partition table
 *     that is HIS (app0 at 0x10000, his storage at 0x350000), a blank
 *     otadata, an app image.
 *   - what he said he is (INFO), and what to tell his owner about it.
 *   - an MD5, which esptool-js asks for to check what was written.
 *
 * A module with no page in it, so tools in the private repo can test it.
 */

export const CHIP = 'ESP32-C3';
export const ESPRESSIF_VID = 0x303a;

// His flash map (firmware/sketch/partitions.csv) - permanent per robot.
export const MAP = {
  bootloader: 0x0,
  table: 0x8000,
  nvs: [0x9000, 0xe000],          // his WiFi: never written here
  otadata: [0xe000, 0x10000],
  app0: [0x10000, 0x1b0000],
  app1: [0x1b0000, 0x350000],
  storage: [0x350000, 0x400000],  // his animations, packs, name, settings: never written here
};

// The four things a Geedo's firmware is, where each goes, and the most it may be.
export const PARTS = [
  { role: 'bootloader', offset: MAP.bootloader, max: MAP.table - MAP.bootloader },
  { role: 'partitions', offset: MAP.table, max: MAP.nvs[0] - MAP.table },
  { role: 'otadata', offset: MAP.otadata[0], max: MAP.otadata[1] - MAP.otadata[0] },
  { role: 'app', offset: MAP.app0[0], max: MAP.app0[1] - MAP.app0[0] },
];

const hex64 = /^[0-9a-f]{64}$/;

/** Is this a manifest the page may act on? { ok, why, parts } (parts in PARTS' order). */
export function checkManifest(m) {
  const no = why => ({ ok: false, why });
  if (!m || typeof m !== 'object') return no('not a manifest');
  if (!Number.isInteger(m.version) || m.version < 1 || m.version > 9999) return no('no version');
  if (typeof m.name !== 'string' || !/^v\d{1,4}$/.test(m.name)) return no('no name');
  if (m.chip !== CHIP) return no('not for his chip');
  if (!Array.isArray(m.parts) || m.parts.length !== PARTS.length) return no('not his four parts');
  const parts = [];
  for (const want of PARTS) {
    const p = m.parts.find(x => x && x.role === want.role);
    if (!p) return no('no ' + want.role);
    if (p.offset !== want.offset) return no(want.role + ' in the wrong place');
    if (!Number.isInteger(p.size) || p.size < 1 || p.size > want.max) return no(want.role + ' the wrong size');
    if (typeof p.sha256 !== 'string' || !hex64.test(p.sha256)) return no(want.role + ' has no sha256');
    if (typeof p.file !== 'string' || !/^flash\/[A-Za-z0-9_.-]+\.bin$/.test(p.file)) return no(want.role + ' file not in flash/');
    parts.push({ ...p });
  }
  // and, belt and braces: nothing reaches his WiFi or his storage
  for (const p of parts) {
    const end = p.offset + p.size;
    for (const [a, b] of [MAP.nvs, MAP.app1, MAP.storage]) if (p.offset < b && end > a) return no(p.role + ' would reach where he keeps things');
  }
  if (parts.find(p => p.role === 'otadata').size !== MAP.otadata[1] - MAP.otadata[0]) return no('otadata the wrong size');
  return { ok: true, why: '', parts };
}

/** The partition table's entries: [{type, subtype, offset, size, label}], or null for no table. */
export function readTable(bytes) {
  const out = [];
  for (let at = 0; at + 32 <= bytes.length; at += 32) {
    if (bytes[at] === 0xeb && bytes[at + 1] === 0xeb) break;           // the table's MD5 line: the end
    if (bytes[at] === 0xff && bytes[at + 1] === 0xff) break;           // blank: the end
    if (bytes[at] !== 0xaa || bytes[at + 1] !== 0x50) return null;
    const u32 = i => (bytes[at + i] | bytes[at + i + 1] << 8 | bytes[at + i + 2] << 16 | bytes[at + i + 3] << 24) >>> 0;
    let label = '';
    for (let i = 12; i < 28 && bytes[at + i]; i++) label += String.fromCharCode(bytes[at + i]);
    out.push({ type: bytes[at + 2], subtype: bytes[at + 3], offset: u32(4), size: u32(8), label });
  }
  return out.length ? out : null;
}

/** Do the bytes look like what they are meant to be? '' when they do, else why not. */
export function checkBytes(role, bytes) {
  if (role === 'bootloader' || role === 'app') {
    if (bytes[0] !== 0xe9) return role + ' is not an ESP image';
    return '';
  }
  if (role === 'otadata') {
    for (const b of bytes) if (b !== 0xff) return 'otadata is not blank';
    return '';
  }
  if (role === 'partitions') {
    const t = readTable(bytes);
    if (!t) return 'not a partition table';
    const find = l => t.find(e => e.label === l) || {};
    const app0 = find('app0'), store = find('spiffs'), nvs = find('nvs');
    if (app0.offset !== MAP.app0[0] || app0.size !== MAP.app0[1] - MAP.app0[0]) return 'not his partition table (app0)';
    if (nvs.offset !== MAP.nvs[0] || nvs.size !== MAP.nvs[1] - MAP.nvs[0]) return 'not his partition table (nvs)';
    if (store.offset !== MAP.storage[0] || store.size !== MAP.storage[1] - MAP.storage[0]) return 'not his partition table (storage)';
    return '';
  }
  return 'no such part';
}

/** "GEEDO INFO id=X fw=85 ..." to {id: 'X', fw: '85', ...}; null if it is not that line. */
export function parseInfo(line) {
  if (typeof line !== 'string' || !line.startsWith('GEEDO INFO ')) return null;
  const kv = {};
  for (const w of line.slice(11).trim().split(/\s+/)) {
    const i = w.indexOf('=');
    if (i > 0) kv[w.slice(0, i)] = w.slice(i + 1);
  }
  return kv;
}

/** What he has, against what is here: { kind, say, ask } - ask: whether to make the owner confirm first. */
export function situation(info, m) {
  const fw = info && /^\d+$/.test(info.fw || '') ? +info.fw : null;
  if (fw === null) return {
    kind: 'stranger',
    say: "He did not answer as Geedo. Something else may be on him - a sketch of your own, say - and this puts Geedo's firmware back.",
    ask: false };
  if (fw < m.version) return { kind: 'older', say: `He has v${fw}. This puts ${m.name} on him.`, ask: false };
  if (fw === m.version) return { kind: 'same', say: `He already has ${m.name}. Putting it on again does no harm.`, ask: false };
  return { kind: 'newer', say: `He has v${fw}, newer than the ${m.name} here. This would put him back to ${m.name}.`, ask: true };
}

/** Progress over all the parts, 0..1, from esptool-js's (fileIndex, written, total). */
export function overall(sizes, fileIndex, written) {
  const all = sizes.reduce((a, b) => a + b, 0) || 1;
  let done = 0;
  for (let i = 0; i < fileIndex && i < sizes.length; i++) done += sizes[i];
  return Math.min(1, (done + Math.min(written, sizes[fileIndex] || 0)) / all);
}

/** MD5 of bytes, as hex (RFC 1321) - esptool-js checks what it wrote against it. */
export function md5(bytes) {
  const K = new Uint32Array(64), S = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
  const n = bytes.length, words = ((n + 8) >>> 6) + 1 << 4, w = new Uint32Array(words);
  for (let i = 0; i < n; i++) w[i >> 2] |= bytes[i] << (i % 4 * 8);
  w[n >> 2] |= 0x80 << (n % 4 * 8);
  w[words - 2] = (n * 8) >>> 0;
  w[words - 1] = Math.floor(n / 0x20000000);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let o = 0; o < words; o += 16) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const s = S[(i >> 4) * 4 + (i % 4)];
      const t = (a + f + K[i] + w[o + g]) >>> 0;
      a = d; d = c; c = b;
      b = (b + ((t << s) | (t >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  let out = '';
  for (const v of [a0, b0, c0, d0]) for (let i = 0; i < 4; i++) out += ((v >>> (i * 8)) & 0xff).toString(16).padStart(2, '0');
  return out;
}

/** sha256 of bytes, as hex (the browser's own). */
export async function sha256(bytes) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(d, b => b.toString(16).padStart(2, '0')).join('');
}
