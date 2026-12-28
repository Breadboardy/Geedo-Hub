/* The forum (forum.html): topics in five rooms, replies, photos and hearts, kept on the Hub's server
   (assets/hub.js, GeedoHub.forum). Anyone can read. Posting needs a Geedo account that has said yes
   to the community guidelines, and that they are 13 or older.

   The moderation (assets/forum_mod.js) runs twice: here, before a post is sent, so the poster gets
   a "Follow community guidelines!" card and the chance to change it; and on the server, which keeps
   what was typed for the moderators and sends everyone else only the words, with whatever it hid as
   dots. Every photo waits for a person before anyone else sees it.

   While the Hub has no server (assets/hub.json "api" is empty), the page says the forum is opening
   soon. There are no made-up posts.

   Nothing anyone types reaches the page as markup: it goes in as text. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const M = window.GeedoMod, H = window.GeedoHub;
  const ROOMS = [
    { id: 'show', name: 'Show your Geedo', icon: 'assets/stickers/hearts.webp' },
    { id: 'help', name: 'Help', icon: 'assets/stickers/wow.webp' },
    { id: 'ideas', name: 'Ideas', icon: 'assets/stickers/stare.webp' },
    { id: 'drawings', name: 'Drawings', icon: 'assets/stickers/giggle.webp' },
    { id: 'chat', name: 'Chat', icon: 'assets/stickers/squad.webp' },
  ];
  const room = id => ROOMS.find(r => r.id === id) || ROOMS[4];
  const LIMITS = { title: [4, 80], text: 2000, photos: 4 };
  // The community guidelines. 'for' says which kind of hidden word breaks which one.
  const RULES = [
    { b: 'Be kind', s: 'No mean words, no teasing, no bullying.', for: 'mean' },
    { b: 'Keep it clean', s: 'No swearing. Rude words get blurred.', for: 'swear' },
    { b: 'Keep yourself private', s: 'No real names, schools, addresses, phone numbers, emails or usernames from other apps. Your maker name is enough.', for: 'personal' },
    { b: 'Photos of Geedo, not people', s: 'A person looks at every photo before anyone else sees it.' },
    { b: 'Stay on Geedo', s: 'His animations, drawings, games, ideas and help.' },
    { b: 'See something wrong? Report it', s: 'Three reports hide a post until a person has looked.' },
  ];

  // ---- small helpers
  const el = (tag, cls, kids, attrs) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    for (const c of [].concat(kids || [])) if (c != null) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  };
  const WHY = { swear: 'Hidden: a word that is not allowed here', mean: 'Hidden: unkind words', personal: 'Hidden: personal details' };
  // What the server sends: the words, with a {k, n} where it hid something.
  function said(parts) {
    const f = document.createDocumentFragment();
    for (const p of parts || []) {
      if (typeof p === 'string') f.append(document.createTextNode(p));
      else if (p && WHY[p.k]) f.append(el('span', 'mod mod-' + p.k, '•'.repeat(Math.max(1, Math.min(24, p.n | 0))), { role: 'img', 'aria-label': WHY[p.k], title: WHY[p.k] }));
    }
    return f;
  }
  const plain = parts => (parts || []).map(p => typeof p === 'string' ? p : '').join('');
  function ago(t) {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 7 * 86400) return Math.floor(s / 86400) + ' d ago';
    return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }
  const avatar = name => el('span', 'avatar', (name || '?').trim().charAt(0).toUpperCase(), { 'aria-hidden': 'true' });
  const params = () => new URLSearchParams(location.search);
  function sayErr(e) {
    if (e && e.code === 'slow-down' && e.retry && e.retry < 60) return `One moment: you can post again in ${e.retry} s.`;
    return H.say(e);
  }

  // ---- the dialog: new topic, sign in, the guidelines, the nudge
  const dlg = $('dlg');
  function open(kids, cls = '', corner = null) {
    dlg.className = 'fd ' + cls;
    const x = corner ? null : el('button', 'linkish fd-x', 'Close', { type: 'button' });
    if (x) x.onclick = close;
    dlg.replaceChildren(...(corner ? [corner] : []), el('div', 'fd-in', [x, ...kids]));
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
    const first = dlg.querySelector('input:not([type=checkbox]):not([type=file]),textarea');
    if (first) first.focus();
  }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });       // a click on the dimmed page

  function rulesList(hits = new Set()) {
    return el('ol', 'rules', RULES.map(r => el('li', r.for && hits.has(r.for) ? 'hit' : '', [el('div', '', [el('b', '', r.b), el('span', '', r.s)])])));
  }
  function showRules() {
    open([el('h2', '', 'Community guidelines', { id: 'dlg-h' }), el('p', '', 'The forum is for everyone who loves Geedo. Keep it a nice place to be.'), rulesList()]);
  }

  // Signing in, or making an account (the same one as the Studio and the shop).
  function signIn(then, mode = 'in', err = '') {
    const name = el('input', 'field', null, { name: 'name', autocomplete: 'username', maxlength: 20, required: '' });
    const pw = el('input', 'field', null, { name: 'pw', type: 'password', autocomplete: mode === 'in' ? 'current-password' : 'new-password', minlength: 8, required: '' });
    const go = el('button', 'btn primary', mode === 'in' ? 'Sign in' : 'Make my account', { type: 'submit' });
    const other = el('button', 'linkish', mode === 'in' ? 'New here? Make an account' : 'I have an account', { type: 'button' });
    const say = el('p', 'err', err, { role: 'alert' });
    const form = el('form', '', [el('label', 'f', ['Maker name', name]), el('label', 'f', ['Password', pw]),
      mode === 'up' ? el('p', 'small mute', 'Pick a name that is not your real one. At least 8 letters for the password.') : null, say,
      el('div', 'c-in', [go, other])], { novalidate: '' });
    other.onclick = () => signIn(then, mode === 'in' ? 'up' : 'in');
    form.onsubmit = async e => {
      e.preventDefault();
      if (!H.goodName(name.value)) { say.textContent = H.say({ code: 'name-bad' }); return; }
      if (pw.value.length < 8) { say.textContent = 'At least 8 letters for the password.'; return; }
      go.disabled = true; go.textContent = mode === 'in' ? 'Signing in…' : 'Making it…';
      try {
        if (mode === 'in') { await H.login(name.value, pw.value); then(); }
        else { const r = await H.signup(name.value, pw.value); recovery(r.recovery, then); }
      } catch (x) { signIn(then, mode, H.say(x)); }
    };
    open([el('h2', '', mode === 'in' ? 'Sign in to post' : 'Make a Geedo account', { id: 'dlg-h' }),
          el('p', 'small mute', 'A maker name and a password. No email, no real name.'), form]);
  }
  function recovery(code, then) {
    const go = el('button', 'btn primary', 'I have written it down', { type: 'button' });
    go.onclick = then;
    open([el('h2', '', 'Keep this code safe', { id: 'dlg-h' }),
          el('p', '', 'If you ever forget your password, this code is the only way back into your account. Write it down, or ask a grown-up to keep it.'),
          el('p', 'code', code), el('div', 'c-in', [go])]);
  }

  // Before a first post: the guidelines, and a yes to them and to being 13 or older.
  let joined = false;
  async function ready(then) {
    if (!H.who()) return signIn(() => ready(then));
    if (joined) return then();
    try { const me = await H.forum.me(); joined = !!me.joined; } catch (e) { if (e.code === 'sign-in') return signIn(() => ready(then)); }
    if (joined) return then();
    const age = el('input', '', null, { type: 'checkbox' }), ok = el('input', '', null, { type: 'checkbox' });
    const go = el('button', 'btn primary', 'Join the forum', { type: 'button' });
    const say = el('p', 'err', '', { role: 'alert' });
    go.onclick = async () => {
      if (!age.checked || !ok.checked) { say.textContent = 'Tick both boxes first.'; return; }
      go.disabled = true;
      try { await H.forum.join(); joined = true; then(); }
      catch (e) { say.textContent = H.say(e); go.disabled = false; }
    };
    open([el('h2', '', 'Before your first post', { id: 'dlg-h' }), rulesList(),
          el('label', 'tick', [ok, 'I will follow the community guidelines']),
          el('label', 'tick', [age, 'I am 13 or older']),
          el('p', 'small mute', 'Under 13? You can read everything here. Ask a grown-up to post for you.'), say, el('div', 'c-in', [go])]);
  }

  // "Follow community guidelines!": what the moderation found, before anything is sent.
  function nudge(c, change, anyway) {
    const hits = new Set(['swear', 'mean', 'personal'].filter(k => c[k]));
    const bits = [];
    if (c.mean) bits.push('unkind words');
    if (c.swear) bits.push(c.swear === 1 ? 'a word that is not allowed' : 'words that are not allowed');
    if (c.personal) bits.push(c.personal === 1 ? 'a personal detail' : 'personal details');
    const fix = el('button', 'btn primary', 'Change my post', { type: 'button' }), go = el('button', 'linkish', 'Post it with those words blurred', { type: 'button' });
    fix.onclick = () => { close(); change(); };
    go.onclick = () => { close(); anyway(); };
    open([el('h2', '', 'Follow community guidelines!', { id: 'dlg-h' }),
          el('p', 'why', 'Your post has ' + bits.join(' and ') + '. Everyone else would only see dots there.'),
          rulesList(hits), el('div', 'c-in', [fix, go])], 'nudge', el('img', 'nudge-geedo', null, { src: 'assets/stickers/stare.webp', alt: '' }));
    fix.focus();
  }

  // ---- photos: shrunk to 1280 px and drawn again, which drops where and on what they were taken
  async function shrink(file) {
    if (!/^image\//.test(file.type)) throw new Error('not-image');
    if (file.size > 25e6) throw new Error('too-big');
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const c = document.createElement('canvas');
      for (const [side, q] of [[1280, 0.8], [1024, 0.72], [800, 0.66]]) {     // small enough for the server's 700 KB
        const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
        c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        const out = c.toDataURL('image/jpeg', q);
        if (out.length * 0.75 < 680 * 1024) return out;
      }
      throw new Error('too-big');
    } finally { URL.revokeObjectURL(url); }
  }

  // ---- writing: a new topic (titled) or a reply
  function composer(host, { titled, send, before }) {
    host.replaceChildren();
    const pics = [];
    let chosen = params().get('room') || 'show';
    if (!ROOMS.some(r => r.id === chosen)) chosen = 'show';
    const rooms = el('div', 'c-rooms', null, { role: 'radiogroup', 'aria-label': 'Room' });
    if (titled) for (const r of ROOMS) {
      const b = el('button', 'chip' + (r.id === chosen ? ' on' : ''), r.name, { type: 'button', role: 'radio', 'aria-checked': r.id === chosen ? 'true' : 'false' });
      b.onclick = () => { chosen = r.id; for (const x of rooms.children) { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); } };
      rooms.append(b);
    }
    const title = el('input', 'field', null, { maxlength: LIMITS.title[1], placeholder: 'What is it about?', 'aria-label': 'Title' });
    const text = el('textarea', 'field c-text', null, { maxlength: LIMITS.text, rows: titled ? 5 : 3, placeholder: titled ? 'Say more' : 'Write a reply', 'aria-label': titled ? 'What you want to say' : 'Your reply' });
    const file = el('input', '', null, { type: 'file', accept: 'image/*', multiple: '', hidden: '' });
    const add = el('label', 'btn c-add', [file, 'Add photos']);
    const thumbs = el('div', 'c-thumbs');
    const post = el('button', 'btn primary', titled ? 'Post it' : 'Reply', { type: 'button' });
    const say = el('p', 'c-say', null, { role: 'status' });
    if (titled) host.append(rooms, title);
    host.append(text, thumbs, el('div', 'c-row', [add, el('div', 'grow'), post]), say);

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
    async function go() {
      post.disabled = true; post.textContent = 'Posting…';
      try { await send({ room: chosen, title: title.value.trim(), text: text.value.trim(), photos: pics.slice() }); }
      catch (e) {
        if (e.code === 'sign-in') signIn(() => close());
        say.textContent = sayErr(e);
      } finally { post.disabled = false; post.textContent = titled ? 'Post it' : 'Reply'; }
    }
    // A new topic's composer lives in the dialog, which the nudge borrows: this hands it back.
    let saved = null;
    const reopen = () => { if (saved) open(saved, ''); };
    post.onclick = () => (before ? before(check) : check());
    function check() {
      say.textContent = '';
      const tt = title.value.trim(), tx = text.value.trim();
      if (titled && tt.length < LIMITS.title[0]) { say.textContent = 'Give your topic a title of a few words.'; title.focus(); return; }
      if (tx.length < 2 && !pics.length) { say.textContent = 'Write something first.'; text.focus(); return; }
      const c = M.count((titled ? tt + '\n' : '') + tx);
      if (c.swear || c.mean || c.personal) {
        nudge(c, () => { reopen(); (titled ? title : text).focus(); }, () => { reopen(); go(); });
        return;
      }
      go();
    }
    drawThumbs();
    return { focus: () => (titled ? title : text).focus(), keep: kids => { saved = kids; } };
  }

  // ---- the list
  let listTimer = 0, listAsk = 0;
  async function drawList() {
    const q = ($('search').value || '').trim(), want = params().get('room') || '';
    const box = $('topics'), ask = ++listAsk;
    let r;
    try { r = await H.forum.topics(want, q); }
    catch (e) { if (ask === listAsk) box.replaceChildren(el('div', 'quiet', [el('p', '', H.say(e))])); return; }
    if (ask !== listAsk) return;                        // a newer search has already gone out
    box.replaceChildren();
    if (!r.topics.length) {
      box.append(q ? el('div', 'quiet', [el('p', '', 'Nothing matches that.')])
                   : el('div', 'quiet', [el('img', '', null, { src: 'assets/stickers/squad.webp', alt: '' }), el('h2', '', 'Nothing here yet'), el('p', '', 'Be the first: start a topic!')]));
      return;
    }
    for (const t of r.topics) {
      const rm = room(t.room);
      const thumb = el('span', 't-pic', t.pic ? el('img', '', null, { alt: '', loading: 'lazy' }) : el('img', 'stk', null, { src: rm.icon, alt: '', loading: 'lazy' }));
      if (t.pic) H.forum.photo(t.pic, true).then(u => { thumb.firstChild.src = u; });
      const meta = el('span', 't-meta', [rm.name, ' · ', t.name, ' · ', t.replies === 1 ? '1 reply' : t.replies + ' replies', ' · ', ago(t.last)]);
      box.append(el('a', 't-row', [thumb, el('span', 't-main', [el('span', 't-title', said(t.title)), meta]),
        el('span', 't-hearts', ['♥ ', String(t.hearts)], { 'aria-label': t.hearts + ' hearts' })], { href: 'forum.html?t=' + encodeURIComponent(t.id) }));
    }
  }
  function drawRooms() {
    const want = params().get('room') || '';
    const box = $('rooms'); box.replaceChildren();
    for (const r of [{ id: '', name: 'Everything' }, ...ROOMS]) {
      const a = el('a', 'chip' + (r.id === want ? ' on' : ''), r.name, { href: r.id ? 'forum.html?room=' + r.id : 'forum.html' });
      if (r.id === want) a.setAttribute('aria-current', 'page');
      box.append(a);
    }
  }
  function drawMe() {
    const line = $('me-line'), who = H.who();
    line.replaceChildren();
    if (!who) return;
    const out = el('button', 'linkish', 'Sign out', { type: 'button' });
    out.onclick = async () => { await H.logout(); joined = false; refresh(); };
    line.append('Signed in as ', el('b', '', who.name), ' · ', out);
  }

  // ---- a topic
  let current = null;
  async function drawTopic(id, focusPost) {
    let r;
    try { r = await H.forum.topic(id); }
    catch (e) {
      $('topic-title').textContent = e.code === 'not-found' ? 'That topic is not here any more.' : H.say(e);
      $('topic-meta').replaceChildren(); $('posts').replaceChildren(); $('reply').replaceChildren(); return;
    }
    current = r;
    const t = r.topic, rm = room(t.room);
    document.title = plain(t.title) + ' — Geedo forum';
    $('topic-title').replaceChildren(said(t.title));
    $('topic-meta').replaceChildren(el('a', 'tag', rm.name, { href: 'forum.html?room=' + rm.id }));
    const box = $('posts'); box.replaceChildren();
    for (const p of r.posts) box.append(drawPost(p));
    const reply = $('reply');
    if (H.who()) composer(reply, { titled: false, before: then => ready(() => { close(); then(); }), send: async ({ text, photos }) => {
      const j = await H.forum.reply(t.id, text, photos);
      await drawTopic(t.id, j.post);
    } });
    else {
      const b = el('button', 'btn primary', 'Sign in to reply', { type: 'button' });
      b.onclick = () => signIn(() => { close(); drawMe(); drawTopic(t.id); });
      reply.replaceChildren(el('div', 'c-in', [b, el('span', 'small mute', 'Anyone can read. Replying needs a Geedo account.')]));
    }
    if (focusPost) { const p = $('p-' + focusPost); if (p) p.scrollIntoView({ block: 'center' }); }
  }
  function drawPost(p) {
    const art = el('article', 'post', null, { id: 'p-' + p.id });
    if (p.state === 'held') {
      art.classList.add('gone');
      art.append(el('p', 'p-note', 'Hidden while a person takes a look.'));
      return art;
    }
    art.append(el('div', 'p-who', [avatar(p.name), el('b', '', p.name), el('span', 'when', ago(p.at))]));
    art.append(el('div', 'p-text', said(p.parts)));
    if (p.state === 'held-mine') art.append(el('p', 'p-note', 'Some people reported this, so it is hidden from everyone else until a person has looked.'));
    if (p.photos.length) {
      const g = el('div', 'p-photos n' + Math.min(4, p.photos.length));
      for (const ph of p.photos) {
        const img = el('img', '', null, { alt: 'A photo from ' + p.name, loading: 'lazy' });
        const fig = el('figure', 'ph', [img]);
        if (!ph.ok) fig.append(el('figcaption', '', 'Only you can see this until a person has looked at it'));
        H.forum.photo(ph.id, ph.ok).then(u => { img.src = u; }).catch(() => fig.remove());
        g.append(fig);
      }
      art.append(g);
    }
    const acts = el('div', 'p-acts');
    if (p.state === 'live') {
      const heart = el('button', 'heart' + (p.liked ? ' on' : ''), [el('span', 'h', p.liked ? '♥' : '♡'), String(p.hearts)],
        { type: 'button', 'aria-pressed': p.liked ? 'true' : 'false', 'aria-label': 'Heart, ' + p.hearts });
      heart.onclick = () => {
        if (!H.who()) return signIn(() => { close(); drawMe(); drawTopic(current.topic.id); });
        heart.disabled = true;
        H.forum.heart(p.id, !p.liked).then(j => { p.liked = j.on; p.hearts = j.hearts; art.replaceWith(drawPost(p)); })
          .catch(e => { heart.disabled = false; if (e.code === 'sign-in') signIn(() => close()); });
      };
      acts.append(heart);
    }
    acts.append(el('div', 'grow'));
    if (p.mine) {
      const del = el('button', 'linkish', 'Delete', { type: 'button' });
      del.onclick = async () => {
        if (!confirm(p.first ? 'Delete your post? This takes the whole topic down.' : 'Delete your post?')) return;
        try { await H.forum.remove(p.id); if (p.first) location.href = 'forum.html'; else drawTopic(current.topic.id); } catch (e) { alert(H.say(e)); }
      };
      acts.append(del);
    } else if (p.state === 'live') {
      const rep = el('button', 'linkish', p.reported ? 'Reported. Thank you!' : 'Report', { type: 'button' });
      rep.disabled = !!p.reported;
      rep.onclick = async () => {
        if (!H.who()) return signIn(() => { close(); drawMe(); drawTopic(current.topic.id); });
        if (!confirm('Report this post? A person will take a look.')) return;
        try { await H.forum.report(p.id); p.reported = true; art.replaceWith(drawPost(p)); } catch (e) { alert(H.say(e)); }
      };
      acts.append(rep);
    }
    art.append(acts);
    return art;
  }

  // ---- the page
  function refresh() {
    const id = params().get('t');
    $('list-view').hidden = !!id; $('topic-view').hidden = !id;
    drawMe();
    if (id) drawTopic(id); else { drawRooms(); drawList(); }
  }
  function newTopic() {
    ready(() => {
      const body = el('div', 'composer');
      const c = composer(body, { titled: true, send: async v => {
        const j = await H.forum.post(v);
        close(); location.href = 'forum.html?t=' + encodeURIComponent(j.topic);
      } });
      const kids = [el('h2', '', 'New topic', { id: 'dlg-h' }), body];
      c.keep(kids);
      open(kids);
      c.focus();
    });
  }
  async function start() {
    $('rules-open').onclick = showRules;
    await H.ready;
    if (!H.on()) {                                     // no server yet: say so, with nothing made up
      $('topics').replaceChildren(el('div', 'quiet', [el('img', '', null, { src: 'assets/stickers/hearts.webp', alt: '' }),
        el('h2', '', 'The forum opens soon!'), el('p', '', 'Soon you can show your Geedo, ask for help and share ideas here.')]));
      if (params().get('t')) { $('list-view').hidden = false; $('topic-view').hidden = true; }
      return;
    }
    $('new').hidden = false; $('bar').hidden = false;
    $('new').onclick = newTopic;
    $('search').addEventListener('input', () => { clearTimeout(listTimer); listTimer = setTimeout(drawList, 250); });
    H.changed(() => { joined = false; drawMe(); });
    refresh();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
