/* Hearts on animations: <button class="heart" data-heart="ANIM_ID" hidden>
   anywhere on a page, after assets/hub.js. A count and nothing else - no
   comments, no names. They show only when the Hub's server is switched on
   (assets/hub.json); giving one needs a Geedo account.                     */
(() => {
'use strict';
const H = window.GeedoHub;
if (!H) return;
async function fill(root = document) {
  await H.ready;
  if (!H.on()) return;
  const btns = [...root.querySelectorAll('[data-heart]')];
  const ids = [...new Set(btns.map(b => b.dataset.heart))].slice(0, 60);
  if (!ids.length) return;
  let got;
  try { got = await H.hearts(ids); } catch (e) { return; }
  const mine = new Set(got.mine || []);
  for (const b of btns) {
    const id = b.dataset.heart;
    const set = (n, on) => { b.innerHTML = `<span class="h" aria-hidden="true">♥</span> ${n}`; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
                             b.setAttribute('aria-label', `${n} heart${n === 1 ? '' : 's'}${on ? ', one of them yours' : ''}`); };
    set(got.hearts[id] || 0, mine.has(id));
    b.hidden = false;
    b.onclick = async e => {
      e.preventDefault(); e.stopPropagation();
      if (!H.who()) { say(b, 'Sign in (in the Studio or on the Packs page) to give hearts.'); return; }
      const on = !b.classList.contains('on');
      try { const r = await H.heart(id, on); set(r.hearts, r.on); } catch (x) { say(b, H.say(x)); }
    };
  }
}
function say(b, t) {
  let s = b.nextElementSibling;
  if (!s || !s.classList.contains('heart-say')) { s = document.createElement('span'); s.className = 'heart-say'; b.after(s); }
  s.textContent = t;
}
window.GeedoHearts = { fill };
fill();
})();
