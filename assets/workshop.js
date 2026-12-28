/* Geedo's workshop: the 3D scenery round the pages (pictures in assets/workshop/).
   - Every page ends on the workbench: one picture, wider than any screen, its middle in view.
     At the little table there, three Geedos in detective hats are having a secret meeting,
     until they notice you: then they dash off the bench, and the table stays empty for the
     rest of the visit, however far you scroll away and back (loading the page again brings
     them back).
   - The room at the top of the home and sign-up pages: every Geedo in it plays his own eyes on his screen.
   - Titles are signs: painted on planks, screwed to the board, a Geedo on each one at work.
   - A film marked data-ws-film plays while it is on screen.
   - Things hung up (.hung) get their string, or ropes, drawn up to a nail.
   - Where a page has room ([data-ws-hanger]), a Geedo is hanging a new little window that will not
     hang straight; a tap on the window sets it swinging.
   Pictures only: nothing here is read out, and only the little window takes a tap. With reduced motion, nothing moves. */
(() => {
  const me = document.currentScript && document.currentScript.src;
  const W = (me ? new URL('.', me).href : 'assets/') + 'workshop/';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, attrs) => {
    const e = document.createElement(tag); if (cls) e.className = cls;
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    return e;
  };

  // ---- his screen in the room picture: the 128 x 64 canvas laid onto the four corners
  // of his lit screen, which the renderer wrote beside each picture (room_*.json)
  function homography(w, h, q) {
    const src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], B = [];
    for (let i = 0; i < 4; i++) { const [x, y] = src[i], [u, v] = q[i]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u]); B.push(u); A.push([0, 0, 0, x, y, 1, -x * v, -y * v]); B.push(v); }
    for (let c = 0; c < 8; c++) {
      let piv = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
      [A[c], A[piv]] = [A[piv], A[c]]; [B[c], B[piv]] = [B[piv], B[c]];
      for (let r = 0; r < 8; r++) { if (r === c) continue; const f = A[r][c] / A[c][c]; if (!f) continue; for (let j = c; j < 8; j++) A[r][j] -= f * A[c][j]; B[r] -= f * B[c]; }
    }
    const [a, b, c, d, e, f, g, hh] = B.map((v, i) => v / A[i][i]);
    return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
  }
  const room = document.getElementById('room');
  if (room) {
    const img = room.querySelector('img'), seen = {}, theirs = {};
    const faces = el('div', 'faces', { 'aria-hidden': 'true' });
    const mine = room.querySelector('.glass');           // his, filled by the page itself
    if (mine) faces.append(mine);
    room.append(faces);
    const get = n => seen[n] || (seen[n] = fetch(W + n + '.json').then(r => r.json()));
    // a friend's screen: his eyes (or the Doodle's), each started at a different moment so they don't blink together
    const friend = (f, k) => {
      if (theirs[f.name]) return theirs[f.name];
      const g = theirs[f.name] = el('div', 'glass');
      faces.append(g);
      const G = window.Geedo;
      if (G && G.loadBin && G.Screen) {
        G.loadBin('../assets/' + (f.face === 'doodle' ? 'doodle_fidgets.bin' : 'og_eyes.bin')).then(anim => {
          const sc = new G.Screen(anim, { scale: 1 });
          sc.i = Math.floor(anim.frames.length * (((k + 1) * 0.37) % 1)); sc.draw();
          g.replaceChildren(sc.el);
        }).catch(() => {});
      }
      return g;
    };
    const place = () => {
      const n = /room_tall/.test(img.currentSrc || img.src) ? 'room_tall' : 'room_wide';
      get(n).then(j => {
        const s = img.clientWidth / j.w; if (!s) return;
        const at = q => homography(128, 64, q.map(([x, y]) => [x * s, y * s]));
        if (mine) mine.style.transform = at(j.screen);
        (j.friends || []).forEach((f, k) => { friend(f, k).style.transform = at(f.quad); });
      }).catch(() => {});
    };
    img.addEventListener('load', place);
    if (window.ResizeObserver) new ResizeObserver(place).observe(img); else addEventListener('resize', place);
    place();
  }

  // ---- titles as signs, and a Geedo at work on top of each: hammering, painting, measuring,
  // sawing, carrying a plank, or having a coffee (assets/workshop/crafter_*.webp, one camera for all)
  const CR = { front: 0.799, box: 4.4 };             // where the plank's front edge is down the pictures; their width in em
  const page = (location.pathname.split('/').pop() || 'index.html');
  let seed = 0; for (const ch of page) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const ALL = ['hammer', 'paint', 'measure', 'saw', 'plank', 'coffee'], SHORT = ['hammer', 'paint', 'coffee'];
  const heads = [...document.querySelectorAll('h1.h1, h2.h1, h1.display, h2.display, h1#title')].filter(h => !h.closest('.sr-only'));
  heads.forEach((h, k) => {
    h.classList.add('sign');
    if (getComputedStyle(h).textAlign === 'center') h.classList.add('c');
    const big = h.classList.contains('display');
    const wide = h.getBoundingClientRect().width / parseFloat(getComputedStyle(h).fontSize);
    const list = wide && wide < (big ? 4.5 : 6.5) ? SHORT : ALL;
    const pose = list[(seed + k * 5) % list.length];
    const box = big ? 3.7 : CR.box, high = box * 600 / 720;
    const c = el('img', 'crafter', { src: W + 'crafter_' + pose + '.webp', alt: '', 'aria-hidden': 'true', decoding: 'async', loading: 'lazy' });
    Object.assign(c.style, { width: box + 'em', left: `calc(${k % 2 ? 22 : 76}% - ${box / 2}em)`, top: `calc(${-CR.front * high}em)` });
    h.style.setProperty('--top', (0.213 * box / CR.box).toFixed(3) + 'em');
    h.style.marginTop = (big ? 1.0 : 1.55) + 'em';
    h.append(c);
  });

  // ---- the workbench, and the secret meeting at its table
  let gone = false;        // they have run off: the table stays empty until the page is loaded again
  const footer = document.querySelector('footer');
  if (footer && !document.querySelector('.bench')) {
    const bench = el('div', 'bench', { 'aria-hidden': 'true' }), set = el('div', 'set');
    set.append(el('img', '', { src: W + 'bench.webp', alt: '', width: 2320, height: 271, decoding: 'async', loading: 'lazy' }));
    bench.append(set); footer.before(bench);
    if (!still) {                        // the meeting's films load only as the bench comes near
      const near = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        fetch(W + 'bench.json').then(r => r.json()).then(j => meeting(j, bench, set)).catch(() => {});
      }, { rootMargin: '900px 0px' });
      near.observe(bench);
    }
  }

  function meeting(j, bench, set) {
    const put = (src, box) => {
      const f = el('img', 'film', { src, alt: '', decoding: 'async' });
      Object.assign(f.style, { left: box.left * 100 + '%', top: box.top * 100 + '%', width: box.width * 100 + '%', height: box.height * 100 + '%' });
      return f;
    };
    set.append(put(W + 'meeting.webp', j.meeting));
    // the moment they notice you and the dash: fetched now, so each plays from its first frame the moment it is wanted
    const blob = n => fetch(W + n).then(r => r.ok ? r.blob() : Promise.reject(new Error(n))).then(b => URL.createObjectURL(b));
    const notice = blob('notice.webp'), dash = blob('dash.webp');
    notice.catch(() => {}); dash.catch(() => {});
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (gone) return;
      if (e.isIntersecting) { if (!timer) timer = setTimeout(spotted, j.watch_ms || 3600); }
      else { clearTimeout(timer); timer = 0; }
    }, { threshold: 0.6 });
    io.observe(bench);
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const show = async (src, box) => {
      const f = put(src, box);
      try { await f.decode(); } catch (e) { /* shown anyway */ }
      set.append(f);
      for (const o of set.querySelectorAll('.film')) if (o !== f) o.remove();
      return f;
    };
    async function spotted() {
      gone = true; io.disconnect();
      try {
        const [n, d] = await Promise.all([notice, dash]);
        await show(n, j.meeting); await wait(j.notice_ms);
        await show(d, j.dash); await wait(j.dash_ms + 200);
      } catch (e) { /* if the films can't be had, they are simply gone */ }
      for (const o of set.querySelectorAll('.film')) o.remove();
    }
  }

  // ---- hung up (.hung): a string from its two top corners up to one nail, or (data-rig="ropes")
  // a rope up from each top corner to a nail of its own. Drawn to its real width, so the twine
  // keeps its thickness; it turns with the thing it holds (the CSS hangs that from the nail).
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  for (const h of document.querySelectorAll('.hung')) {
    const rig = svgEl('svg', { class: 'rig', 'aria-hidden': 'true', focusable: 'false' });
    h.prepend(rig);
    const draw = () => {
      const w = h.offsetWidth, H = parseFloat(getComputedStyle(h).getPropertyValue('--rig-h')) || 48;
      if (!w) return;
      rig.setAttribute('viewBox', `0 0 ${w} ${H}`); rig.replaceChildren();
      const ropes = h.dataset.rig === 'ropes', inset = Math.min(w * 0.14, 70);
      const ends = [[inset, H + 2], [w - inset, H + 2]];
      const nails = ropes ? ends.map(([x]) => [x, 7]) : [[w / 2, 7]];
      const lines = ropes ? ends.map((e, k) => `M${e[0]} ${e[1]}L${nails[k][0]} ${nails[k][1] + 2}`)
                          : [`M${ends[0][0]} ${ends[0][1]}Q${w * 0.3} ${H * 0.38} ${w / 2} ${9}Q${w * 0.7} ${H * 0.38} ${ends[1][0]} ${ends[1][1]}`];
      for (const d of lines) {
        rig.append(svgEl('path', { d, fill: 'none', stroke: 'rgba(40,22,8,.2)', 'stroke-width': 3, transform: 'translate(3 4)' }));
        rig.append(svgEl('path', { d, fill: 'none', stroke: '#9b7a4c', 'stroke-width': 3, 'stroke-linecap': 'round' }));
        rig.append(svgEl('path', { d, fill: 'none', stroke: '#e0c592', 'stroke-width': 1.1, 'stroke-dasharray': '2.2 2.8', 'stroke-linecap': 'round' }));
      }
      for (const [x, y] of ends) rig.append(svgEl('circle', { cx: x, cy: y - 1, r: 3.6, fill: 'none', stroke: '#8f9296', 'stroke-width': 1.8 }));
      for (const [x, y] of nails) rig.append(svgEl('image', { href: W + 'nail.png', x: x - 7.5, y: y - 8, width: 15, height: 17 }));
    };
    if (window.ResizeObserver) new ResizeObserver(draw).observe(h); else addEventListener('resize', draw);
    // a page that fills it in later (the film, by assets/product.js) can sweep the string away with
    // what was there: put it back
    new MutationObserver(() => { if (!h.contains(rig)) { h.prepend(rig); draw(); } }).observe(h, { childList: true });
    draw();
  }

  // ---- a Geedo hanging a new little window ([data-ws-hanger]): the parts from
  // tools/workshop_render.py (hanger), put together and moved here. It hangs crooked on its nail;
  // he tilts his head to see it straight, floats it straight with Geedo magic, is pleased with
  // himself and turns away - and behind his back it tips the other way. He turns round, droops,
  // pushes it back too hard, and it swings over and comes to rest crooked, where it started.
  // Tap the window and it swings. Twelve seconds, round again; with reduced motion it just hangs crooked.
  for (const host of document.querySelectorAll('[data-ws-hanger]')) {
    fetch(W + 'hanger.json').then(r => r.json()).then(j => hanger(host, j)).catch(() => {});
  }
  function hanger(host, j) {
    host.classList.add('hanger'); host.setAttribute('aria-hidden', 'true');
    const pc = (v, of) => (v / of * 100) + '%';
    const img = n => el('img', '', { src: W + n, alt: '', decoding: 'async', draggable: 'false' });
    host.append(img('hang_set.webp'));
    const winSh = el('div', 'layer win-sh'), win = el('div', 'layer');
    win.style.transformOrigin = `${pc(j.nail[0], j.w)} ${pc(j.nail[1], j.h)}`;
    win.append(img('hang_window.webp')); winSh.append(win);
    const foot = el('div', 'foot'); foot.style.left = pc(j.front.feet[0], j.w); foot.style.top = pc(j.front.feet[1], j.h);
    const gSh = el('div', 'layer g-sh'), body = el('div', 'layer');
    body.style.transformOrigin = `${pc(j.front.feet[0], j.w)} ${pc(j.front.feet[1], j.h)}`;
    const views = {};
    for (const v of ['front', 'away']) {
      const lay = el('div', 'layer'); lay.append(img('hang_geedo_' + v + '.webp'));
      const c = el('canvas', 'face', { width: 128, height: 64 }); lay.append(c);
      views[v] = { lay, c, x: c.getContext('2d') };
      body.append(lay);
    }
    views.away.lay.style.opacity = 0;
    gSh.append(body);
    const hit = el('div', 'hit');               // the window's own patch: tap it and it swings
    host.append(foot, gSh, winSh, hit);
    const sheet = new Image(); sheet.src = W + 'hang_faces.png';
    const face = n => Math.max(0, j.faces.indexOf(n));
    let shown = {};
    const paint = (v, n) => {
      if (shown[v] === n || !sheet.complete) return;
      shown[v] = n; const { x } = views[v];
      x.clearRect(0, 0, 128, 64); x.drawImage(sheet, 0, 64 * face(n), 128, 64, 0, 0, 128, 64);
    };
    const place = () => {                         // his face onto each view's screen, and the window's patch
      const s = host.clientWidth / j.w; if (!s) return;
      for (const v of ['front', 'away']) views[v].c.style.transform = homography(128, 64, j[v].screen.map(([x, y]) => [x * s, y * s]));
      const cx = j.nail[0] * s, cy = j.nail[1] * s, ww = host.clientWidth;
      Object.assign(hit.style, { left: (cx - ww * 0.2) + 'px', top: (cy + ww * 0.08) + 'px', width: ww * 0.4 + 'px', height: ww * 0.36 + 'px' });
      shown = {};
    };
    if (window.ResizeObserver) new ResizeObserver(place).observe(host); else addEventListener('resize', place);
    sheet.onload = () => { shown = {}; };
    place();

    const ease = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    const tip = u => -9 * (1 - Math.exp(-1.5 * u) * Math.cos(3 * u));
    function angle(t) {                           // the window, degrees: + is its right side down
      if (t < 2.0) return 11 + 0.4 * Math.sin(Math.PI * t);
      if (t < 3.4) return 11 + (-1.5 - 11) * ease((t - 2.0) / 1.4);
      if (t < 3.9) return -1.5 + 1.5 * ease((t - 3.4) / 0.5);
      if (t < 5.4) return 0;
      if (t < 8.8) return tip(t - 5.4);
      if (t < 10.0) { const a0 = tip(3.4); return a0 + (14 - a0) * ease((t - 8.8) / 1.2); }
      const u = t - 10.0; return 11 + 3 * Math.exp(-2 * u) * Math.cos(4 * u);
    }
    function him(t) {                             // where he is: yaw (0 front, 1 away), roll, hop (cm), face
      if (t < 2.0) return [0, 8, 0, t >= 1.5 && t < 1.65 ? 'blink' : 'look_ur'];
      if (t < 3.4) return [0, 8 * (1 - ease((t - 2.0) / 0.6)), 0.35 * Math.abs(Math.sin((t - 2.0) * 9)), 'focus_ur'];
      if (t < 4.4) return [0, 0, 0.6 * Math.abs(Math.sin((t - 3.4) * Math.PI * 2)), 'happy'];
      if (t < 7.2) return [ease((t - 4.4) / 0.6), 0, 0, t >= 6.2 && t < 6.35 ? 'blink' : 'happy'];
      if (t < 7.8) return [1 - ease((t - 7.2) / 0.5), 0, 0, 'look_ur'];
      if (t < 8.4) return [0, 0, 0.5 * Math.sin(Math.min(1, (t - 7.8) / 0.25) * Math.PI), 'shock'];
      if (t < 8.8) return [0, -3, 0, 'sad'];
      if (t < 10.0) return [0, 0, 0.35 * Math.abs(Math.sin((t - 8.8) * 9)), t >= 9.7 ? 'shock' : 'focus_ur'];
      if (t < 10.8) return [0, 0, 0, 'sad'];
      return [0, 8 * ease((t - 10.8) / 0.8), 0, 'look_ur'];
    }
    let swing = null;                             // a tap: a swing on top of whatever it is doing
    hit.addEventListener('pointerdown', e => { e.preventDefault(); swing = { at: performance.now(), amp: (Math.random() < 0.5 ? -1 : 1) * 12 }; });
    const cmPx = () => host.clientWidth / j.cm;
    function frame(t, now) {
      let a = angle(t), [turn, roll, hop, f] = him(t);
      if (swing) {
        const u = (now - swing.at) / 1000;
        if (u > 4) swing = null;
        else { a += swing.amp * Math.exp(-1.3 * u) * Math.sin(5 * u); if (u < 1.2) f = u < 0.7 ? 'shock' : 'sad'; }
      }
      win.style.transform = `rotate(${a.toFixed(2)}deg)`;
      body.style.transform = `translateY(${(-hop * cmPx()).toFixed(1)}px) rotate(${roll.toFixed(2)}deg)`;
      foot.style.opacity = (1 - Math.min(0.6, hop)).toFixed(2); foot.style.transform = `scale(${(1 - hop * 0.25).toFixed(3)})`;
      views.front.lay.style.opacity = (1 - turn).toFixed(2); views.away.lay.style.opacity = turn.toFixed(2);
      paint('front', f); paint('away', f);
    }
    if (still) { frame(0, 0); hit.remove(); return; }
    let raf = 0, t0 = 0, on = false;
    const tick = now => { if (!t0) t0 = now; frame(((now - t0) / 1000) % 12, now); raf = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(tick); }
      else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
    }).observe(host);
    frame(0, 0);
  }

  // ---- a film on a page (video data-ws-film): plays while on screen
  for (const v of document.querySelectorAll('video[data-ws-film]')) {
    if (still) continue;                       // the first frame (the poster) stays
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
  }
})();
