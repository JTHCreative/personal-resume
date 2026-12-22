/* The question goes to /api/ask (functions/api/ask.js), which keeps the Claude API key on
   the server and reads the facts from this page's <template> sections. The answer streams
   back as plain text, so it appears word by word. Returns null when this host has no
   AI endpoint (for example GitHub Pages), so the page shows the closest written section. */
const API = '/api/ask';
let chat = [];
export async function askAI(q, onText) {
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: q, history: chat.slice(-6) }),
    });
  } catch {
    return null;
  } // offline or blocked
  const type = res.headers.get('content-type') || '';
  if (res.status === 404 || res.status === 405 || type.includes('text/html')) return null; // no AI endpoint on this host
  if (res.status === 429) {
    const e = new Error('rate limited');
    e.code = 'rate_limited';
    throw e;
  }
  if (!res.ok || !res.body) throw new Error('AI request failed: ' + res.status);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let text = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    text += value;
    onText(text);
  }
  if (!text.trim()) throw new Error('empty answer');
  chat.push({ role: 'user', content: q }, { role: 'assistant', content: text });
  return text;
}
/* No AI available? Point to the closest written section instead. */
export const nearest = q =>
  /contact|email|reach|touch|hire|call/i.test(q)
    ? 'get-in-touch'
    : /project|portfolio|case stud|built|panel builder|proc control|config/i.test(q)
      ? 'what-ive-done'
      : /tool|software|figma|adobe|use|stack|program/i.test(q)
        ? 'what-i-use'
        : /how|design|process|approach|team|philosophy|bring/i.test(q)
          ? 'how-i-work'
          : /evs|work|job|experience|where|school|degree|client|company|year/i.test(q)
            ? 'where-ive-been'
            : 'who-i-am';
