// Throwaway mockup generator for M17 (screenshots in this folder). Not app code. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const R = '/home/user/zehnfinger/app/src/';
const { WORLDS } = await import(R + 'lessons.js');
const { emptyProgress } = await import(R + 'progress.js');
const OUT = new URL('.', import.meta.url).pathname;
const progress = emptyProgress();
WORLDS.slice(0, 3).flatMap((w) => w.lessons.flatMap((l) => l.exercises)).forEach((e) => { progress.exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 90, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2, masterRuns: 0 }; });
progress.totalKeystrokes = 4200;
const CSS = `
.points-total{display:inline-flex;align-items:center;gap:.35rem;padding:.35rem .8rem;border:1px solid var(--border);border-radius:999px;background:var(--surface);font-weight:700;color:var(--accent);margin-right:.25rem}
.stats{display:flex;align-items:center;gap:1.25rem;flex-wrap:wrap}
.combo{display:inline-flex;align-items:center;gap:.5rem;color:var(--text);font-weight:700}
.combo svg{width:2.6rem;height:2.6rem}
.combo .ring-bg{stroke:var(--border)} .combo .ring{stroke:var(--accent);transition:stroke-dashoffset .2s}
.combo text{fill:var(--text);font:700 13px system-ui;text-anchor:middle;dominant-baseline:central}
.points-run{font-weight:700;color:var(--text);font-variant-numeric:tabular-nums}
.still{color:var(--text)} .still b{color:#E0A100}
.nudge{margin:.75rem 0 0;padding:.5rem .9rem;border-left:4px solid var(--accent);background:var(--surface);border-radius:.4rem;color:var(--text)}
.result-points{font-size:1.6rem;font-weight:800;color:var(--accent);margin:.5rem 0}
.ghost-layer{display:none}`;
const TEXT = 'jede kraft sanft heft fest der esel rast feste tasse jede salat';
const ring = (mult, fill) => { const c = 2 * Math.PI * 16; return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="ring-bg" cx="20" cy="20" r="16" fill="none" stroke-width="4"/><circle class="ring" cx="20" cy="20" r="16" fill="none" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - fill)}" transform="rotate(-90 20 20)"/><text x="20" y="20">×${mult}</text></svg>`; };
const browser = await chromium.launch();
for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 950 }, deviceScaleFactor: 2 });
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', t); localStorage.setItem('zehnfinger.posture-seen', 'yes'); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/');
  await page.waitForTimeout(600);
  await page.addStyleTag({ content: CSS });
  await page.evaluate(() => { const c = document.createElement('span'); c.className = 'points-total'; c.title = 'Deine Punkte'; c.textContent = '✦ 12.340'; document.querySelector('header .actions').prepend(c); });
  await page.screenshot({ path: `${OUT}/1-sternenkarte-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // exercise after an error, combo rebuilding
  await page.evaluate(async ([TEXT, ringHtml]) => {
    const { renderKeyboard, highlightKey } = await import('./src/keyboard-view.js');
    const { keysOfText } = await import('./src/layout.js');
    document.body.dataset.screen = 'exercise';
    document.getElementById('exercise-title').textContent = 'Wörter';
    const cur = 31;
    document.getElementById('text').replaceChildren(...[...TEXT].map((c, i) => { const s = document.createElement('span'); s.textContent = c; s.className = 'char' + (c === ' ' ? ' space' : '') + (i < cur ? ' typed' : '') + (i === 22 ? ' error' : '') + (i === cur ? ' current' : ''); return s; }));
    const kb = document.getElementById('keyboard'); renderKeyboard(kb, keysOfText(TEXT)); highlightKey(kb, ['s']);
    document.getElementById('hint').textContent = 's mit dem linken Ringfinger';
    document.getElementById('stage-hint').hidden = true; document.getElementById('show-me').hidden = true;
    const stats = document.querySelector('.screen-exercise .stats');
    stats.innerHTML = `<span>Fehler: <span id="errors">1</span></span><span class="combo">${ringHtml}</span><span class="points-run">1.230 Punkte</span><span class="still">Noch <b>★★</b> möglich</span>`;
    const n = document.createElement('p'); n.className = 'nudge'; n.textContent = 'Weiter! Durchziehen bringt Punkte – der Multiplikator steigt wieder.'; stats.after(n);
  }, [TEXT, ring(2, 0.6)]);
  await page.screenshot({ path: `${OUT}/2-uebung-fehler-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // full combo, no error
  await page.evaluate((ringHtml) => {
    document.querySelector('.nudge').remove();
    document.querySelectorAll('.char.error').forEach((c) => c.classList.remove('error'));
    document.querySelector('.screen-exercise .stats').innerHTML = `<span>Fehler: <span id="errors">0</span></span><span class="combo">${ringHtml}</span><span class="points-run">1.940 Punkte</span>`;
  }, ring(8, 1));
  await page.screenshot({ path: `${OUT}/3-uebung-x8-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // result with errors
  await page.evaluate(() => {
    document.body.dataset.screen = 'result';
    document.getElementById('result-title').textContent = 'Geschafft!';
    document.getElementById('result-stars').textContent = '★★☆';
    document.getElementById('result-accuracy').textContent = 'Genauigkeit: 96 %';
    document.getElementById('result-speed').textContent = 'Tempo: 94 Anschläge/Min.';
    const p = document.createElement('p'); p.className = 'result-points'; p.textContent = '+3.180 Punkte'; document.getElementById('result-speed').after(p);
    document.getElementById('result-message').textContent = 'Nächste Übung freigeschaltet!';
    document.getElementById('result-praise').innerHTML = '<li>Neuer Punkterekord!</li><li>Längste Serie: 52 Zeichen am Stück richtig</li><li>🧗 Neues Abzeichen: Durchgezogen</li>';
    document.getElementById('result-back').textContent = 'Übersicht';
  });
  await page.screenshot({ path: `${OUT}/4-ergebnis-${theme}.jpg`, type: 'jpeg', quality: 80 });
  // badge showcase
  await page.evaluate(() => { document.body.dataset.screen = 'lessons'; });
  await page.click('#badges-open');
  await page.waitForTimeout(200);
  await page.evaluate(() => {
    const grid = document.querySelector('.badge')?.parentElement; if (!grid) return;
    const card = document.createElement('div'); card.className = 'badge';
    card.innerHTML = '<div class="badge-icon">🧗</div><div class="badge-name">Durchgezogen</div><div class="badge-how">Beende 10 Übungen, auch wenn dir Fehler passiert sind.</div><div class="badge-bar"><div style="width:40%"></div></div><div class="badge-progress">4 / 10</div>';
    const fill = grid.querySelector('.badge-bar > *'); if (fill) card.querySelector('.badge-bar > div').className = fill.className;
    grid.prepend(card);
  });
  await page.screenshot({ path: `${OUT}/5-abzeichen-${theme}.jpg`, type: 'jpeg', quality: 80 });
  await page.close();
}
await browser.close();
