// Throwaway mockup generator for M15b (screenshots in this folder). Not app code. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const R = '/home/user/zehnfinger/app/src/';
const { WORLDS } = await import(R + 'lessons.js');
const { emptyProgress, recordKeyStats } = await import(R + 'progress.js');
const { createSession, pressKey } = await import(R + 'typing-session.js');
const { WORDS } = await import(R + 'word-list.js');
let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const errP = { e: ['w', 0.1], t: ['r', 0.12], y: ['x', 0.15], x: ['c', 0.12], v: ['b', 0.1], b: ['n', 0.08] };
let progress = emptyProgress();
WORLDS.slice(0, 4).flatMap((w) => w.lessons.flatMap((l) => l.exercises)).forEach((e) => { progress.exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 90, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2, masterRuns: 0 }; });
for (let run = 0; run < 40; run++) {
  const text = Array.from({ length: 14 }, () => WORDS[Math.floor(rnd() * WORDS.length)]).join(' ');
  let s = createSession(text); let t = 0;
  for (const c of text) {
    const k = c.toLowerCase(); t += 180 + rnd() * 80 + ('yxcvbnm'.includes(k) ? 120 : 0);
    const e = errP[k]; if (e && rnd() < e[1]) s = pressKey(s, e[0], t - 50).session;
    s = pressKey(s, c, t).session;
  }
  progress = recordKeyStats(progress, text, s.errorPositions, s.strokes);
}
const css = `.chip-move{display:inline-block;margin-left:.4rem;padding:.1rem .5rem;border:1px solid var(--border);border-radius:.4rem;font-size:.9rem}
  .keys-practice{margin-top:.5rem} .ghost-layer{display:none}`;
const DRILL = 'ftf tft fte eee ded fvf jmj fvj dcd ftde fest heft sanft oft kraft nebel';
const browser = await chromium.launch();
const out = new URL('.', import.meta.url).pathname;
for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2 });
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', t); localStorage.setItem('zehnfinger.posture-seen', 'yes'); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/');
  await page.waitForTimeout(600);
  await page.addStyleTag({ content: css });
  const tile = () => page.evaluate(() => { const t = document.getElementById('adaptive-tile'); t.hidden = false; t.innerHTML = '<span class="tile-title">Schwachstellen üben</span><kbd>ft</kbd><kbd>e</kbd><span class="chip-move">↓ untere Reihe</span>'; });
  await tile();
  await page.screenshot({ path: `${out}/1-kachel-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // exercise
  await page.evaluate(async (DRILL) => {
    const { renderKeyboard, highlightKey } = await import('./src/keyboard-view.js');
    const { keysOfText } = await import('./src/layout.js');
    document.body.dataset.screen = 'exercise';
    document.getElementById('exercise-title').textContent = 'Schwachstellen · ft e ↓ untere Reihe';
    const text = document.getElementById('text');
    text.replaceChildren(...[...DRILL].map((c, i) => { const s = document.createElement('span'); s.textContent = c; s.className = 'char' + (c === ' ' ? ' space' : '') + (i < 13 ? ' typed' : '') + (i === 13 ? ' current' : ''); return s; }));
    const kb = document.getElementById('keyboard'); renderKeyboard(kb, keysOfText(DRILL)); highlightKey(kb, ['e']);
    document.getElementById('hint').textContent = 'e mit dem linken Mittelfinger';
    document.getElementById('stage-hint').hidden = true; document.getElementById('show-me').hidden = true;
    document.getElementById('exercise-back').textContent = '← Sternenkarte';
  }, DRILL);
  await page.screenshot({ path: `${out}/2-uebung-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // result
  await page.evaluate(() => {
    document.body.dataset.screen = 'result';
    document.getElementById('result-title').textContent = 'Geschafft!';
    document.getElementById('result-stars').textContent = '';
    document.getElementById('result-accuracy').textContent = 'Genauigkeit: 94 %';
    document.getElementById('result-speed').textContent = 'Tempo: 112 Anschläge/Min.';
    document.getElementById('result-message').textContent = 'Geübt: ft · e · untere Reihe';
    document.getElementById('result-praise').innerHTML = '<li>ft: 1 Fehler in 12 Mal (vorher 14 %)</li>';
    document.getElementById('result-next').hidden = true;
    document.getElementById('result-back').textContent = '← Sternenkarte';
  });
  await page.screenshot({ path: `${out}/3-ergebnis-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // Meine Tasten with button
  await page.evaluate(() => { document.body.dataset.screen = 'lessons'; });
  await page.click('#keys-open');
  await page.evaluate(() => { const tip = document.querySelector('.keys-tip'); const b = document.createElement('button'); b.type = 'button'; b.className = 'keys-practice'; b.textContent = 'Das üben: ft · e · untere Reihe'; tip.append(b); });
  await page.screenshot({ path: `${out}/4-meine-tasten-${theme}.jpg`, type: 'jpeg', quality: 80 });
}
await browser.close();
