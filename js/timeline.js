import { still, clamp, mix } from './shared.js?v=__V__';

/* Timeline. Scroll position picks the focused milestone; every other one is
   placed, shrunk and dimmed by how many steps away it is. */
const STEP = 110,
  FADE = [1, 0.5, 0.24, 0.1, 0.04],
  SIZE = [1, 0.84, 0.7, 0.6, 0.52];
const at = (a, d) => {
  const i = Math.min(Math.floor(d), a.length - 2),
    k = Math.min(1, d - i);
  return mix(a[i], a[i + 1], k);
};
export function timeline(reel) {
  const li = [...reel.querySelectorAll('li')],
    N = li.length,
    [rail, done] = reel.querySelectorAll('.line'),
    knob = reel.querySelector('.knob'),
    view = reel.querySelector('.view');
  const part = li.map(e => ({
    yr: e.querySelector('.yr'),
    dot: e.querySelector('i'),
    tx: e.querySelector('.tx'),
    b: e.querySelector('b'),
    when: e.querySelector('.when'),
    more: e.querySelector('.more'),
  }));
  for (let i = 0; i < N; i++) {
    const s = document.createElement('div');
    s.className = 'stop';
    s.style.top = i * STEP + 'px';
    reel.append(s);
  }
  const end = document.createElement('div');
  end.style.height = (N - 1) * STEP + 'px';
  reel.append(end);
  let mores = [],
    titles = [];
  const size = () => {
    mores = part.map(p => p.more.offsetHeight);
    titles = part.map(p => p.b.offsetHeight);
    paint();
  };
  function paint() {
    const H = view.clientHeight,
      f = Math.max(0, Math.min(N - 1, reel.scrollTop / STEP)),
      mid = H * 0.4;
    const lit = i => {
        const k = clamp(1 - Math.abs(i - f) * 1.7);
        return k * k * (3 - 2 * k);
      },
      y = [0];
    for (let i = 1; i < N; i++)
      y[i] =
        y[i - 1] +
        mix(50, 33, clamp((Math.abs(i - 0.5 - f) - 0.5) / 3)) +
        (mores[i - 1] + titles[i - 1] - 30 + 6) * lit(i - 1) +
        22 * lit(i);
    const a = Math.floor(f),
      b = Math.min(N - 1, a + 1),
      base = mid - mix(y[a], y[b], f - a);
    li.forEach((e, i) => {
      const d = Math.abs(i - f),
        p = part[i],
        k = at(SIZE, d),
        l = lit(i);
      e.style.transform = `translateY(${base + y[i]}px)`;
      e.style.opacity = at(FADE, d);
      e.classList.toggle('past', i <= f + 0.05);
      p.tx.style.transform = p.yr.style.transform = `scale(${k})`;
      p.dot.style.transform = `scale(${mix(0.7, 1, k)})`;
      p.when.style.opacity = p.more.style.opacity = l;
      i === Math.round(f) ? e.setAttribute('aria-current', 'step') : e.removeAttribute('aria-current');
    });
    const top = base,
      bot = base + y[N - 1];
    rail.style.transform = `translateY(${mid}px)`;
    rail.style.height = Math.max(0, bot - mid) + 'px';
    done.style.transform = `translateY(${top}px)`;
    done.style.height = Math.max(0, mid - top) + 'px';
    knob.style.top = mid + 'px';
  }
  const near = () => Math.round(reel.scrollTop / STEP);
  const go = (i, how) =>
    reel.scrollTo({ top: Math.max(0, Math.min(N - 1, i)) * STEP, behavior: how || (still ? 'auto' : 'smooth') });
  reel.addEventListener('scroll', paint, { passive: true });
  reel.addEventListener('keydown', e => {
    const k = { ArrowDown: near() + 1, ArrowUp: near() - 1, Home: 0, End: N - 1 }[e.key];
    if (k !== undefined) {
      e.preventDefault();
      go(k);
    }
  });
  let grab = null,
    moved = false;
  reel.addEventListener('pointerdown', e => {
    moved = false;
    if (e.pointerType === 'mouse' && e.button === 0) grab = { y: e.clientY, top: reel.scrollTop };
  });
  reel.addEventListener('pointermove', e => {
    if (!grab) return;
    const dy = e.clientY - grab.y;
    if (!moved && Math.abs(dy) < 5) return;
    if (!moved) {
      moved = true;
      reel.setPointerCapture(e.pointerId);
      reel.classList.add('drag');
    }
    reel.scrollTop = grab.top - dy * 1.4;
  });
  const drop = () => {
    if (!grab) return;
    grab = null;
    if (moved) {
      go(near());
      setTimeout(() => reel.classList.remove('drag'), still ? 0 : 450);
    }
  };
  // Dragging the handle itself scrubs like the live site: pull it down to move forward in time
  let held = null;
  knob.addEventListener('pointerdown', e => {
    e.stopPropagation();
    e.preventDefault();
    held = { y: e.clientY, top: reel.scrollTop };
    knob.setPointerCapture(e.pointerId);
    knob.classList.add('held');
    reel.classList.add('drag');
  });
  knob.addEventListener('pointermove', e => {
    if (held) reel.scrollTop = held.top + (e.clientY - held.y) * 1.6;
  });
  const letGo = () => {
    if (!held) return;
    held = null;
    knob.classList.remove('held');
    go(near());
    setTimeout(() => reel.classList.remove('drag'), still ? 0 : 450);
  };
  knob.addEventListener('pointerup', letGo);
  knob.addEventListener('pointercancel', letGo);
  knob.addEventListener('click', e => e.stopPropagation());
  reel.addEventListener('pointerup', drop);
  reel.addEventListener('pointercancel', drop);
  reel.addEventListener('click', e => {
    const t = e.target.closest('li');
    if (t && !moved) go(li.indexOf(t));
  });
  const ro = new ResizeObserver(size);
  ro.observe(view);
  size();
  document.fonts?.ready.then(size);
  go(
    li.findIndex(e => e.textContent.includes('Senior Technical')),
    'instant',
  );
  paint();
}
