/* The avatar: intro, head turn, moods, speech bubble and idle life.

   To keep phones cool, the drawing loop has three gears:
     busy     every screen refresh: the intro, head turns, talking, thinking, following a pointer
     idle     about 30 pictures a second: just breathing
     resting  stopped: nobody has touched the page for REST_AFTER seconds, or he is scrolled out of view
   Any touch, mouse move or key press, and anything the page asks of him, wakes him again. */
import { $, still, now, clamp, mix, avatar, INTRO_END, talk, skipIntro, replayIntro } from './shared.js?v=__V__';
import { FACE_TURN as TURN } from './face-data.js?v=__V__';

const REST_AFTER = 20, IDLE_GAP = .03; // seconds

/* ═════════ Writing to the page ═════════
   Every write goes through attr() or css(), which skip values that haven't changed. */
const nodes = {}, written = new Map();
const node = id => nodes[id] ??= $(id);
function changed(el, key, v) {
  let seen = written.get(el);
  if (!seen) written.set(el, seen = {});
  return seen[key] !== v && (seen[key] = v, true);
}
const attr = (el, k, v) => { if (changed(el, k, v)) el.setAttribute(k, v); };
const css = (el, k, v) => { if (changed(el, 'css-' + k, v)) el.style[k] = v; };
const move = (id, v) => attr(node(id), 'transform', v);
const shape = (id, d) => attr(node(id), 'd', d);
const show = (id, on) => css(node(id), 'display', on ? '' : 'none');
const fade = (id, o) => css(node(id), 'opacity', r3(o));
const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000;

/* ═════════ Intro ═════════
   pose(t) works out the whole picture for any second t of the intro,
   like a flip-book page number. Change the times here to retime it. */
const HID = 800, PEEK = 254;
const HOME = { L: [330.1, 779.2], R: [677.3, 771.2] }; // where each hand grips the rim
const out = x => 1 - (1 - x) ** 3, inout = x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
const back = x => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const seg = (t, a, b, ease = inout) => ease(clamp((t - a) / (b - a)));
const thud = (t, a, amp) => t < a ? 0 : amp * Math.exp(-(t - a) * 9) * Math.sin((t - a) * 24);

function rise(t) { // how far below his final spot the character is
  if (t < 2.75) return HID;
  let d = mix(HID, PEEK, seg(t, 2.75, 3.35, back));
  d = mix(d, PEEK + 18, seg(t, 4.02, 4.18));
  d = mix(d, 120, seg(t, 4.15, 4.6, out));
  d = mix(d, 165, seg(t, 4.6, 4.8));
  d = mix(d, -26, seg(t, 4.85, 5.3, out));
  return mix(d, 0, seg(t, 5.3, 5.65));
}
function hand(t, s) { // s = -1 left, 1 right
  const t0 = s < 0 ? 1.45 : 1.8, [hx, hy] = HOME[s < 0 ? 'L' : 'R'];
  if (t >= t0 + .75) return { open: false, x: hx, y: hy, r: 0, sc: 1 + thud(t, t0 + .75, .28) }; // gripping
  // reach up, feel around, slap down
  const k = seg(t, t0, t0 + .4, back), d = seg(t, t0 + .6, t0 + .75, x => x * x);
  const w = Math.sin((t - t0) * 17) * seg(t, t0 + .3, t0 + .4) * (1 - seg(t, t0 + .58, t0 + .75));
  return { open: true, x: mix(mix(hx + s * 10, hx, k), hx, d) + w * 9, y: mix(mix(1010, 690, k), hy - 10, d), r: w * 9 + s * 6 };
}
function pose(t) {
  const slaps = thud(t, 2.2, 12) + thud(t, 2.55, 12) + thud(t, 4.2, 9) + thud(t, 4.9, 12);
  return {
    t,
    port: { o: seg(t, 0, 1.1, x => x), y: mix(70, 0, seg(t, 0, 1.5, out)) + slaps, s: mix(.93, 1, seg(t, 0, 1.5, out)) },
    d: rise(t), L: hand(t, -1), R: hand(t, 1),
    tilt: t < 2.75 ? 0 : thud(t, 3.3, 5) + mix(0, -5, seg(t, 4.15, 4.35)) + mix(0, 9, seg(t, 4.75, 4.95)) + mix(0, -4, seg(t, 5.25, 5.6))
      + Math.sin((t - 5.75) * 6.5) * 2.5 * seg(t, 5.75, 6) * (1 - seg(t, 6.9, 7.2)),
    strain: t > 4.1 && t < 5.12,
    turn: 3 + mix(0, -3, seg(t, 3.3, 3.48)) + mix(0, 6, seg(t, 3.56, 3.78)) + mix(0, -3, seg(t, 3.84, 4.02)), // look left, look right, face front before the strain
    brow: t > 5.12 ? thud(t, 5.15, -11) : 0,
    bar: seg(t, 2.75, 3.7, out), hi: seg(t, 5.2, 5.75, out), tips: seg(t, 5.6, 6.2, out),
  };
}

