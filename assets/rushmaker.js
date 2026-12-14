/* The Desk Rush level maker (rush.html).

   A level is drawn on a grid of six rows - the shelf above, the desk below -
   and is played here with the robot's own engine: assets/rush.wasm is
   firmware/sketch/rush.h built to WebAssembly, and its judge
   (rush_level_why) is the one that decides whether he will take a level.
   So what plays here is what plays on him, frame for frame.

   The text a level is saved as is the one tools/rush_level.py reads: name,
   speed, step, tune, and the course drawn in pictures six rows tall.     */
(() => {
'use strict';
const $ = id => document.getElementById(id);

// ---- what rush.h says (the same numbers as tools/rush_level.py) -----------------------
const ROWS = 6, WIN = 17, CLEAR = 12, COLS_MIN = 40, COLS_MAX = 1500, BUDGET = 350, LIT_FINISH = 36;
const SPEED_MIN = 24, SPEED_MAX = 48, PITCHES = 17, GATE = 6, LEVEL_MAX = 2048;
const LIT = [0, 24, 14, 16, 16, 16, 38, 38, 36, 34];
const CHAR = '.#=^voHFGZ';
const TILE = { '.': 0, ' ': 0, '#': 1, '=': 2, '^': 3, 'v': 4, 'o': 5, 'H': 6, 'F': 7, 'G': 8, 'Z': 9 };
const NOTE = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const WORDS = {
  'truncated': 'it stops before it has said what it is', 'too-long': `it is too long: at most ${LEVEL_MAX} bytes and ${COLS_MAX} columns`,
  'bad-magic': 'this is not a Desk Rush level', 'bad-name': 'its name must be 1 to 20 plain letters, figures or signs',
  'bad-speed': `its speed must be between ${SPEED_MIN} and ${SPEED_MAX}`, 'bad-tune': 'its tune is wrong: 1 to 64 notes, from c6 up to e7',
  'no-end': 'the course never comes to its finish', 'bad-tile': 'something in it is not a thing on his desk',
  'bad-gate': 'a gate must have its column to itself', 'no-run-up': `the first ${CLEAR} columns must be empty: he needs a run-up`,
  'too-busy': `too much at once: at most ${BUDGET} lit pixels in any ${WIN} columns - the rule that keeps his screen from flashing`,
  'extra-bytes': 'there is something after the finish', 'too-short': `it is too short: a course is at least ${COLS_MIN} columns`,
};
const TOOLS = [
  ['.', 'Nothing', 'rubber'], ['#', 'Eraser', 'solid: he runs on it'], ['=', 'Ruler', 'solid, half as thick'],
  ['^', 'Pencil point', 'ouch'], ['v', 'Hanging point', 'ouch, from above'], ['o', 'Spring', 'throws him up'],
  ['H', 'HOP gate', 'from here he hops'], ['F', 'FLY gate', 'held he rises, let go he sinks'],
  ['G', 'FLIP gate', 'a press turns his gravity over'], ['Z', 'ZIP gate', 'held he climbs, let go he dives'],
];

// ---- the level being made ------------------------------------------------------------
const lv = { name: 'MY LEVEL', speed: 32, step: 4, tune: 'e6 - g6 - a6:2 g6 - | c7:4 - - - -', cols: [] };
const empty = () => [0, 0, 0, 0, 0, 0];
const blank = n => { lv.cols = Array.from({ length: n }, empty); };

function parseNote(tok) {
  const m = /^(-|[a-g]#?[67])(?::([1-8]))?$/.exec(tok.toLowerCase());
  if (!m) throw new Error(`'${tok}' is not a note: write c6 to e7 (c#6 is a sharp), - for a rest, :2 to :8 to make it longer`);
  const steps = +(m[2] || 1);
  if (m[1] === '-') return (steps - 1) << 5;
  const p = NOTE.indexOf(m[1].slice(0, -1)) + 12 * (+m[1].slice(-1) - 6) + 1;
  if (p > PITCHES) throw new Error(`'${tok}' is too high for his voice: e7 is the top`);
  return p | (steps - 1) << 5;
}
const notesOf = tune => tune.split(/\s+/).filter(t => t && t !== '|').map(parseNote);

// tools/rush_level.py's encode(): the bytes he keeps.
function encode() {
  const name = [...lv.name].map(c => c.charCodeAt(0) & 127);
  const notes = notesOf(lv.tune);
  const out = [71, 82, 76, 49, name.length & 255, ...name, lv.speed & 255, lv.step & 255, notes.length & 255, ...notes];
  const same = (a, b) => a.every((v, i) => v === b[i]);
  const isEmpty = c => c.every(v => !v);
  let i = 0;
  const cols = lv.cols;
  while (i < cols.length) {
    const col = cols[i];
    for (let r = 0; r < ROWS; r++) if (col[r]) out.push(col[r] << 3 | r);
    i++;
    let s = 0;
    while (!isEmpty(col) && i + s < cols.length && same(cols[i + s], col) && s < 64) s++;
    if (s) { out.push(0xC0 | (s - 1)); i += s; continue; }
    let g = 0;
    while (i + g < cols.length && isEmpty(cols[i + g]) && g < 63) g++;
    out.push(0x80 | g); i += g;
  }
  out.push(0);
  return new Uint8Array(out);
}

// Where the flash rule bites: the lit pixels in each window of 17 columns.
function busy() {
  const ring = new Array(WIN).fill(0), over = [];
  let total = 0;
  for (let c = 0; c <= lv.cols.length; c++) {
    const lit = c === lv.cols.length ? LIT_FINISH : lv.cols[c].reduce((a, k) => a + LIT[k], 0);
    total += lit - ring[c % WIN]; ring[c % WIN] = lit;
    if (total > BUDGET) over.push(c);
  }
  return over;
}

// ---- text, as tools/rush_level.py reads and writes it ---------------------------------
function toText() {
  const out = ['; Desk Rush level, made on the Geedo Hub (rush.html)', 'name:  ' + lv.name, 'speed: ' + lv.speed, 'step:  ' + lv.step, 'tune:  ' + lv.tune.trim()];
  const wide = lv.speed % 8 === 0 ? lv.speed / 2 : 32;
  for (let i = 0; i < lv.cols.length; i += wide) {
    out.push('');
    const chunk = lv.cols.slice(i, i + wide);
    for (let r = 0; r < ROWS; r++) out.push(chunk.map(c => c[0] >= GATE ? (r === 2 ? CHAR[c[0]] : '.') : CHAR[c[r]]).join(''));
  }
  return out.join('\n') + '\n';
}
function fromText(text) {
  let name = null, speed = 32, step = 4; const tune = [], cols = []; let pic = [];
  const flush = () => {
    if (!pic.length) return;
    if (pic.length !== ROWS) throw new Error(`a picture of the course is ${ROWS} rows tall, and one has ${pic.length}`);
    const w = Math.max(...pic.map(r => r.length)), rows = pic.map(r => r.padEnd(w, '.'));
    for (let x = 0; x < w; x++) {
      let col = rows.map(r => TILE[r[x]]);
      const gates = col.filter(k => k >= GATE);
      if (gates.length) {
        if (gates.length > 1 || col.filter(k => k).length > 1) throw new Error('a gate must have its column to itself');
        col = [gates[0], 0, 0, 0, 0, 0];
      }
      cols.push(col);
    }
    pic = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split(';')[0].replace(/\s+$/, '');
    const m = /^\s*(name|speed|step|tune)\s*:\s*(.*)$/i.exec(line);
    if (m) {
      flush();
      const k = m[1].toLowerCase(), v = m[2].trim();
      if (k === 'name') name = v; else if (k === 'speed') speed = +v; else if (k === 'step') step = +v; else tune.push(v);
      continue;
    }
    if (!line.trim()) { flush(); continue; }
    const bad = [...line].find(c => !(c in TILE));
    if (bad) throw new Error(`'${bad}' is not something on his desk`);
    pic.push(line);
  }
  flush();
  if (name === null) throw new Error('it has no name: a line like   name: MY LEVEL');
  if (!tune.length) throw new Error('it has no tune: a line like   tune: e6 - g6 - a6:2 g6 -');
  notesOf(tune.join(' '));
  Object.assign(lv, { name, speed, step, tune: tune.join(' | '), cols });
}

// ---- the grid ----------------------------------------------------------------------------
const CELL = 16;
const grid = $('grid'), gctx = grid.getContext('2d');
let tool = '#', painting = false;

function drawTile(g, k, x, y, s) {
  g.save();
  g.fillStyle = g.strokeStyle = getComputedStyle(document.body).getPropertyValue('--text') || '#111';
  g.lineWidth = 2;
  const m = s / 8;
  switch (k) {
    case 1: g.beginPath(); g.roundRect(x + m, y + m, s - 2 * m, s - 2 * m, 3); g.fill(); break;                 // eraser
    case 2: g.fillRect(x, y + s * .3, s, s * .4); g.clearRect(x + s * .25, y + s * .38, 1, s * .1); break;       // ruler
    case 3: g.beginPath(); g.moveTo(x + m, y + s - m); g.lineTo(x + s / 2, y + m); g.lineTo(x + s - m, y + s - m); g.closePath(); g.fill(); break;
    case 4: g.beginPath(); g.moveTo(x + m, y + m); g.lineTo(x + s / 2, y + s - m); g.lineTo(x + s - m, y + m); g.closePath(); g.fill(); break;
    case 5: g.beginPath(); for (let i = 0; i < 3; i++) g.ellipse(x + s / 2, y + s * (.3 + i * .22), s * .32, s * .1, 0, 0, 7); g.stroke(); break;
    default: break;
  }
  g.restore();
}

function drawGrid() {
  const n = lv.cols.length, over = new Set(busy());
  grid.width = n * CELL + CELL; grid.height = ROWS * CELL + 10;
  const g = gctx, css = getComputedStyle(document.body);
  const ink = css.getPropertyValue('--text') || '#111', line = css.getPropertyValue('--line') || '#ddd', soft = css.getPropertyValue('--bg-soft') || '#f3f3f3';
  g.clearRect(0, 0, grid.width, grid.height);
  g.fillStyle = soft; g.fillRect(0, 0, CLEAR * CELL, ROWS * CELL);                                             // the run-up
  g.strokeStyle = line; g.lineWidth = 1;
  for (let x = 0; x <= n; x++) { g.beginPath(); g.moveTo(x * CELL + .5, 0); g.lineTo(x * CELL + .5, ROWS * CELL); g.stroke(); }
  for (let y = 0; y <= ROWS; y++) { g.beginPath(); g.moveTo(0, y * CELL + .5); g.lineTo(n * CELL, y * CELL + .5); g.stroke(); }
  g.fillStyle = ink; g.fillRect(0, 0, n * CELL, 2); g.fillRect(0, ROWS * CELL - 1, n * CELL, 2);                 // the shelf, the desk
  for (let c = 0; c < n; c++) {
    const col = lv.cols[c];
    if (col[0] >= GATE) {
      g.save(); g.strokeStyle = ink; g.setLineDash([3, 3]); g.lineWidth = 2;
      g.beginPath(); g.moveTo(c * CELL + CELL / 2, 2); g.lineTo(c * CELL + CELL / 2, ROWS * CELL - 2); g.stroke(); g.restore();
      g.fillStyle = ink; g.font = 'bold 11px ' + (css.getPropertyValue('--mono') || 'monospace');
      g.fillText(CHAR[col[0]], c * CELL + 4, ROWS * CELL / 2 + 4);
    } else for (let r = 0; r < ROWS; r++) if (col[r]) drawTile(g, col[r], c * CELL, r * CELL, CELL);
    if (over.has(c)) { g.fillStyle = '#d33'; g.fillRect(c * CELL, ROWS * CELL + 4, CELL, 5); }
  }
  g.fillStyle = ink; g.fillRect(n * CELL + 4, 0, 3, ROWS * CELL);                                               // the finish
  $('cols-n').textContent = n;
  check();
}

function paintAt(e) {
  const r = grid.getBoundingClientRect();
  const c = Math.floor((e.clientX - r.left) * grid.width / r.width / CELL), row = Math.floor((e.clientY - r.top) * grid.height / r.height / CELL);
  if (c < 0 || c >= lv.cols.length || row < 0 || row >= ROWS) return;
  if (c < CLEAR && tool !== '.') { say(`The first ${CLEAR} columns are his run-up: they stay empty.`); return; }
  const k = TILE[tool], col = lv.cols[c];
  if (k >= GATE) lv.cols[c] = [k, 0, 0, 0, 0, 0];
  else { if (col[0] >= GATE) lv.cols[c] = empty(); lv.cols[c][row] = k; }
  drawGrid();
}
grid.addEventListener('pointerdown', e => { painting = e.pointerType === 'mouse'; paintAt(e); });
grid.addEventListener('pointermove', e => { if (painting) paintAt(e); });
addEventListener('pointerup', () => { painting = false; });

// ---- the palette, the settings -----------------------------------------------------------
const pal = $('palette');
for (const [c, name, hint] of TOOLS) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tool' + (c === tool ? ' on' : ''); b.title = `${name}: ${hint} (key ${c})`; b.dataset.t = c;
  const cv = document.createElement('canvas'); cv.width = cv.height = 22;
  if (TILE[c] >= GATE) { const g = cv.getContext('2d'); g.font = 'bold 14px monospace'; g.fillStyle = getComputedStyle(document.body).getPropertyValue('--text') || '#111'; g.fillText(c, 6, 16); }
  else drawTile(cv.getContext('2d'), TILE[c], 3, 3, 16);
  b.append(cv, Object.assign(document.createElement('span'), { textContent: name }));
  b.onclick = () => pick(c);
  pal.appendChild(b);
}
function pick(c) { tool = c; for (const b of pal.children) b.classList.toggle('on', b.dataset.t === c); }
addEventListener('keydown', e => { if (e.target.closest('input,textarea') || playing) return; if (e.key in TILE && e.key !== ' ') pick(e.key); });

const nameIn = $('name'), speedIn = $('speed'), stepIn = $('step'), tuneIn = $('tune');
function fromForm() {
  lv.name = nameIn.value.replace(/[^\x20-\x7e]/g, '').slice(0, 20);
  lv.speed = +speedIn.value; lv.step = +stepIn.value; lv.tune = tuneIn.value;
  $('speed-n').textContent = lv.speed;
  check();
}
function toForm() { nameIn.value = lv.name; speedIn.value = lv.speed; stepIn.value = lv.step; tuneIn.value = lv.tune; $('speed-n').textContent = lv.speed; }
for (const el of [nameIn, speedIn, stepIn, tuneIn]) el.addEventListener('input', fromForm);
$('longer').onclick = () => { if (lv.cols.length + 20 <= COLS_MAX) { for (let i = 0; i < 20; i++) lv.cols.push(empty()); drawGrid(); } };
$('shorter').onclick = () => { if (lv.cols.length - 20 >= COLS_MIN) { lv.cols.length -= 20; drawGrid(); } };
$('clear').onclick = () => { if (confirm('Clear the whole course?')) { blank(lv.cols.length); drawGrid(); } };

// ---- the judge: the robot's own ----------------------------------------------------------
let rush = null;
const ready = (async () => {
  const r = await fetch('assets/rush.wasm');
  const { instance } = await WebAssembly.instantiate(await r.arrayBuffer(), {});
  rush = instance.exports;
})().catch(() => say('This browser could not load Desk Rush. Try a newer one.'));
const mem = () => new Uint8Array(rush.memory.buffer);
function say(t, ok) { const s = $('verdict'); s.textContent = t; s.className = 'small verdict' + (ok ? ' good' : ''); }
let bytes = null;
function check() {
  bytes = null;
  let b;
  try { b = encode(); } catch (e) { say(e.message); return false; }
  if (!rush) return false;
  if (b.length > LEVEL_MAX) { say(WORDS['too-long']); return false; }
  mem().set(b, rush.level());
  const k = rush.why(b.length);
  if (k) {
    const w = new TextDecoder().decode(mem().subarray(rush.why_word(), rush.why_word() + k));
    const over = busy();
    say('Not yet: ' + (WORDS[w] || w) + (w === 'too-busy' && over.length ? ` (the red under column ${over[0] + 1})` : ''));
    return false;
  }
  bytes = b;
  const secs = Math.round((lv.cols.length * 8 - 23) * 16 / lv.speed / 30);
  say(`He would play this: ${lv.cols.length} columns, about ${secs} seconds, ${b.length} bytes.`, true);
  return true;
}

// ---- playing it here -----------------------------------------------------------------------
const screen = $('screen'), sctx = screen.getContext('2d');
let playing = false, held = false, timer = 0, audio = null, muted = false;
const img = sctx.createImageData(128, 64);
function frame() {
  rush.draw();
  const fb = mem().subarray(rush.fb(), rush.fb() + 1024), d = img.data;
  for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) {
    const on = (fb[(y >> 3) * 128 + x] >> (y & 7)) & 1, i = (y * 128 + x) * 4;
    d[i] = on ? 132 : 6; d[i + 1] = on ? 220 : 10; d[i + 2] = on ? 255 : 16; d[i + 3] = 255;
  }
  sctx.putImageData(img, 0, 0);
}
function beep(hz, ms) {
  if (muted || !hz) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = hz; g.gain.value = 0.035;
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + Math.min(ms, 400) / 1000);
  } catch (e) {}
}
function play() {
  if (!check()) return;
  rush.start(bytes.length);
  playing = true; held = false;
  $('player').hidden = false; $('player').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  $('pstat').textContent = 'Press (space, a click, or a tap) to start.';
  clearInterval(timer);
  timer = setInterval(() => {
    const ev = rush.tick(held ? 1 : 0);
    const n = rush.note() >>> 0;
    if (n) beep(n >>> 16, n & 0xffff);
    frame();
    const st = rush.state();
    if (st === 3) $('pstat').textContent = `He made it! ${rush.attempts()} ${rush.attempts() === 1 ? 'go' : 'goes'}. It is ready for your Geedo.`;
    else if (st !== 0) $('pstat').textContent = `Go ${rush.attempts()} · ${rush.percent()}%`;
    if (ev & 16) $('send').focus({ preventScroll: true });
  }, 33);
}
function stop() { playing = false; clearInterval(timer); $('player').hidden = true; }
const down = e => { if (!playing) return; if (e.type === 'keydown' && e.code !== 'Space') return; held = true; e.preventDefault(); };
const up = e => { if (!playing) return; if (e.type === 'keyup' && e.code !== 'Space') return; held = false; };
addEventListener('keydown', down); addEventListener('keyup', up);
screen.addEventListener('pointerdown', down); addEventListener('pointerup', up);
$('play').onclick = play;
$('stop').onclick = stop;
$('mute').onclick = e => { muted = !muted; e.target.textContent = muted ? 'Sound on' : 'Sound off'; };

