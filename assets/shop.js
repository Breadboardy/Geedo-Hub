/* The shop on the packs page: get a pack's code from the Hub's server.

   For now it is a TEST shop: no money is taken, and nothing here asks for
   any. The server hands over one code a pack an account, from the codes
   Callum has put in it. With no server (assets/hub.json empty) the packs
   page says the shop is not open yet, and redeeming works as before.

   A product on the page is <article class="product" data-pack="sports">.
   The page needs: #shop-note (a line about the shop), #my-codes (your
   codes), and assets/hub.js before this file.                              */
(() => {
'use strict';
const H = window.GeedoHub;
if (!H) return;
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const packName = id => { const a = document.querySelector(`.product[data-pack="${CSS.escape(id)}"] h3`); return a ? a.textContent.trim() : id; };
const when = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const redeemHref = code => 'unlock.html#code=' + encodeURIComponent(code);
const giftHref = (pack, code) => 'giftcard.html#' + new URLSearchParams({ pack: packName(pack), code }).toString();

// ---- the dialog --------------------------------------------------------------------
const dlg = document.createElement('dialog');
dlg.className = 'shop-dlg';
dlg.setAttribute('aria-labelledby', 'shop-dlg-title');
document.body.appendChild(dlg);
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function show(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); const f = $('input,button.go', dlg); if (f) f.focus(); }
const closeBtn = '<button class="btn plain x" type="button" data-close aria-label="Close">✕</button>';
dlg.addEventListener('click', e => { if (e.target.closest('[data-close]')) dlg.close(); });
const testLine = '<p class="small shop-test">Test shop: <b>no money is taken</b>. Ask a grown-up before you buy anything, always.</p>';

// Signed in, or not: the account step first.
function accountStep(then, mode = 'in', err = '') {
  show(`${closeBtn}
    <h2 class="h3" id="shop-dlg-title">${mode === 'in' ? 'Sign in to your Geedo account' : 'Make a Geedo account'}</h2>
    <p class="small mute">A maker name and a password - the same account as the Studio. No email, no real name.</p>
    <form class="shop-form" novalidate>
      <label>Maker name <input class="field" name="name" autocomplete="username" maxlength="20" required></label>
      <label>Password <input class="field" name="pw" type="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" minlength="8" required></label>
      ${mode === 'up' ? '<p class="small mute">Pick a name that is not your real one. At least 8 letters for the password.</p>' : ''}
      <p class="small shop-err" role="alert">${esc(err)}</p>
      <div class="row"><button class="btn primary go" type="submit">${mode === 'in' ? 'Sign in' : 'Make my account'}</button>
        <button class="btn plain" type="button" data-other>${mode === 'in' ? 'New here? Make an account' : 'I have an account'}</button></div>
    </form>`);
  $('[data-other]', dlg).onclick = () => accountStep(then, mode === 'in' ? 'up' : 'in');
  $('form', dlg).onsubmit = async e => {
    e.preventDefault();
    const f = e.target, name = f.name.value, pw = f.pw.value, go = $('.go', dlg);
    if (!H.goodName(name)) { $('.shop-err', dlg).textContent = H.say({ code: 'name-bad' }); return; }
    if (pw.length < 8) { $('.shop-err', dlg).textContent = 'At least 8 letters for the password.'; return; }
    go.disabled = true; go.textContent = mode === 'in' ? 'Signing in…' : 'Making it…';
    try {
      if (mode === 'in') { await H.login(name, pw); then(); }
      else { const r = await H.signup(name, pw); recoveryStep(r.recovery, then); }
    } catch (x) { accountStep(then, mode, H.say(x)); }
  };
}

// A new account's recovery code: shown once, and it is the only way back in.
function recoveryStep(code, then) {
  show(`<h2 class="h3" id="shop-dlg-title">Keep this code safe</h2>
    <p class="small">If you ever forget your password, this code is the only way back into your account. Write it down, or ask a grown-up to keep it.</p>
    <p class="shop-code">${esc(code)}</p>
    <div class="row"><button class="btn primary go" type="button">I have written it down</button></div>`);
  $('.go', dlg).onclick = then;
}

function buyStep(pack) {
  if (!H.who()) return accountStep(() => buyStep(pack));
  show(`${closeBtn}
    <h2 class="h3" id="shop-dlg-title">${esc(packName(pack))}</h2>
    <p class="small mute">Signed in as ${esc(H.who().name)}. You get a code: type it on the Redeem page, or into Geedo's setup page, and the pack opens on your Geedo.</p>
    <p class="shop-price"><b>Free</b> <span class="small mute">while the shop is a test</span></p>
    ${testLine}
    <p class="small shop-err" role="alert"></p>
    <div class="row"><button class="btn primary go" type="button">Get my code</button></div>`);
  $('.go', dlg).onclick = async () => {
    const go = $('.go', dlg);
    go.disabled = true; go.textContent = 'Getting it…';
    try { const r = await H.order(pack); doneStep(r.order, r.again); refresh(); }
    catch (x) { if (x.code === 'sign-in') return accountStep(() => buyStep(pack)); $('.shop-err', dlg).textContent = H.say(x); go.disabled = false; go.textContent = 'Try again'; }
  };
}

function doneStep(o, again) {
  show(`${closeBtn}
    <h2 class="h3" id="shop-dlg-title">${again ? 'You already have this one' : 'Here is your code'}</h2>
    <p class="small mute">${esc(packName(o.pack))}. It is kept under Your codes on this page too.</p>
    <p class="shop-code">${esc(o.code)}</p>
    <div class="row">
      <a class="btn primary" href="${redeemHref(o.code)}">Redeem it now</a>
      <button class="btn" type="button" data-copy>Copy</button>
      <a class="btn plain" href="${giftHref(o.pack, o.code)}" target="_blank" rel="noopener">Print it as a gift card</a>
    </div>`);
  $('[data-copy]', dlg).onclick = async e => { try { await navigator.clipboard.writeText(o.code); e.target.textContent = 'Copied'; } catch (x) { e.target.textContent = 'Select it above'; } };
}

// ---- the page --------------------------------------------------------------------
const note = $('#shop-note'), mine = $('#my-codes');
let stock = null;

async function refresh() {
  if (!mine) return;
  const who = H.who();
  if (!H.on() || !stock || stock.mode !== 'test') { mine.hidden = true; return; }
  mine.hidden = false;
  if (!who) {
    mine.innerHTML = `<h2 class="h3">Your codes</h2><p class="small mute">Sign in to see the codes you have had from the shop.</p>
      <button class="btn" type="button" data-signin>Sign in</button>`;
    $('[data-signin]', mine).onclick = () => accountStep(() => { dlg.close(); refresh(); });
    return;
  }
  let list = [];
  try { list = await H.orders(); } catch (x) { mine.innerHTML = `<h2 class="h3">Your codes</h2><p class="small">${esc(H.say(x))}</p>`; return; }
  mine.innerHTML = `<div class="rowb"><h2 class="h3">Your codes</h2><span class="small mute">${esc(who.name)} · <button class="btn plain" type="button" data-out>Sign out</button></span></div>` +
    (list.length ? `<ul class="codes">${list.map(o => `<li><span><b>${esc(packName(o.pack))}</b><br><span class="small mute">${when(o.at)}${o.paid === 'test' ? ' · test, free' : ''}</span></span>
        <code>${esc(o.code)}</code><span class="row"><a class="btn plain" href="${redeemHref(o.code)}">Redeem</a>
        <a class="btn plain" href="${giftHref(o.pack, o.code)}" target="_blank" rel="noopener">Gift card</a></span></li>`).join('')}</ul>`
     : '<p class="small mute">None yet.</p>');
  $('[data-out]', mine).onclick = async () => { await H.logout(); refresh(); };
}

(async () => {
  await H.ready;
  if (!H.on()) { if (note) note.textContent = 'The shop opens soon. Until then, a pack opens with a code you have been given.'; return; }
  try { stock = await H.shop(); } catch (x) { if (note) note.textContent = H.say(x); return; }
  const open = stock.mode === 'test';
  if (note) note.innerHTML = open ? 'Test shop: <b>no money is taken</b> - every pack is free while we try it out. Ask a grown-up before you buy anything, always.'
                                  : 'The shop is closed for now. A pack still opens with a code you have been given.';
  const have = new Map(stock.packs.map(p => [p.pack, p.in_stock]));
  for (const card of document.querySelectorAll('.product[data-pack]')) {
    const id = card.dataset.pack, row = $('.rowb', card);
    if (!open || !have.has(id) || !row) continue;
    const el = document.createElement(have.get(id) ? 'button' : 'span');
    if (have.get(id)) { el.className = 'btn primary'; el.type = 'button'; el.textContent = 'Get it'; el.onclick = () => buyStep(id); }
    else { el.className = 'chip'; el.textContent = 'Sold out'; }
    const chip = $('.chip', row);                    // "With code": the button says it now
    if (chip) chip.replaceWith(el); else row.prepend(el);
  }
  H.changed(refresh);
  refresh();
})();
})();