/* ═════════ Head turn ═════════
   TURN holds the same outline points drawn from seven angles (0 far left, 3 front, 6 far right).
   face(v) slides every point between the two nearest angles, so 3.5 is halfway from front to slight right. */
const SHAPES = ['sil', 'skin', 'hl', 'dl', 'dr', 'nose', 'bl', 'br', 'mouth', 'teeth', 'tongue'];
const eyes = [['eyeL', 0], ['eyeR', 8]].map(([id, from]) => ({ from, parts: [...$(id).children] }));
let shown = -1, side = 'a', eyeAt, mouthX, mouthTop;

const path = p => { let d = 'M'; for (const n of p) d += n.toFixed(1) + ' '; return d + 'Z'; };
function between(angles, v) {
  const i = Math.min(angles.length - 2, Math.floor(v)), k = v - i, next = angles[i + 1];
  return k ? angles[i].map((x, j) => x + (next[j] - x) * k) : angles[i];
}
function gradientY(id, y1, y2) {
  const g = node(id);
  attr(g, 'x1', 0); attr(g, 'x2', 0); attr(g, 'y1', y1); attr(g, 'y2', y2);
}
function face(v) {
  v = Math.max(0, Math.min(6, v));
  if (Math.abs(v - shown) < .0015) return;
  shown = v;
  const m = between(TURN.mouth, v);
  for (const n of SHAPES) {
    const d = path(n === 'mouth' ? m : between(TURN[n], v));
    shape('m-' + n, d);
    if (n === 'skin') shape('m-clip', d);
  }
  for (const s of ['l', 'r']) { // faded sides of the haircut
    const q = between(TURN['f' + s], v).map(x => +x.toFixed(1)), edge = s === 'l' ? 150 : 850, c = `M${q[0]} ${q[1]}C${q.slice(2, 8)}`;
    shape(`f-${s}2`, `${c}L${q[8]} ${q[9]}C${q.slice(10, 16)}L${edge} ${q[15] + 9}V${q[1] - 26}H${q[0]}Z`);
    shape(`f-${s}1`, `${c}C${q.slice(16, 22)}L${edge} ${q[21]}V${q[1] - 26}H${q[0]}Z`);
    gradientY(`g${s}1`, q[1] + 2, q[21]);
    gradientY(`g${s}2`, q[7] - 2, q[15]);
  }
  // Expressions: the closed smile (sm) has all seven angles. The thinking face comes in two sets that share the
  // front, so the raised eyebrow is always the far one (ta for turns to the left, tb for turns to the right)
  shape('m-sm', path(between(TURN.sm, v)));
  if (v < 2.97) side = 'a'; else if (v > 3.03) side = 'b';
  const tv = side === 'a' ? Math.min(v, 3) : Math.max(v, 3) - 3;
  shape('m-tm', path(between(TURN[`t${side}mouth`], tv)));
  shape('m-tbl', path(between(TURN[`t${side}bl`], tv)));
  shape('m-tbr', path(between(TURN[`t${side}br`], tv)));
  // Neck join: the front views have none, so the turned view's patch fades in only in the last moment of the turn (no sliding)
  let j, jo = 1;
  if (v > 3 && v < 4) { j = TURN.join[4]; jo = clamp((v - 3.88) / .12); }
  else if (v > 1 && v < 3) { j = TURN.join[1]; jo = clamp((1.12 - v) / .12); }
  else j = between(TURN.join, v);
  shape('m-join', 'M' + j.join(' ') + 'Z');
  fade('m-join', jo);
  // the far ear's orange accent is hidden once the head is turned all the way
  fade('m-dl', clamp(v / .7));
  fade('m-dr', clamp((6 - v) / .7));
  const h = between(TURN.shade, v);
  shape('m-shade', `M${h[0]} ${h[1]}Q${h.slice(2, 6).join(' ')}L${h.slice(6).join(' ')}Z`);

  eyeAt = between(TURN.eyes, v);
  for (const { from, parts } of eyes)
    parts.forEach((c, i) => ['cx', 'cy', 'rx', 'ry'].forEach((n, k) => attr(c, n, eyeAt[from + i * 4 + k])));
  let left = 1e9, right = -1e9;
  mouthTop = 1e9;
  for (let i = 0; i < m.length; i += 2) {
    left = Math.min(left, m[i]); right = Math.max(right, m[i]); mouthTop = Math.min(mouthTop, m[i + 1]);
  }
  mouthX = (left + right) / 2;
}

