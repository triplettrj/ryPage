/* Pick what you use. Tapping a system lights it up and sends its light into the bird (thread.js flies it, world.js glows);
   tapping again brings it back. A tap never changes a button's size, so nothing on the page moves: which software it is gets
   typed in one field beside "Your list", for the system tapped last, or for one tapped in the list. What is picked becomes an email to OFFER.email in content.js. */
{
const $ = id => document.getElementById(id), box = $('systems');
const which = $('which'), chosen = () => [...box.children].filter(li => li.classList.contains('on')), words = li => { const said = li.dataset.which?.trim(); return li.dataset.name + (said ? ` (${said})` : ''); };
const picked = () => chosen().map(words);
let asking = null;      // the system the field is about
function ask(li) {
  asking = li; which.hidden = !li; if (!li) return;
  const name = li.dataset.name, said = name === 'POS' ? name : name.toLowerCase();
  which.value = li.dataset.which ?? ''; which.placeholder = `Which ${said} system?`; which.setAttribute('aria-label', `Which ${said} system do you use? You can leave this empty.`);
}
which.oninput = () => { if (asking) asking.dataset.which = which.value; update(); };
const message = () => `Hello Ryan, I’d like to try MorningBird.\nMy business uses: ${picked().join(', ')}\nWhat my business does: \nWho should have a view: `;
function update() {
  const all = chosen(); $('list').replaceChildren(...all.length ? all.flatMap((li, i) => {
    let item = words(li); if ('ask' in li.dataset) { const b = document.createElement('button'); b.type = 'button'; b.textContent = item; b.onclick = () => { ask(li); which.focus(); }; item = b; }
    return i ? [', ', item] : [item];
  }) : ['Nothing picked yet.']);
  $('contact').href = `mailto:${OFFER.email}?subject=${encodeURIComponent('MorningBird free month')}&body=${encodeURIComponent(message().replaceAll('\n', '\r\n'))}`;
}
function add(name, own, exact = own) {      // own: typed in by the visitor; exact: the name already says which software it is
  const li = document.createElement('li'), b = document.createElement('button'); li.dataset.name = name; if (!exact) li.dataset.ask = '';
  b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', 'false'); li.append(b); box.append(li);
  b.onclick = () => {
    const on = li.classList.toggle('on'); b.setAttribute('aria-pressed', on);
    document.dispatchEvent(new CustomEvent('pick', { detail: { from: b, on } }));
    if (!on && own) { (li.previousElementSibling ?? li).querySelector('button').focus(); li.remove(); }
    if (on && !exact) ask(li); else if (!on && asking === li) ask(chosen().findLast(e => 'ask' in e.dataset) ?? null);
    update();
  };
  return b;
}
for (const name of PICKS) add(name, false, ['Shopee', 'Lazada'].includes(name));
$('other').onsubmit = e => {
  e.preventDefault(); const name = $('another').value.trim(); if (!name) { $('another').focus(); return; }
  const same = [...box.children].find(li => li.dataset.name.toLowerCase() === name.toLowerCase());
  if (!same) add(name, true).click(); else if (!same.classList.contains('on')) same.querySelector('button').click();
  $('another').value = '';
};
/* One tap does it all: the email is already written (see update), and the list is copied too, for when no email app opens or for LINE */
const copy = async () => {      // the old way first: it is done at once, before the email app takes over
  const t = document.createElement('textarea'), at = document.activeElement; t.value = message(); t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.select();
  let done = false; try { done = document.execCommand('copy'); } catch {} t.remove(); at?.focus({ preventScroll: true });
  if (!done) try { await navigator.clipboard.writeText(message()); done = true; } catch {}
  return done;
};
for (const [id, done, not] of [
  ['contact', `Your email is ready to send. If no email opened, your list is copied, so you can paste it into an email to ${OFFER.email}.`, `Your email is ready to send. If no email opened, write to ${OFFER.email} with the list above.`],
  ['chat', 'Your list is copied. Paste it into the LINE chat.', 'Type the list above into the LINE chat.'],
]) $(id).addEventListener('click', async () => { if ($('another').value.trim()) $('other').requestSubmit(); if (chosen().length) $('how').textContent = await copy() ? done : not; });
update();
}
