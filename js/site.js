/* The page: menu, answer panel, ask bar and the rotating job titles. */
import { $, still, now, talk, think, skipIntro, replayIntro } from './shared.js?v=__V__';
import { askAI, nearest } from './ask-ai.js?v=__V__';
import { timeline } from './timeline.js?v=__V__';
import './projects.js?v=__V__';

const VIEWS = ['who-i-am', 'how-i-work', 'where-ive-been', 'what-ive-done', 'what-i-use', 'get-in-touch'];
const panel = $('panel');
let turn = 0; // goes up with every new question or section, so a late answer can tell it is out of date

const clearHash = () => history.replaceState(null, '', location.pathname + location.search);

/* ═════════ Panel and menu ═════════ */
function openPanel() {
  skipIntro();
  document.body.classList.add('talk');
  panel.hidden = false;
}
function closePanel() {
  turn++;
  think(false); // leaving a question he was still pondering
  document.body.classList.remove('talk', 'journey');
  panel.hidden = true;
  panel.textContent = '';
  $('tips').hidden = false;
  markMenu();
}
function markMenu(id) {
  document.querySelectorAll('nav a').forEach(a =>
    a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
// Show one of the written <template> sections, with an optional line above it
function section(id, lead) {
  const box = document.createElement('div');
  box.className = 'in';
  if (lead) { const p = document.createElement('p'); p.textContent = lead; box.append(p); }
  box.append($('t-' + id).content.cloneNode(true));
  panel.replaceChildren(box);
  talk(1.8);
  const reel = box.querySelector('.reel');
  document.body.classList.toggle('journey', !!reel);
  if (reel) timeline(reel);
}
function route() {
  const id = location.hash.slice(1);
  if (VIEWS.includes(id)) { turn++; think(false); openPanel(); markMenu(id); $('tips').hidden = true; section(id); }
  else if (!id) closePanel();
}
addEventListener('hashchange', route);
// Clicking the open section again closes it and returns home
document.querySelector('nav').addEventListener('click', e => {
  const a = e.target.closest('a');
  if (!a?.hasAttribute('aria-current')) return;
  e.preventDefault();
  history.pushState(null, '', location.pathname + location.search);
  closePanel();
  scrollTo(0, 0);
});

/* ═════════ Ask bar ═════════ */
// Let him think for a moment even when the answer is instant
const pause = since => new Promise(done => setTimeout(done, Math.max(0, 1400 - (now() - since) * 1000)));

async function ask(q) {
  q = q.trim();
  if (!q) return;
  const me = ++turn;
  if (location.hash) clearHash();
  openPanel();
  document.body.classList.remove('journey');
  markMenu();
  $('tips').hidden = true;
  $('q').value = '';
  const box = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
  box.className = 'in';
  h.textContent = q;
  p.textContent = 'Let me think…';
  box.append(h, p);
  panel.replaceChildren(box);
  think(true, 1.2);
  const asked = now();

  // No answer from the AI: show the closest written section instead
  const fallBack = async lead => {
    await pause(asked);
    if (me !== turn) return;
    think(false);
    section(nearest(q), lead);
  };
  try {
    const answer = await askAI(q, text => {
      if (me === turn) { think(false); p.textContent = text; talk(.5); }
    });
    if (me !== turn) return;
    if (answer === null) await fallBack("The AI isn't connected in this view, so here's the closest thing I've written.");
  } catch (err) {
    if (me !== turn) return;
    if (err?.code === 'rate_limited') {
      think(false);
      p.textContent = "You've asked a lot of questions this hour. Try again later, or email me.";
    } else await fallBack("I couldn't reach the AI just now, so here's the closest thing I've written.");
  }
}
$('ask').addEventListener('submit', e => { e.preventDefault(); ask($('q').value); });
$('tips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });

/* ═════════ Footer and job titles ═════════ */
$('replay').hidden = still;
$('replay').onclick = () => { closePanel(); if (location.hash) clearHash(); replayIntro(); scrollTo(0, 0); };

const roles = [...$('roles').children];
let role = 0;
setInterval(() => {
  const old = roles[role];
  old.classList.replace('cur', 'out');
  setTimeout(() => old.classList.remove('out'), 600);
  role = (role + 1) % roles.length;
  roles[role].classList.add('cur');
}, 2800);

if (location.hash) route();