/* ═════════ Drawing one picture ═════════
   p is a pose() from the intro, live is what idle life adds on top. */
const armParts = [...$('arms').children];
function drawHands(p) {
  for (const [n, first] of [['L', 0], ['R', 5]]) {
    const h = p[n], [hx, hy] = HOME[n];
    for (let i = 0; i < 5; i++) css(armParts[first + i], 'display', h.open ? '' : 'none');
    show('open' + n, h.open);
    show('grip' + n, !h.open);
    if (h.open) move('open' + n, `translate(${r2(h.x)} ${r2(h.y)}) rotate(${r2(h.r)})`);
    else move('grip' + n, `translate(${hx} ${hy}) scale(${r3(h.sc)} ${r3(2 - h.sc)}) translate(${-hx} ${-hy})`);
  }
}
function drawPage(p) { // the ask bar, name and suggestions arrive with the intro
  const bar = node('ask'), hi = node('hi');
  css(bar, 'opacity', clamp(p.bar * 3));
  css(bar, 'clipPath', p.bar < 1 ? `inset(0 ${50 * (1 - p.bar)}% round 30px)` : '');
  css(bar, 'transform', p.bar < 1 ? `translateY(${18 * (1 - p.bar)}px)` : '');
  const hint = 'Ask me anything!'.slice(0, Math.round(seg(p.t, 3.2, 4.1, x => x) * 16));
  if (changed(node('q'), 'hint', hint)) node('q').placeholder = hint;
  css(hi, 'opacity', p.hi);
  css(hi, 'transform', p.hi < 1 ? `translateY(${12 * (1 - p.hi)}px)` : '');
  css(node('tips'), 'opacity', p.tips);
}
const REST_FACE = { o: 0, s: 1, k: 0 };
function draw(p, { breath = 0, turn = 3, gx = 0, gy = 0, blink = 0, nod = 0, mood = REST_FACE, lips = -1 } = {}) {
  face(turn);
  fade('port', p.port.o);
  move('port', `translate(500 ${r2(470 + p.port.y)}) scale(${r3(p.port.s)}) translate(-500 -470)`);
  const y = p.d + breath;
  move('torso', `translate(0 ${r2(Math.max(y, -2))})`);
  move('head', `translate(0 ${r2(y + breath * .8 + nod)}) rotate(${r2(p.tilt)} 500 640)`);
  drawHands(p);

  const lx = gx * 5, ly = gy * 7, open = Math.max(.13, 1 - blink), calm = !p.strain;
  move('eyeL', `translate(${r2(lx)} ${r2(ly + eyeAt[1])}) scale(1 ${r3(open)}) translate(0 ${-eyeAt[1]})`);
  move('eyeR', `translate(${r2(lx)} ${r2(ly + eyeAt[9])}) scale(1 ${r3(open)}) translate(0 ${-eyeAt[9]})`);
  for (const { parts } of eyes) css(parts[1], 'opacity', r3(clamp((open - .35) * 4)));
  move('m-nose', `translate(${r2(lx * .6)} ${r2(ly * .6)})`);
  show('eyes', calm); show('strain', !calm); show('grit', !calm);

  // Mood: o = open-mouth smile, s = closed smile, k = thinking. They cross-fade, so changes feel like a quick blink of expression.
  const talking = lips >= 0 && calm;
  show('smile', calm && !talking && mood.o > 0);
  show('m-sm', calm && mood.s > 0);
  show('think', calm && mood.k > 0);
  show('brows', calm && mood.k < 1);
  show('vis', talking);
  fade('smile', mood.o); fade('m-sm', mood.s); fade('think', mood.k); fade('brows', 1 - mood.k);
  if (talking) { // the far-left views use the right-turned mouths mirrored
    const set = turn > 4.2 || turn < 1.8 ? 'r' : 'f';
    for (const k of ['f', 'r']) for (let i = 0; i < 4; i++) show('v' + k + i, k === set && i === lips);
    fade('vis', mood.o);
    move('vis', `translate(${r2(mouthX + lx * .3)} ${r2(mouthTop + ly * .4)}) scale(${turn < 1.8 ? -1 : 1} 1)`);
  }
  const drift = `translate(${r2(lx * .3)} ${r2(ly * .4)})`, lift = `translate(0 ${r2(p.brow + ly * .7)})`;
  move('m-sm', drift); move('m-tm', drift);
  move('smile', `translate(0 ${r2(ly * .4)})`);
  move('brows', lift); move('tbrows', lift);
  drawPage(p);
}
// Pondering pose: dissolves in while someone types a question or the AI works on it, out when he starts answering
function drawPonder(amount, c) {
  show('ponder', amount > 0);
  fade('ponder', amount);
  fade('gripL', 1 - amount); fade('gripR', 1 - amount);
  if (!amount) return;
  move('pBrowL', `translate(0 ${r2(Math.sin(c * 2.3) * 4)}) rotate(${r2(Math.sin(c * 1.7) * 3)} 532 478)`); // brows bob out of step
  move('pBrowR', `translate(0 ${r2(Math.sin(c * 2.3 + 2.4) * 4)}) rotate(${r2(Math.sin(c * 1.9 + 1) * 3)} 600 445)`);
  move('pBody', `translate(${r2(Math.sin(c * .9) * 4)} ${r2(Math.sin(c * 1.8) * 2)}) rotate(${r2(Math.sin(c * 1.1) * 1.6)} 500 830)`);
}

