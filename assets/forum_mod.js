/* The forum's moderation: what gets blurred in a post before anyone else sees it.

   Three kinds of thing are hidden, each behind dots, so the words themselves never reach the
   page (a screen reader, a copy and paste, the page's source: nothing gives them back):
     swear      swearing, slurs and sexual words
     mean       insults and threats ("idiot", "shut up", "kill yourself")
     personal   personal details: an email, a phone number, a street address, a handle, a link,
                a school by name, "my name is ...", "I live in ...", "I'm 9 years old"
   Words are recognised by fingerprint (assets of tools/forum_words.py in the private repo), so
   this file does not spell them out. Tricks are undone first: capitals, sh1t and $h!t, stretched
   letters (fuuuuck), letters with gaps (f u c k, f.u.c.k), and self-starred words (f*ck) are
   hidden as they are. The real server runs this same file over every post before it stores
   it (tools/hub-server/forum_mod.js is this file, copied by tools/forum_words.py --write), so a
   page that skips it changes nothing; the page runs it too, to say what will be blurred.

   GeedoMod.scan(text)  -> [{start, end, kind}]     what to hide, in order, never overlapping
   GeedoMod.parts(text) -> [{text} | {kind, len}]    the text cut up for showing
   GeedoMod.count(text) -> {swear, mean, personal}   for "2 words will be blurred"
   GeedoMod.nameOk(name) -> '' or why not           a forum name: 3 to 20 letters, digits, _ - and spaces */
