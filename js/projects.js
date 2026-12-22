/* What I've done: open a project "app". Its page zooms out of the icon and shrinks back into it on close. */
import { $, still } from './shared.js?v=__V__';
import { PROJECTS } from './projects-data.js?v=__V__';

const STEP_NAMES = { problem: 'The problem', philosophy: 'The principle', solution: 'The solution' };
const dlg = $('appsheet'),
  card = dlg.querySelector('.as-card');
let from = null;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fromIcon = btn => {
  const r = btn.querySelector('.appicon').getBoundingClientRect();
  card.style.setProperty('--fx', `calc(-50% + ${r.left + r.width / 2 - innerWidth / 2}px)`);
  card.style.setProperty('--fy', `calc(-50% + ${r.top + r.height / 2 - innerHeight / 2}px)`);
};
function openApp(btn) {
  const p = PROJECTS[btn.dataset.id];
  if (!p) return;
  from = btn;
  const ic = $('as-icon');
  ic.style.background = p.bg;
  ic.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p.svg}</svg>`;
  $('as-title').textContent = p.title;
  $('as-meta').textContent = `${p.when} · ${p.role}`;
  $('as-img').src = p.img;
  $('as-img').alt = p.title + ' interface';
  $('as-blurb').textContent = p.blurb;
  $('as-pages').innerHTML = p.pages
    .map(g => {
      const res = g.t === 'The result';
      return `<section class="as-step"><b>${res ? 'The result' : STEP_NAMES[g.k] || ''}</b>${res ? '' : `<h3>${esc(g.t)}</h3>`}<p>${esc(g.x)}</p></section>`;
    })
    .join('');
  dlg.querySelector('.as-body').scrollTop = 0;
  card.style.transition = 'none';
  fromIcon(btn);
  dlg.showModal();
  card.offsetWidth;
  card.style.transition = '';
  requestAnimationFrame(() => dlg.classList.add('in'));
}
function closeApp() {
  if (!dlg.open || !dlg.classList.contains('in')) return;
  if (from && from.isConnected) fromIcon(from);
  dlg.classList.remove('in');
  setTimeout(
    () => {
      dlg.close();
      from?.focus?.();
    },
    still ? 200 : 420,
  );
}
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button.app');
  if (b) openApp(b);
});
dlg.querySelector('.as-x').onclick = closeApp;
dlg.addEventListener('cancel', e => {
  e.preventDefault();
  closeApp();
});
dlg.addEventListener('click', e => {
  if (e.target === dlg) closeApp();
});