/* ═════════ Idle life ═════════
   Breathing, blinking, eyes that follow the pointer, talking. */
const FRONT = { x: 0, y: 0 };
const pick = list => list[Math.random() * list.length | 0];
let clock = 0;                      // drives the breathing; stops with him, so he picks up where he left off
let last = 0, blinkAt = 0, held = null;
let aim = FRONT, aimAt = -99;       // where the visitor is pointing, and since when
let idle = { until: 0, ...FRONT };  // where he looks when left alone
let lip = { until: 0, shape: 2 };
let shine = 0, shineTo = 0, ponder = 0;
const eye = { x: 0, y: 0 }, head = { v: 3, speed: 0, to: 3 }, mood = { o: 1, s: 0, k: 0 };

// Glide part of the way to a target, and land on it once the difference is too small to see
const ease = (v, to, k) => Math.abs(to - v) < .002 ? to : v + (to - v) * k;

// Lip-sync without audio: hop between the drawn mouths at a speaking pace, closing briefly between "words"
function lipShape(n) {
  if (n > lip.until) {
    const gap = Math.random() < .16;
    lip = { until: n + (gap ? .16 : .07 + Math.random() * .07), shape: gap ? 0 : pick([1, 2, 2, 3, 3, 1, 2, 3]) };
  }
  return lip.shape;
}
function turnHead(want, n, dt, ready) {
  // Settle on one of the seven drawn angles, with a little stickiness so he doesn't dither
  if (!ready) head.to = 3;
  else if (Math.abs(want - head.to) > .65) {
    const next = Math.max(0, Math.min(6, Math.round(want)));
    if (next !== head.to && n > blinkAt) blinkAt = n;
    head.to = next;
  }
  head.speed += ((head.to - head.v) * 95 - head.speed * 17) * dt;
  head.v += head.speed * dt;
  if (Math.abs(head.to - head.v) < .0015 && Math.abs(head.speed) < .01) { head.v = head.to; head.speed = 0; }
}