(function (root) {
  'use strict';
  const FP = {
// ---- FINGERPRINTS (tools/forum_words.py in the private repo writes this block) ----
  p_swear: '37806886fc21a0f9 7c9ae63fb23949cc 802bffde057a56c9 91b887d39c3c605a 92a4ff90597da6c5 955b3ec5f0ea2c5a a47055595d5736ea a49a9c692b3742a6 a856eb334fa3f610 addb803d1abd482c adfe127f32904e56 b99bf9866c7eeee7 d8a26d3666f881dd d95c3b1f9532bb7e d9eb56dd92fc6190 e6774d4a5f0c4f7d e8e7a15a0ad5cb41 fc88da5de0352db8',
  w_mean: '0962708117099424 2186755d0dc2b70a 36093e78ab7d0dc5 3b955f7e32406eb7 49c125be8807b4e3 4e5229ea653f63b1 5f6697bee06506c7 6a1ec5eeb2c9329b 6c4ffcd0371aeb21 75aa0138742fb667 7d67d9b2f1534849 8f0df6dbbb466eba a7599f688a1aec7d b246f13db5d28ace cc54e07d397dc24a cf3de19d486732f6 d73274946db3e24f e19f571fa9b12934 e5819366a6330411 f46d1b3c5f5516c1',
  w_swear: '01aec58069cff429 021aeb2012dcff8f 06ca5a98433b01d1 121e4e5718575d24 1414e96a8d59e01d 177c848974d851c4 1b0917e1e6aebba2 1c7177e6bdf6a65d 2c1ef36192acd3b0 3272efda150209c3 36c9c3b087c2db11 50d874f66e47ec61 54882378395378c1 635b1b38edc481b3 6537d09496532803 6cd5e87b9b3899b0 718d53ba9e6c2051 7326f837f8241358 7df6521e63e7d3f5 7e8dde33b457d3d0 8160217022f755ad 82405e59f7d15c16 8519f92b88b1efbe 853febaec659c94d 880216d5fc3087d0 883eef417ba8c182 8b8aca443679ab7b 91e435480104f883 948002a13bdad862 972fc3878cb41fa4 98bd23857a351d86 99231a9cc37762cd 9ad9074a44d129b5 9e9fd1fc4b64b475 a01b13e7963456a4 ab4207bbcc03f326 ac03ec984a283397 b1f8089d2e8bcadc b312c8d372216534 b3dc78ff30699cb2 b70ae53ed49b163b d13fac6586d3db84 d22719e71a691572 d23d6f9bd2a71730 d733760536cc6fe6 da873962d867950f dbafbd1d3222f242 dc08ae090e4c01b2 df3ae4ea92b1a561 e00925c80b965e23 ed561f985799e3a9 f23e2de23bea8cd9 f6a4b84e9b260a3f f7c451c07a9e0a89 f9603045f680873e fd442f209fe45599',
  allow: '002e492f1ecabe60 1095f546e63f5f4b 2a9aa309bde60ce4 493ea232ff14b1ff 50ccd9de09045ec9 5dcc0ece0f4efa95 7756c961ff0d0ab2 85ac4d06a3ff51c7 8b79a18d8f51764c 9e08f5ca329d8005 afb06d878160d392 b4f812a391301988 bb1acb0661d2c453 bb22c863f6e85eec e8514dd74ce114d4 eedcaa243673deed ef9e87564287edd3',
// ---- END FINGERPRINTS ----
  };
  const set = s => new Set((s || '').split(' ').filter(Boolean));
  const P = { swear: set(FP.p_swear) }, Wd = { swear: set(FP.w_swear), mean: set(FP.w_mean) }, ALLOW = set(FP.allow);

  function fp(word) {                                  // two FNV-1a hashes, as tools/forum_words.py makes them
    let out = '';
    for (const basis of [0x811C9DC5, (0x01000193 ^ 0x5BD1E995) >>> 0]) {
      let h = basis;
      for (let i = 0; i < word.length; i++) { h ^= word.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      out += h.toString(16).padStart(8, '0');
    }
    return out;
  }

  // ---- words
  const LEET_I = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', 9: 'g', '@': 'a', '$': 's', '!': 'i', '|': 'i', '+': 't', '€': 'e' };
  const LEET_L = Object.assign({}, LEET_I, { 1: 'l', '|': 'l' });
  function core(raw, map) {                            // letters only, tricks undone
    let s = '';
    for (const ch of raw.toLowerCase()) {
      if (ch >= 'a' && ch <= 'z') s += ch;
      else if (map[ch]) s += map[ch];
      else if (/\p{L}/u.test(ch)) s += ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
    }
    return s;
  }
  const squeeze = (s, keep) => s.replace(/(.)\1+/g, m => m[0].repeat(Math.min(keep, m.length)));
  const ENDS = ['ing', 'in', 'ed', 'er', 'ers', 'es', 's', 'y', 'ies', 'z', 'ez'];
  function forms(c) {                                  // the word, its stretched letters undone, and without its ending
    const out = new Set();
    for (const v of [c, squeeze(c, 1), squeeze(c, 2)]) {
      out.add(v);
      for (const e of ENDS) if (v.length > e.length + 2 && v.endsWith(e)) out.add(v.slice(0, -e.length));
    }
    return out;
  }
  function wordKind(raw) {                             // 'swear', 'mean' or ''
    for (const map of [LEET_I, LEET_L]) {
      const c = core(raw, map);
      if (c.length < 2 || ALLOW.has(fp(c))) continue;
      for (const f of forms(c)) {
        const h = fp(f);
        if (P.swear.has(h) || Wd.swear.has(h)) return 'swear';
        if (Wd.mean.has(h)) return 'mean';
      }
      for (const v of [c, squeeze(c, 1)]) {            // inside a longer word: only the 'p' ones
        for (let n = 3; n <= Math.min(13, v.length); n++)
          for (let i = 0; i + n <= v.length; i++) if (P.swear.has(fp(v.slice(i, i + n)))) return 'swear';
      }
    }
    return '';
  }

  // ---- personal details, by pattern
  const HUB = /(^|\.)breadboardy\.github\.io$/i;
  const PATTERNS = [
    ['personal', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi],
    ['personal', /(?<![\w@])@[A-Za-z0-9_.]{2,}/g],                                          // a handle
    ['personal', /(?<![\w.])\+?\d[\d\s().-]{5,16}\d(?![\w.])/g, m => (m.match(/\d/g) || []).length >= 7],   // a phone number
    ['personal', /\b\d{1,5}\s+(?:[A-Za-z]+\s+){0,3}(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|close|way|place|pl|boulevard|blvd|crescent|terrace|grove)\b\.?/gi],
    ['personal', /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/g],                                  // a UK postcode
    ['personal', /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi, m => !HUB.test(m.replace(/^https?:\/\//i, '').split(/[\/?#]/)[0])],
    ['personal', /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|io|gg|tv|me|co|uk|us|ca|au|app|dev|xyz|info|biz|ly|link|site|online|store|shop)\b(?:\/[^\s<>"]*)?/gi,
     m => !HUB.test(m.split(/[\/?#]/)[0])],
  ];
  // "my name is Sam Jones" hides what follows, not the words that lead up to it
  // (at most three words of it: what someone says next is theirs to say)
  const SAID = /\b(?:my (?:real |full |last |first )?name(?:'s| is)|i live (?:in|on|at|near)|my address is|my school(?:'s| is)|my house is (?:in|on|at))\s+([^\s.,!?]+(?:[ \t]+[^\s.,!?]+){0,2})/gi;
  // ...and after "my number is", "call me on", only the number
  const SAID_NUM = /\b(?:my (?:phone )?number(?:'s| is)|call me (?:on|at)|text me (?:on|at)|ring me on)\s+(\+?\d[\d \t().-]{1,18}\d)/gi;
  // a school by name: "Hill Park Primary", "Oakwood High School"
  const SCHOOL = /\b(?:[A-Z][\w'-]+\s+){1,3}(?:School|Primary|Elementary|Academy|High|Middle|College)\b/g;
  const AGE = /\b(?:i'?m|i am|im)\s+(\d{1,2})\s*(?:years? old|yrs? old|yo)\b/gi;

  function scan(text) {
    text = String(text || '');
    const hits = [];
    for (const [kind, re, ok] of PATTERNS) {
      re.lastIndex = 0; let m;
      while ((m = re.exec(text))) if (!ok || ok(m[0])) hits.push({ start: m.index, end: m.index + m[0].length, kind });
    }
    SCHOOL.lastIndex = 0;
    for (let m; (m = SCHOOL.exec(text));) hits.push({ start: m.index, end: m.index + m[0].length, kind: 'personal' });
    for (const re of [SAID, SAID_NUM, AGE]) {
      re.lastIndex = 0; let m;
      while ((m = re.exec(text))) { const at = m.index + m[0].lastIndexOf(m[1]); hits.push({ start: at, end: at + m[1].length, kind: 'personal' }); }
    }
    // words: each run of non-space, trimmed of plain punctuation at its ends
    const toks = []; const re = /\S+/g; let m;
    while ((m = re.exec(text))) {
      let s = m.index, e = s + m[0].length;
      while (s < e && /["'(\[{<,.;:?]/.test(text[s])) s++;
      while (e > s && /["')\]}>,.;:?]/.test(text[e - 1])) e--;
      while (e - s > 3 && text[e - 1] === '!' && /[a-z]/i.test(text[e - 2])) e--;   // "shit!" is shit, "sh!t" stays
      if (e > s) toks.push({ s, e, raw: text.slice(s, e) });
    }
    for (const t of toks) {
      if (/^[A-Za-z][A-Za-z]*[*#]+[A-Za-z*#]*$/.test(t.raw) && t.raw.length >= 3 && t.raw.length <= 10) { hits.push({ start: t.s, end: t.e, kind: 'swear' }); continue; }
      const k = wordKind(t.raw);
      if (k) hits.push({ start: t.s, end: t.e, kind: k });
    }
    // words spread out: "f u c k", and phrases said in two or three words: "shut up", "kill yourself"
    for (let i = 0; i < toks.length; i++) {
      let j = i; while (j < toks.length && core(toks[j].raw, LEET_I).length === 1) j++;
      if (j - i >= 3) {
        const k = wordKind(toks.slice(i, j).map(t => t.raw).join(''));
        if (k) hits.push({ start: toks[i].s, end: toks[j - 1].e, kind: k });
      }
      for (const n of [2, 3]) {
        if (i + n > toks.length) break;
        const k = wordKind(toks.slice(i, i + n).map(t => t.raw).join(''));
        if (k && !toks.slice(i, i + n).some(t => wordKind(t.raw))) hits.push({ start: toks[i].s, end: toks[i + n - 1].e, kind: k });
      }
    }
    // in order, overlaps joined (the more serious kind wins)
    const rank = { personal: 1, mean: 2, swear: 3 };
    hits.sort((a, b) => a.start - b.start || b.end - a.end);
    const out = [];
    for (const h of hits) {
      const last = out[out.length - 1];
      if (last && h.start < last.end) { last.end = Math.max(last.end, h.end); if (rank[h.kind] > rank[last.kind]) last.kind = h.kind; }
      else out.push(Object.assign({}, h));
    }
    return out;
  }

  function parts(text) {
    text = String(text || ''); const out = []; let at = 0;
    for (const h of scan(text)) {
      if (h.start > at) out.push({ text: text.slice(at, h.start) });
      out.push({ kind: h.kind, len: Math.max(3, Math.min(10, h.end - h.start)) });
      at = h.end;
    }
    if (at < text.length) out.push({ text: text.slice(at) });
    return out;
  }

  function count(text) {
    const c = { swear: 0, mean: 0, personal: 0 };
    for (const h of scan(text)) c[h.kind]++;
    return c;
  }

  const RESERVED = /^(?:geedo|admin|mod|moderator|staff|official|support|team|system|hub)\b/i;
  function nameOk(name) {
    name = String(name || '').trim();
    if (name.length < 3 || name.length > 20) return 'A name is 3 to 20 letters long.';
    if (!/^[A-Za-z0-9_ -]+$/.test(name)) return 'Letters, numbers, spaces, _ and - only.';
    if (RESERVED.test(name)) return 'That name is kept for the Geedo team.';
    if (/\d{4,}/.test(name)) return 'Not that many numbers in a row: it could be a phone number or a year.';
    if (scan(name).length || wordKind(name.replace(/[\s_-]+/g, ''))) return 'Pick a kinder name.';
    return '';
  }

  const api = { scan, parts, count, nameOk, fp };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GeedoMod = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this);