// ---- saving, opening -----------------------------------------------------------------------
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([toText()], { type: 'text/plain' }));
  a.download = (lv.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'level') + '.txt';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('open').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { fromText(await f.text()); toForm(); drawGrid(); } catch (x) { say('That file: ' + x.message); }
  e.target.value = '';
};
$('example').onclick = () => {
  if (!confirm('Put the example in place of this level?')) return;
  try { fromText(EXAMPLE); toForm(); drawGrid(); } catch (x) { say(x.message); }
};
try { localStorage.getItem('geedoRushDraft') && fromText(localStorage.getItem('geedoRushDraft')); } catch (e) {}
setInterval(() => { try { localStorage.setItem('geedoRushDraft', toText()); } catch (e) {} }, 3000);

// ---- to his own Geedo, down the cable ------------------------------------------------------
let robot = null;
$('send').onclick = async () => {
  const out = $('send-say');
  if (!check()) { out.textContent = 'Fix what it says above first.'; return; }
  if (!window.GeedoLink || !GeedoLink.supported) { out.textContent = 'Sending to Geedo needs Chrome or Edge on a computer, and his USB cable.'; return; }
  try {
    if (!robot || !robot.ready) {
      out.textContent = 'Pick your Geedo in the list…';
      robot = (await GeedoLink.known())[0] || await GeedoLink.pick();
      await robot.open();
      await robot.hello();
    }
    out.textContent = 'Sending…';
    const start = await robot.ask(`RUSHNEW ${bytes.length}`, /^GEEDO (OK|ERR) RUSHNEW/, 15000);
    if (start[start.length - 1].startsWith('GEEDO ERR')) throw new Error(GeedoLink.why(start[start.length - 1]));
    await robot._chunks(GeedoLink.b64(bytes));
    const end = await robot.ask('RUSHEND', /^GEEDO (OK|ERR) RUSHEND/, 30000);
    const line = end[end.length - 1];
    if (line.startsWith('GEEDO ERR')) throw new Error(GeedoLink.why(line));
    const n = line.split(/\s+/)[3];
    out.innerHTML = `On your Geedo, as level ${n} of Desk Rush. <button class="btn plain" type="button" id="play-on">Play it on him now</button>`;
    $('play-on').onclick = async () => { const r = await robot.ask(`PLAY rush ${n}`, /^GEEDO (OK|ERR) PLAY/, 15000); out.textContent = r[r.length - 1].startsWith('GEEDO OK') ? 'Over to him: press his button to start.' : GeedoLink.why(r[r.length - 1]); };
  } catch (e) {
    out.textContent = /No port selected|cancel/i.test(e.message) ? 'No Geedo picked.' : 'That did not work: ' + e.message + '. Is he plugged in, with firmware v85 or newer?';
  }
};

// ---- the example: an original level, made for this page ----------------------------------
const EXAMPLE = `name:  FIRST STEPS
speed: 32
step:  4
tune:  e6 - g6 - a6:2 g6 - | c7:4 - - - -
tune:  a6 - g6 - e6:2 d6 - | e6:4 - - - -

................
................
................
................
................
................

................
................
................
................
................
..^.......^.....

................
................
................
.....####.......
................
...........^^...

................
................
................
................
................
o.....^^......^.

................
................
................
....=====.......
................
..........^.....
`;

if (!lv.cols.length) blank(80);
toForm();
ready.then(drawGrid);
drawGrid();
})();