// Moves everything on by one step and draws it. Returns the gear for the next step.
function step(n) {
  const t = held ?? n - avatar.start, dt = Math.min(.05, n - last), sinceTouch = n - touched;
  last = n;
  clock += dt;
  if (!avatar.greeted && held === null && t > 7.2 && t < 9 && !document.body.classList.contains('talk')) { avatar.greeted = true; hello(); }

  const p = pose(Math.min(t, INTRO_END)), on = seg(t, 5.6, 6.4);
  const thinking = avatar.thinking || n < avatar.thinkTill, saying = n < avatar.talkTill && !thinking;
  const question = node('q').value !== '', typing = question && document.activeElement === node('q');
  const following = n - aimAt < 3.5, sleepy = sinceTouch > REST_AFTER && !thinking && !saying && t > INTRO_END && held === null;

  // Where to look: the question being typed, then the pointer, then wander around by himself
  if (n > idle.until) {
    const calm = n < avatar.talkTill + 1;
    idle = { until: n + (calm ? 2 : 1.6 + Math.random() * 2.6), x: calm ? 0 : pick([-1, -.7, -.35, 0, 0, .35, .7, 1]), y: calm ? 0 : Math.random() * .9 - .45 };
  }
  let look = typing ? { x: 0, y: 1 } : following ? aim : sleepy ? FRONT : idle;
  if (thinking) look = { x: look.x, y: -.85 }; // eyes drift up while he ponders
  const glide = 1 - .88 ** (dt * 60);
  eye.x = ease(eye.x, look.x, glide);
  eye.y = ease(eye.y, look.y, glide);

  if (n > blinkAt + .16) blinkAt = n + 1.8 + Math.random() * 3;
  turnHead(3 + look.x * 3.4, n, dt, on > .5);
  if (t < 5.7) { head.v = p.turn; head.speed = 0; }
  const blinking = n > blinkAt;

  // Which face: thinking while the AI works, open mouth while talking or in the intro, a closed smile otherwise
  const want = t < 7.4 ? 'o' : thinking ? 'k' : saying ? 'o' : 's';
  for (const k in mood) mood[k] = ease(mood[k], +(k === want), Math.min(1, dt * 16));
  const ponderTo = +(t > 5.6 && (question || thinking));
  ponder = ease(ponder, ponderTo, Math.min(1, dt * 9));

  draw(p, {
    breath: Math.sin(clock * 1.9) * 3.5 * on, turn: head.v, gx: eye.x * on, gy: eye.y * on,
    blink: blinking ? Math.sin((n - blinkAt) / .16 * Math.PI) : 0, nod: saying ? Math.sin(n * 7) * 3 : 0,
    mood, lips: saying ? lipShape(n) : -1,
  });
  drawPonder(ponder, clock);
  shine += ((following ? shineTo : Math.sin(clock * .5) * .35) * 26 - shine) * (1 - .94 ** (dt * 60));
  move('shine', `rotate(${r2(shine)} 500 470)`);

  const settled = !blinking && head.v === head.to && eye.x === look.x && eye.y === look.y && mood[want] === 1 && ponder === ponderTo;
  if (t > INTRO_END && settled && (sleepy || !inView)) return 'resting';
  return settled && t > INTRO_END && !thinking && !saying && !following ? 'idle' : 'busy';
}

/* ═════════ The loop ═════════ */
let touched = now(), inView = true, running = false, gear = 'busy';
function loop() {
  const n = now();
  if (gear === 'busy' || n - last >= IDLE_GAP) gear = step(n);
  running = gear !== 'resting';
  if (running) requestAnimationFrame(loop);
}
function wake() {
  touched = now();
  if (running || still) return;
  running = true;
  gear = 'busy';
  requestAnimationFrame(loop);
}
avatar.wake = wake;

