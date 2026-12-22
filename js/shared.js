/* Small helpers, plus the notes the page leaves for the avatar ("talk", "think").
   The page and the avatar only meet here, so if one fails to load the other keeps working. */
export const $ = id => document.getElementById(id);
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const now = () => performance.now() / 1000;
export const clamp = x => Math.max(0, Math.min(1, x));
export const mix = (a, b, k) => a + (b - a) * k;

export const INTRO_END = 7.6; // seconds

// All times are in seconds, on the now() clock
export const avatar = {
  start: now(),      // when the intro began
  greeted: false,    // has the speech bubble popped up since then?
  talkTill: 0,
  thinking: false,
  thinkTill: 0,
  wake() {},         // avatar.js replaces this: restarts the drawing loop if he is resting
};

export function talk(seconds) { avatar.talkTill = now() + seconds; avatar.wake(); }
export function think(on, atLeast = 0) {
  avatar.thinking = on;
  if (atLeast) avatar.thinkTill = now() + atLeast;
  avatar.wake();
}
export function skipIntro() { avatar.start = Math.min(avatar.start, now() - INTRO_END); avatar.wake(); }
export function replayIntro() { avatar.greeted = false; avatar.start = now(); avatar.wake(); }
