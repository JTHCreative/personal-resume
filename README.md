# Justin Hui — personal site

A one-page portfolio. A cartoon avatar climbs into a white circle, and below him an
**"Ask me anything!"** bar answers visitors' questions with Claude, speaking as Justin and
using only the facts written on the page. Six menu icons open the written sections
(Who I am, How I work, Where I've been, What I've done, What I use, How to get in touch).
"Where I've been" is a scrolling career timeline. "What I've done" shows each project as an
app icon that zooms open into its own page, and "How to get in touch" has a flapping pigeon
that opens an email. On phones, pressing and holding anywhere makes the avatar follow your finger.

The previous site (path selector, Design philosophy, Design gallery and timeline) is kept
in [`archive/v1/`](archive/v1/) and still works at `/archive/v1/`.

## Files

- `index.html` — the page: menu, avatar drawing (inline SVG), ask bar, and the
  **written content** in six `<template id="t-...">` sections at the bottom
- `css/site.css` — all styles, in page order
- `js/site.js` — menu, answer panel, ask bar and the rotating job titles
- `js/avatar.js` — the avatar: intro, head turn, moods, speech bubble, following the pointer
- `js/timeline.js` — the "Where I've been" timeline
- `js/projects.js` — opens a project page; its **words and icons** are in `js/projects-data.js`
- `js/ask-ai.js` — sends a question to the AI, and picks the closest section when there is no AI
- `js/shared.js` — small helpers, and how the page tells the avatar to talk or think
- `img/` — project screenshots and the pigeon animation (10 frames side by side in one image)
- `js/face-data.js` — generated outline points for the avatar's head turn (don't edit by hand)
- `functions/api/ask.js` — the AI endpoint (server code, runs on Cloudflare Pages)
- `archive/v1/` — the old site

`site.js` and `avatar.js` load separately, so if the avatar breaks the menu and ask bar still
work. Keep `?v=__V__` on every script link and `import`: the deploy swaps it for the commit id.

## How the avatar saves power

Like a car, he has three gears. **Busy** (talking, thinking, turning his head, following a
pointer) draws on every screen refresh. **Idle** draws about 30 times a second. **Resting** stops
drawing after 20 seconds without a touch, mouse move or key press, or when he is scrolled out of
view; the next one wakes him. Change `REST_AFTER` in `js/avatar.js` to retime it. Type
`intro.gear()` in the browser console to see which gear he is in.

## How the AI works

Think of `functions/api/ask.js` as a receptionist between the page and Claude. The page
hands it only the visitor's question (and the last few turns, for follow-ups). The
receptionist adds the secret API key and the instructions, asks Claude, and passes the
answer back word by word. The key never reaches the visitor's browser.

- **What it knows:** the text inside the `<template>` sections of `index.html`, plus the
  `EXTRA` line in `ask.js`. Edit the page and the AI's facts change with it.
- **How it should answer:** the `RULES` text in `ask.js` (first person, two to four
  sentences, never invent facts, point to email when unsure).
- **Model:** `claude-opus-5-5` at `effort: 'low'` (quick, cheaper chat answers), capped at
  2,000 output tokens per answer. If Claude declines a question, the API retries on a
  fallback model automatically (`fallbacks: 'default'`).
- **Question limit:** each visitor can ask 20 questions an hour (`QUESTIONS_PER_HOUR` in
  `ask.js`). The counts live in a Cloudflare KV store called `personal-resume-question-limits`,
  connected as `LIMITS` in `wrangler.toml`. Visitors are counted by a scrambled (hashed) form
  of their IP address, and old counts delete themselves after two hours. Each question is one
  write to the store; Cloudflare's free plan allows 1,000 writes a day.
- **No AI available** (no key set, or the site is on GitHub Pages): the page opens the
  closest written section instead, so visitors always get an answer.

## Publish with Cloudflare Pages (AI on)

1. Connect the repo in Cloudflare Pages. Build command `exit 0`, output directory `/`.
   Pages installs `package.json` dependencies and builds `functions/` automatically.
2. **Settings → Variables and Secrets** → add a **secret** named `ANTHROPIC_API_KEY`
   (create a key at console.anthropic.com → API keys). Redeploy.
3. Recommended: set a monthly spend limit in the Anthropic Console. The per-visitor
   question limit stops one person from asking too much, and the spend limit caps the total.

`wrangler.toml` holds the Pages settings, and `_headers` makes browsers check for updated
files before reusing a saved copy.

## Preview locally

Without the AI (the ask bar falls back to the written sections):

```bash
python3 -m http.server 8000
```

With the AI: put `ANTHROPIC_API_KEY=your-key` in a file named `.dev.vars` (git-ignored), then:

```bash
npm install
```

```bash
npm run dev
```

## Publish with GitHub Pages (AI off)

`.github/workflows/deploy.yml` publishes every push to `main`. GitHub Pages only serves
static files, so the AI endpoint doesn't run there and the ask bar uses the fallback.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
