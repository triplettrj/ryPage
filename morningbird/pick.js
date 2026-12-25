/* Pick what you use. Tapping a system lights it up and sends its light into the bird (thread.js flies it, world.js glows);
   tapping again brings it back. What is picked becomes a list to copy, or to send by email (OFFER.sendTo in content.js). */
{
const $ = id => document.getElementById(id), box = $('systems');
const notes = [...$('how').children];      // what to do next: with nothing picked, and with a list
const picked = () => [...box.children].filter(li => li.classList.contains('on')).map(li => { const which = li.querySelector('input')?.value.trim(); return li.dataset.name + (which ? ` (${which})` : ''); });
const message = () => `Hello Ryan, my business uses: ${picked().join(', ')}.\nWhat my business does: \nWho should have a view: `;
function update() {
  const all = picked(); $('list').textContent = all.length ? all.join(', ') : 'Nothing picked yet.'; $('copy').disabled = !all.length;
  const note = notes[all.length ? 1 : 0]; if (note.parentNode !== $('how') || note.hidden) { for (const n of notes) n.hidden = n !== note; $('how').replaceChildren(...notes); }
  const send = $('sendList'); if (send) { send.hidden = !all.length; $('contact').hidden = !!all.length; send.href = OFFER.sendTo(message()); }
}
function add(name, own, exact = own) {      // own: typed in by the visitor; exact: the name already says which software it is
  const li = document.createElement('li'), b = document.createElement('button'); li.dataset.name = name;
  b.type = 'button'; b.textContent = name; b.setAttribute('aria-pressed', 'false'); li.append(b); box.append(li);
  b.onclick = () => {
    const on = li.classList.toggle('on'); b.setAttribute('aria-pressed', on);
    document.dispatchEvent(new CustomEvent('pick', { detail: { from: b, on } }));
    if (!on && own) { (li.previousElementSibling ?? li).querySelector('button').focus(); li.remove(); }
    else if (on && !exact) { const which = document.createElement('input'); which.type = 'text'; which.maxLength = 40; which.autocomplete = 'off'; which.placeholder = 'Which one?'; which.setAttribute('aria-label', `Which ${name} do you use? You can leave this empty.`); which.oninput = update; li.append(which); }
    else li.querySelector('input')?.remove();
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
  $('how').textContent = done ? `Copied. Paste it into LINE or an email to ${OFFER.email}, and add what your business does and who should have a view.` : `Your browser didn’t allow copying. Select the list above and send it to ${OFFER.email}.`;
};
if (OFFER.sendTo) { const a = document.createElement('a'); a.className = 'btn'; a.id = 'sendList'; a.textContent = 'Send my list'; $('copy').before(a); $('copy').classList.add('line', 'light'); }
update();
}
