/* Geedo's workshop: the 3D scenery round the pages (pictures in assets/workshop/).
   - Every page ends on the workbench: one picture, wider than any screen, its middle in view.
     At the little table there, three Geedos in detective hats are having a secret meeting,
     until they notice you: then they dash off the bench, and the table stays empty for the
     rest of the visit, however far you scroll away and back (loading the page again brings
     them back).
   - The room at the top of the home and sign-up pages: his own eyes are laid onto his screen.
   - A film marked data-ws-film plays while it is on screen.
   Pictures only: nothing here can be clicked or read out. With reduced motion, nothing moves. */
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
    const img = room.querySelector('img'), glass = room.querySelector('.glass'), seen = {};
    const get = n => seen[n] || (seen[n] = fetch(W + n + '.json').then(r => r.json()));
    const place = () => {
      const n = /room_tall/.test(img.currentSrc || img.src) ? 'room_tall' : 'room_wide';
      get(n).then(j => {
        const s = img.clientWidth / j.w;
        if (s && glass) glass.style.transform = homography(128, 64, j.screen.map(([x, y]) => [x * s, y * s]));
      }).catch(() => {});
    };
    img.addEventListener('load', place);
    if (window.ResizeObserver) new ResizeObserver(place).observe(img); else addEventListener('resize', place);
    place();
  }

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

  // ---- a film on a page (video data-ws-film): plays while on screen
  for (const v of document.querySelectorAll('video[data-ws-film]')) {
    if (still) continue;                       // the first frame (the poster) stays
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
  }
})();