/* ═════════ Following the pointer ═════════ */
let glow = { x: .5, y: .4 }; // the soft light behind everything, as a fraction of the window
const placeGlow = () => { node('lamp').style.transform = `translate(${glow.x * innerWidth}px,${glow.y * innerHeight}px)`; };
function lookAt(cx, cy) {
  const r = $('stage').getBoundingClientRect(), dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2);
  const L = Math.hypot(dx, dy) || 1, k = Math.min(1, L / 220);
  aim = { x: Math.max(-1, Math.min(1, dx / Math.max(260, r.width * .75))), y: dy / L * k };
  aimAt = now();
  shineTo = Math.max(-1, Math.min(1, (cx / innerWidth - .5) * 2)); // the rim's bright edge turns toward the pointer
  glow = { x: cx / innerWidth, y: cy / innerHeight };
  if (!still) placeGlow();
  wake();
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lookAt(e.clientX, e.clientY); });
addEventListener('pointerdown', wake, { passive: true });
addEventListener('keydown', wake);
$('q').addEventListener('input', wake);

// Touch: press and hold anywhere (not on a control) and the avatar looks at your finger and follows it as you drag
{
  let hold = null, timer = 0, eat = false;
  const quit = () => {
    clearTimeout(timer);
    if (hold?.on) document.documentElement.classList.remove('looking');
    hold = null;
  };
  addEventListener('touchstart', () => { eat = false; }, { passive: true, capture: true });
  addEventListener('touchstart', e => {
    quit();
    if (e.touches.length !== 1 || e.target.closest('a,button,input,textarea,#reel,.tl')) return;
    const t = e.touches[0];
    hold = { x: t.clientX, y: t.clientY, on: false };
    timer = setTimeout(() => {
      hold.on = eat = true;
      document.documentElement.classList.add('looking');
      navigator.vibrate?.(8);
      const follow = () => { if (hold?.on) { lookAt(hold.x, hold.y); requestAnimationFrame(follow); } };
      follow();
    }, 320);
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!hold) return;
    const t = e.touches[0];
    if (hold.on) { e.preventDefault(); hold.x = t.clientX; hold.y = t.clientY; }  // holding: drag steers his gaze instead of scrolling
    else if (Math.hypot(t.clientX - hold.x, t.clientY - hold.y) > 10) quit();     // moved before the hold: it's a normal scroll
  }, { passive: false });
  addEventListener('touchend', quit);
  addEventListener('touchcancel', quit);
  addEventListener('contextmenu', e => { if (hold?.on) e.preventDefault(); });
  addEventListener('click', e => { if (eat) { eat = false; e.preventDefault(); e.stopPropagation(); } }, true); // a hold isn't a tap
}

/* ═════════ Speech bubble ═════════ */
const phone = matchMedia('(max-width:700px)'), bubble = $('bubble');
let bubbleTimer = 0;
// On phones the bubble sits under the avatar, so the search bar and everything after it slide down to make room, then back up
function makeRoom(on) {
  const bar = $('ask');
  let px = 0;
  if (on && phone.matches) {
    const bottom = bubble.parentElement.getBoundingClientRect().bottom - 22 + bubble.offsetHeight;
    px = Math.max(0, Math.round(bottom - (bar.getBoundingClientRect().top - (parseFloat(bar.style.marginTop) || 0)) + 16));
  }
  bar.style.marginTop = px ? px + 'px' : '';
}
function hello() { // pop the bubble, say it, then let it float away
  clearTimeout(bubbleTimer);
  bubble.classList.remove('off');
  bubble.classList.add('on');
  makeRoom(true);
  talk(2.8);
  bubbleTimer = setTimeout(byeBubble, 6500);
}
function byeBubble() {
  clearTimeout(bubbleTimer);
  if (!bubble.classList.contains('on')) return;
  bubble.classList.add('off');
  bubble.classList.remove('on');
  setTimeout(() => makeRoom(false), 120);
  bubbleTimer = setTimeout(() => bubble.classList.remove('off'), 450);
}
$('stage').onclick = hello;
$('q').addEventListener('input', byeBubble);

/* ═════════ Start ═════════ */
// For testing in the browser console: intro.seek(4.2) freezes on one moment, intro.seek(null) lets go
window.intro = { seek: t => { held = t; wake(); }, play: replayIntro, pose, draw, gear: () => gear };

if (still) draw(pose(INTRO_END));
else {
  if (location.hash) skipIntro();
  placeGlow();
  addEventListener('resize', placeGlow);
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) wake(); }, { rootMargin: '60px' }).observe($('stage'));
  running = true;
  loop(); // draw the first picture right away, before the page is shown
}
