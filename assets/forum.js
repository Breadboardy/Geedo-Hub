/* The forum (forum.html): topics in five rooms, replies, photos and hearts, with the moderation in
   assets/forum_mod.js over every word anyone sees.

   PROTOTYPE. Everything lives in this browser (localStorage), behind the Store below, so the page
   can be tried before the Hub's server has a forum. The real one keeps the same calls and moves them
   to the server: it runs forum_mod.js over each post before storing it, keeps every photo back until
   a person has looked at it, needs a Geedo account to post, and limits how fast anyone can post.
   Photos are shrunk in the browser to 1280 px and drawn again, which also drops what a phone writes
   into them (where it was taken, the phone).

   Nothing anyone types reaches the page as markup: it goes in as text, cut up by GeedoMod.parts. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const M = window.GeedoMod;
  const KEY = 'geedo-forum-proto-1';
  const ROOMS = [
    { id: 'show', name: 'Show your Geedo', icon: 'assets/stickers/hearts.webp' },
    { id: 'help', name: 'Help', icon: 'assets/stickers/wow.webp' },
    { id: 'ideas', name: 'Ideas', icon: 'assets/stickers/stare.webp' },
    { id: 'drawings', name: 'Drawings', icon: 'assets/stickers/giggle.webp' },
    { id: 'chat', name: 'Chat', icon: 'assets/stickers/squad.webp' },
  ];
  const room = id => ROOMS.find(r => r.id === id) || ROOMS[4];
  const LIMITS = { title: [4, 80], text: [2, 2000], photos: 4, gapMs: 10000 };
  const OFFICIAL = 'Geedo';

  // ---- the store: this browser, for now
  const now = () => Date.now();
  const uid = () => now().toString(36) + Math.random().toString(36).slice(2, 7);
  function seed() {                                   // examples, labelled as such on the page
    const t = now(), h = 3600e3;
    const post = (text, at, photos) => ({ id: uid(), by: OFFICIAL, at, text, photos: (photos || []).map(src => ({ id: uid(), src, ok: true })), hearts: 0, reports: 0, removed: false });
    const topic = (cat, title, at, posts) => ({ id: uid(), cat, title, by: OFFICIAL, at, example: true, posts });
    return {
      v: 1, me: '', last: 0, liked: {}, reported: {},
      topics: [
        topic('show', 'Where does your Geedo live?', t - 30 * h, [
          post('Show us his spot on your desk, a shelf, a bedside table. A photo of him there is perfect.', t - 30 * h, ['assets/real/desk.jpg']),
          post('He came along to see the space shuttle Endeavour.', t - 26 * h, ['assets/real/endeavour.jpg'])]),
        topic('help', 'His screen says Fetch FAILED', t - 20 * h, [
          post('He is on your WiFi but cannot reach the Hub. Usually the internet is down, or the network has a login page (a school, a café, a hotel). He keeps trying by himself.', t - 20 * h)]),
        topic('ideas', 'What should he learn next?', t - 9 * h, [
          post('A new game, a new activity, a new face: tell us what you want him to do.', t - 9 * h)]),
        topic('drawings', 'Show what you drew in the Studio', t - 5 * h, [
          post('Made a face or an animation? Post a picture of it here, and publish it from the Studio so every Geedo can play it.', t - 5 * h)]),
        topic('chat', 'Say hi!', t - 2 * h, [
          post('New here? Say hi, and tell us his name.', t - 2 * h, ['assets/real/bed.jpg'])]),
      ],
    };
  }
  let S;
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; }
    if (!S || S.v !== 1 || !Array.isArray(S.topics)) S = seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; }
    catch (e) { return false; }                       // full: the caller says so
  }
  const findPost = id => { for (const t of S.topics) for (const p of t.posts) if (p.id === id) return [t, p]; return [null, null]; };
  const Store = {
    list() {
      return S.topics.map(t => {
        const live = t.posts.filter(p => !p.removed);
        const pic = live.flatMap(p => p.photos.filter(ph => ph.ok || p.by === S.me).map(ph => ph.src))[0] || '';
        return { id: t.id, cat: t.cat, title: t.title, by: t.by, at: t.at, example: !!t.example, last: Math.max(...t.posts.map(p => p.at)),
                 replies: Math.max(0, live.length - 1), hearts: t.posts.reduce((n, p) => n + p.hearts, 0), pic,
                 words: live.map(p => p.text).join(' ') };
      }).sort((a, b) => b.last - a.last);
    },
    topic: id => S.topics.find(t => t.id === id) || null,
    create(cat, title, text, photos) {
      const t = { id: uid(), cat, title, by: S.me, at: now(), posts: [] };
      t.posts.push({ id: uid(), by: S.me, at: now(), text, photos: photos.map(src => ({ id: uid(), src, ok: false })), hearts: 0, reports: 0, removed: false });
      S.topics.push(t); S.last = now();
      if (!save()) { S.topics.pop(); throw new Error('full'); }
      return t.id;
    },
    reply(id, text, photos) {
      const t = Store.topic(id); if (!t) throw new Error('gone');
      t.posts.push({ id: uid(), by: S.me, at: now(), text, photos: photos.map(src => ({ id: uid(), src, ok: false })), hearts: 0, reports: 0, removed: false });
      S.last = now();
      if (!save()) { t.posts.pop(); throw new Error('full'); }
    },
    heart(pid) { const [, p] = findPost(pid); if (!p) return; const on = !S.liked[pid]; S.liked[pid] = on; p.hearts = Math.max(0, p.hearts + (on ? 1 : -1)); if (!on) delete S.liked[pid]; save(); },
    report(pid) { const [, p] = findPost(pid); if (!p || S.reported[pid]) return; S.reported[pid] = true; p.reports++; save(); },
    remove(pid) { const [, p] = findPost(pid); if (!p) return; p.removed = true; p.photos = []; save(); },
    keep(pid) { const [, p] = findPost(pid); if (!p) return; p.reports = 0; for (const k in S.reported) if (k === pid) delete S.reported[k]; save(); },
    photo(pid, phid, ok) { const [, p] = findPost(pid); if (!p) return; if (ok) { const ph = p.photos.find(x => x.id === phid); if (ph) ph.ok = true; } else p.photos = p.photos.filter(x => x.id !== phid); save(); },
    queue() {
      const photos = [], reported = [];
      for (const t of S.topics) for (const p of t.posts) {
        if (p.removed) continue;
        for (const ph of p.photos) if (!ph.ok) photos.push({ t, p, ph });
        if (p.reports > 0) reported.push({ t, p });
      }
      return { photos, reported };
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} load(); },
  };

  // ---- small helpers
  const el = (tag, cls, kids, attrs) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    for (const c of [].concat(kids || [])) if (c != null) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  };
  const WHY = { swear: 'Hidden: a word that is not allowed here', mean: 'Hidden: unkind words', personal: 'Hidden: personal details. Keep those to yourself.' };
  function said(text) {                               // what anyone may see of what someone typed
    const f = document.createDocumentFragment();
    for (const p of M.parts(text)) {
      if (p.text != null) f.append(document.createTextNode(p.text));
      else f.append(el('span', 'mod mod-' + p.kind, '•'.repeat(p.len), { role: 'img', 'aria-label': WHY[p.kind], title: WHY[p.kind] }));
    }
    return f;
  }
  const shown = text => M.parts(text).map(p => p.text != null ? p.text : '').join('');
  function ago(t) {
    const s = Math.max(0, (now() - t) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 7 * 86400) return Math.floor(s / 86400) + ' d ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }
  const avatar = name => el('span', 'avatar' + (name === OFFICIAL ? ' official' : ''), (name || '?').trim().charAt(0).toUpperCase(), { 'aria-hidden': 'true' });
  let modOn = false;

  // ---- photos: shrunk, drawn again (which drops where and on what they were taken)
  async function shrink(file) {
    if (!/^image\//.test(file.type)) throw new Error('not-image');
    if (file.size > 25e6) throw new Error('too-big');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.8);
    } finally { URL.revokeObjectURL(url); }
  }

  // ---- a composer: the words, the photos, and what will be blurred
  function composer(host, { titled, onPost }) {
    host.replaceChildren();
    const pics = [];
    const nameRow = el('label', 'c-name', [el('span', '', 'Your forum name'), el('input', 'field', null, { maxlength: 20, autocomplete: 'off', placeholder: 'Not your real name' })]);
    const nameIn = nameRow.querySelector('input');
    const roomRow = el('div', 'c-rooms', null, { role: 'radiogroup', 'aria-label': 'Room' });
    let chosen = new URLSearchParams(location.search).get('room') || 'chat';
    if (titled) for (const r of ROOMS) {
      const b = el('button', 'chip' + (r.id === chosen ? ' on' : ''), r.name, { type: 'button', role: 'radio', 'aria-checked': r.id === chosen ? 'true' : 'false' });
      b.onclick = () => { chosen = r.id; for (const x of roomRow.children) { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); } };
      roomRow.append(b);
    }
    const title = el('input', 'field c-title', null, { maxlength: LIMITS.title[1], placeholder: 'What is it about?', 'aria-label': 'Title' });
    const text = el('textarea', 'field c-text', null, { maxlength: LIMITS.text[1], rows: titled ? 6 : 4, placeholder: titled ? 'Say more' : 'Write a reply', 'aria-label': titled ? 'What you want to say' : 'Your reply' });
    const file = el('input', '', null, { type: 'file', accept: 'image/*', multiple: '', hidden: '' });
    const add = el('label', 'btn c-add', [file, 'Add photos']);
    const thumbs = el('div', 'c-thumbs');
    const note = el('p', 'c-note', null, { 'aria-live': 'polite' });
    const post = el('button', 'btn primary', titled ? 'Post it' : 'Reply', { type: 'button' });
    const say = el('p', 'c-say', null, { role: 'status' });
    if (!S.me) host.append(nameRow);
    if (titled) host.append(roomRow, title);
    host.append(text, thumbs, el('div', 'c-row', [add, el('div', 'grow'), post]), note, say);
    const hub = window.GeedoHub && window.GeedoHub.who && window.GeedoHub.who();
    if (hub && !S.me) nameIn.value = hub.name;

    function check() {
      const c = M.count((titled ? title.value + '\n' : '') + text.value + ' ' + nameIn.value);
      const bits = [];
      if (c.swear) bits.push(c.swear === 1 ? '1 word that is not allowed' : c.swear + ' words that are not allowed');
      if (c.mean) bits.push('unkind words');
      if (c.personal) bits.push(c.personal === 1 ? '1 personal detail' : c.personal + ' personal details');
      note.textContent = bits.length ? 'Will be blurred: ' + bits.join(', ') : '';
    }
    for (const i of [title, text, nameIn]) i.addEventListener('input', check);
    function drawThumbs() {
      thumbs.replaceChildren(...pics.map((src, k) => {
        const x = el('button', 'c-x', '×', { type: 'button', 'aria-label': 'Take this photo out' });
        x.onclick = () => { pics.splice(k, 1); drawThumbs(); };
        return el('div', 'c-thumb', [el('img', '', null, { src, alt: '' }), x]);
      }));
      add.hidden = pics.length >= LIMITS.photos;
    }
    file.addEventListener('change', async () => {
      say.textContent = '';
      for (const f of [...file.files].slice(0, LIMITS.photos - pics.length)) {
        try { pics.push(await shrink(f)); } catch (e) { say.textContent = e.message === 'too-big' ? 'That photo is too big.' : 'That file is not a photo.'; }
      }
      file.value = ''; drawThumbs();
    });
    post.onclick = () => {
      say.textContent = '';
      if (!S.me) {
        const why = M.nameOk(nameIn.value);
        if (why) { say.textContent = why; nameIn.focus(); return; }
      }
      const tt = title.value.trim(), tx = text.value.trim();
      if (titled && (tt.length < LIMITS.title[0])) { say.textContent = 'Give it a title.'; title.focus(); return; }
      if (tx.length < LIMITS.text[0] && !pics.length) { say.textContent = 'Write something first.'; text.focus(); return; }
      const wait = LIMITS.gapMs - (now() - (S.last || 0));
      if (wait > 0) { say.textContent = `One moment: you can post again in ${Math.ceil(wait / 1000)} s.`; return; }
      if (!S.me) { S.me = nameIn.value.trim(); save(); }
      try { onPost({ cat: chosen, title: tt, text: tx, photos: pics.slice() }); }
      catch (e) { say.textContent = e.message === 'full' ? 'This prototype keeps posts in your browser, and it is full: try fewer photos.' : 'That did not work.'; }
    };
    drawThumbs();
    return { focus: () => (titled ? title : text).focus() };
  }

  // ---- the list
  function drawList() {
    const q = ($('search').value || '').trim().toLowerCase();
    const want = new URLSearchParams(location.search).get('room') || '';
    const rows = Store.list().filter(t => (!want || t.cat === want) && (!q || (shown(t.title) + ' ' + shown(t.words)).toLowerCase().includes(q)));
    const box = $('topics');
    box.replaceChildren();
    if (!rows.length) { box.append(el('p', 'none', q ? 'Nothing matches that.' : 'Nothing here yet. Start a topic!')); return; }
    for (const t of rows) {
      const r = room(t.cat);
      const thumb = el('span', 't-pic', t.pic ? el('img', '', null, { src: t.pic, alt: '', loading: 'lazy' }) : el('img', 'stk', null, { src: r.icon, alt: '', loading: 'lazy' }));
      const meta = el('span', 't-meta', [el('span', 'tag', r.name), ' ', t.by, ' · ', t.replies === 1 ? '1 reply' : t.replies + ' replies', ' · ', ago(t.last)]);
      if (t.example) meta.append(' ', el('span', 'stand-in-tag', 'Example'));
      const title = el('span', 't-title', said(t.title));
      const a = el('a', 't-row', [thumb, el('span', 't-main', [title, meta]), el('span', 't-hearts', ['♥ ', String(t.hearts)], { 'aria-label': t.hearts + ' hearts' })], { href: 'forum.html?t=' + encodeURIComponent(t.id) });
      box.append(a);
    }
  }
  function drawRooms() {
    const want = new URLSearchParams(location.search).get('room') || '';
    const box = $('rooms'); box.replaceChildren();
    for (const r of [{ id: '', name: 'Everything' }, ...ROOMS]) {
      const a = el('a', 'chip' + (r.id === want ? ' on' : ''), r.name, { href: r.id ? 'forum.html?room=' + r.id : 'forum.html' });
      if (r.id === want) a.setAttribute('aria-current', 'page');
      box.append(a);
    }
  }

  // ---- a topic
  function drawTopic(id) {
    const t = Store.topic(id);
    if (!t) { $('topic-title').textContent = 'That topic has gone.'; $('posts').replaceChildren(); $('reply').replaceChildren(); return; }
    const r = room(t.cat);
    document.title = shown(t.title) + ' — Geedo forum';
    $('topic-title').replaceChildren(said(t.title));
    const meta = $('topic-meta'); meta.replaceChildren(el('a', 'tag', r.name, { href: 'forum.html?room=' + r.id }));
    if (t.example) meta.append(' ', el('span', 'stand-in-tag', 'Example'));
    const box = $('posts'); box.replaceChildren();
    for (const p of t.posts) box.append(drawPost(t, p));
    composer($('reply'), { titled: false, onPost: ({ text, photos }) => { Store.reply(t.id, text, photos); drawTopic(t.id); $('posts').lastElementChild.scrollIntoView({ block: 'center' }); } });
  }
  function drawPost(t, p) {
    const mine = p.by === S.me;
    const art = el('article', 'post' + (p === t.posts[0] ? ' first' : ''), null, { id: 'p-' + p.id });
    const who = el('div', 'p-who', [avatar(p.by), el('b', '', p.by), p.by === OFFICIAL ? el('span', 'badge official', 'official') : null, el('span', 'when', ago(p.at))]);
    art.append(who);
    if (p.removed) { art.classList.add('gone'); art.append(el('p', 'p-text gone', 'This post was taken down.')); return art; }
    if (S.reported[p.id] && !modOn) { art.classList.add('gone'); art.append(el('p', 'p-text gone', 'You reported this. It is hidden until a person has looked at it.')); return art; }
    art.append(el('div', 'p-text', said(p.text)));
    if (p.photos.length) {
      const g = el('div', 'p-photos n' + Math.min(4, p.photos.length));
      for (const ph of p.photos) {
        const fig = el('figure', 'ph' + (ph.ok ? '' : mine ? ' mine-wait' : ' wait'));
        fig.append(el('img', '', null, { src: ph.src, alt: 'A photo from ' + p.by, loading: 'lazy' }));
        if (!ph.ok) fig.append(el('figcaption', '', mine ? 'Only you can see this until a person has looked at it' : 'A person looks at every photo first'));
        if (!ph.ok && modOn) {
          const ok = el('button', 'btn sm primary', 'Show it', { type: 'button' }), no = el('button', 'btn sm', 'Take it out', { type: 'button' });
          ok.onclick = () => { Store.photo(p.id, ph.id, true); drawTopic(t.id); }; no.onclick = () => { Store.photo(p.id, ph.id, false); drawTopic(t.id); };
          fig.append(el('div', 'mod-acts', [ok, no]));
        }
        g.append(fig);
      }
      art.append(g);
    }
    const heart = el('button', 'heart' + (S.liked[p.id] ? ' on' : ''), [el('span', 'h', S.liked[p.id] ? '♥' : '♡'), String(p.hearts)], { type: 'button', 'aria-pressed': S.liked[p.id] ? 'true' : 'false', 'aria-label': 'Heart, ' + p.hearts });
    heart.onclick = () => { Store.heart(p.id); drawTopic(t.id); };
    const acts = el('div', 'p-acts', [heart, el('div', 'grow')]);
    if (mine) {
      const del = el('button', 'linkish', 'Delete', { type: 'button' });
      del.onclick = () => { if (confirm('Delete your post?')) { Store.remove(p.id); drawTopic(t.id); } };
      acts.append(del);
    } else if (p.by !== OFFICIAL) {
      const rep = el('button', 'linkish', S.reported[p.id] ? 'Reported' : 'Report', { type: 'button' });
      rep.disabled = !!S.reported[p.id];
      rep.onclick = () => { Store.report(p.id); drawTopic(t.id); };
      acts.append(rep);
    }
    if (modOn && p.reports > 0) {
      const keep = el('button', 'btn sm', 'Keep it', { type: 'button' }), down = el('button', 'btn sm primary', 'Take it down', { type: 'button' });
      keep.onclick = () => { Store.keep(p.id); drawTopic(t.id); }; down.onclick = () => { Store.remove(p.id); drawTopic(t.id); };
      acts.append(el('span', 'mod-flag', p.reports === 1 ? 'Reported once' : 'Reported ' + p.reports + ' times'), keep, down);
    }
    art.append(acts);
    return art;
  }

  // ---- the moderator's view (prototype): what is waiting for a person
  function drawQueue() {
    const box = $('queue'); box.hidden = !modOn; if (!modOn) return;
    const q = Store.queue();
    box.replaceChildren(el('h2', 'h3', 'Waiting for a look'));
    if (!q.photos.length && !q.reported.length) { box.append(el('p', 'none', 'Nothing waiting.')); return; }
    for (const { t, p, ph } of q.photos) {
      const ok = el('button', 'btn sm primary', 'Show it', { type: 'button' }), no = el('button', 'btn sm', 'Take it out', { type: 'button' });
      ok.onclick = () => { Store.photo(p.id, ph.id, true); refresh(); }; no.onclick = () => { Store.photo(p.id, ph.id, false); refresh(); };
      box.append(el('div', 'q-row', [el('img', 'q-pic', null, { src: ph.src, alt: '' }), el('span', 'q-what', ['Photo from ', el('b', '', p.by), ' in ', el('a', '', said(t.title), { href: 'forum.html?t=' + t.id })]), ok, no]));
    }
    for (const { t, p } of q.reported) {
      const keep = el('button', 'btn sm', 'Keep it', { type: 'button' }), down = el('button', 'btn sm primary', 'Take it down', { type: 'button' });
      keep.onclick = () => { Store.keep(p.id); refresh(); }; down.onclick = () => { Store.remove(p.id); refresh(); };
      box.append(el('div', 'q-row', [el('span', 'q-what', ['Reported: ', el('b', '', p.by), ' in ', el('a', '', said(t.title), { href: 'forum.html?t=' + t.id + '#p-' + p.id }), ': “', said(p.text.slice(0, 80)), '”']), keep, down]));
    }
  }

  // ---- the page
  function refresh() {
    const id = new URLSearchParams(location.search).get('t');
    $('list-view').hidden = !!id; $('topic-view').hidden = !id;
    if (id) drawTopic(id); else { drawRooms(); drawList(); }
    drawQueue();
  }
  function start() {
    load();
    const nt = $('new-topic');
    $('new').onclick = () => {
      const c = composer($('nt-body'), { titled: true, onPost: ({ cat, title, text, photos }) => { const id = Store.create(cat, title, text, photos); location.href = 'forum.html?t=' + encodeURIComponent(id); } });
      if (nt.showModal) nt.showModal(); else nt.setAttribute('open', '');
      c.focus();
    };
    $('nt-close').onclick = () => nt.close ? nt.close() : nt.removeAttribute('open');
    $('search').addEventListener('input', drawList);
    $('mod').onclick = () => { modOn = !modOn; $('mod').classList.toggle('on', modOn); $('mod').setAttribute('aria-pressed', modOn ? 'true' : 'false'); refresh(); };
    $('restart').onclick = () => { if (confirm('Start the prototype over? Everything posted in this browser goes.')) { Store.reset(); location.href = 'forum.html'; } };
    addEventListener('storage', e => { if (e.key === KEY) { load(); refresh(); } });   // another tab posted
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
