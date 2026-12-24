/* Pick what you use. Tapping a system lights it up and sends its light into the bird (thread.js flies it, world.js glows);
   tapping again brings it back. A tap never changes a button's size, so nothing on the page moves: which software it is gets
   typed in one field beside "Your list", for the system tapped last, or for one tapped in the list. What is picked becomes a list to copy, or to send once OFFER.sendTo in content.js says where. */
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
const message = () => `Hello Ryan, my business uses: ${picked().join(', ')}.\nWhat my business does: \nWho should have a view: `;
function update() {
  const all = chosen(); $('list').replaceChildren(...all.length ? all.flatMap((li, i) => {
    let item = words(li); if ('ask' in li.dataset) { const b = document.createElement('button'); b.type = 'button'; b.textContent = item; b.onclick = () => { ask(li); which.focus(); }; item = b; }
    return i ? [', ', item] : [item];
  }) : ['Nothing picked yet.']); $('copy').disabled = !all.length;
  const send = $('sendList'); if (send) { send.hidden = !all.length; send.href = OFFER.sendTo(message()); }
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
$('copy').onclick = async () => {
  let done = true;
  try { await navigator.clipboard.writeText(message()); }
  catch { const t = document.createElement('textarea'); t.value = message(); t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select(); done = document.execCommand('copy'); t.remove(); $('copy').focus(); }
  $('how').textContent = done ? 'Copied. Paste it into your message to Ryan, and add what your business does and who should have a view.' : 'Your browser didn’t allow copying. Select the list above and copy it by hand.';
};
if (OFFER.sendTo) { const a = document.createElement('a'); a.className = 'btn'; a.id = 'sendList'; a.textContent = 'Send my list'; $('copy').before(a); $('copy').classList.add('line', 'light'); }
update();
}
