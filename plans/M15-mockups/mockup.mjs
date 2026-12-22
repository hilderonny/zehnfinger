// Throwaway mockup generator for M15 „Meine Tasten“ (screenshots in this folder). Not app code. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const { WORLDS } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
WORLDS.slice(0, 4).flatMap((w) => w.lessons.flatMap((l) => l.exercises)).forEach((e) => { exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 90, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 2, masterRuns: 0 }; });
const progress = { version: 2, totalKeystrokes: 9000, exercises, keys: {}, games: {}, knowledge: [] };

// Example values: error rate (0..1) and mean time in ms per key; missing = too little data.
const ERR = { a: .02, s: .03, d: .04, f: .02, g: .05, h: .04, j: .02, k: .03, l: .05, ö: .09, e: .11, r: .04, t: .06, z: .07, u: .03, i: .04, o: .06, w: .13, q: .16, n: .03, m: .05, c: .08, v: .07, b: .1, ä: .12, p: .09, x: .14, y: .15, ü: .11, ',': .06, '.': .04, ShiftLeft: .05, ShiftRight: .1 };
const MS = { a: 190, s: 200, d: 185, f: 170, g: 260, h: 250, j: 165, k: 180, l: 210, ö: 300, e: 230, r: 220, t: 280, z: 340, u: 210, i: 220, o: 260, w: 330, q: 420, n: 230, m: 260, c: 320, v: 300, b: 380, ä: 360, p: 330, x: 410, y: 440, ü: 390, ',': 300, '.': 280, ShiftLeft: 330, ShiftRight: 400 };
const scale = (v, lo, hi) => Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
const heat = (t) => `hsl(${Math.round(130 - 125 * t)} 70% var(--heat-l))`; // green → yellow → red

const css = `
  :root { --heat-l: 78%; } [data-theme="dark"] { --heat-l: 34%; }
  .mk { display: grid; gap: 1rem; }
  .mk-tip { background: var(--surface); border: 1px solid var(--border); border-left: 6px solid var(--accent); border-radius: .75rem; padding: .8rem 1rem; }
  .mk-tip p { margin: .2rem 0; }
  .mk-toggle { display: inline-flex; border: 2px solid var(--border); border-radius: 999px; overflow: hidden; }
  .mk-toggle span { padding: .35rem 1.1rem; font-weight: 600; color: var(--muted); }
  .mk-toggle span.on { background: var(--accent); color: var(--bg); }
  .mk-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
  .mk-legend { display: flex; align-items: center; gap: .5rem; color: var(--muted); font-size: .9rem; }
  .mk-legend i { width: 9rem; height: .7rem; border-radius: 999px; background: linear-gradient(90deg, hsl(130 70% var(--heat-l)), hsl(68 70% var(--heat-l)), hsl(5 70% var(--heat-l))); }
  .mk-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
  .mk-card { background: var(--surface); border: 1px solid var(--border); border-radius: .75rem; padding: .8rem 1rem; }
  .mk-card h3 { margin: 0 0 .6rem; font-size: 1.05rem; }
  .mk-list { list-style: none; margin: 0; padding: 0; display: grid; gap: .45rem; }
  .mk-list li { display: flex; align-items: center; gap: .6rem; }
  .mk-chip { font-family: ui-monospace, Menlo, monospace; font-weight: 700; min-width: 2.6rem; text-align: center; padding: .15rem .4rem; border-radius: .4rem; }
  .mk-bar { flex: 1; height: .55rem; border-radius: 999px; background: var(--border); overflow: hidden; } .mk-bar b { display: block; height: 100%; }
  .mk-dot { width: .9rem; height: .9rem; border-radius: 50%; flex: none; }
  .mk-muted { color: var(--muted); font-size: .9rem; }
  .key { position: relative; }
  .key.sel { outline: 3px solid var(--accent); outline-offset: 2px; }
  .mk-pop { position: absolute; z-index: 5; width: 21rem; background: var(--surface); border: 2px solid var(--accent); border-radius: .75rem; padding: .8rem 1rem; box-shadow: 0 8px 24px rgb(0 0 0 / .25); }
  .mk-pop h3 { margin: 0 0 .4rem; } .mk-pop p { margin: .25rem 0; }
`;

const hands = (values) => { // values: finger → 0..1
  const f = (x, y, h, key) => `<rect x="${x}" y="${y}" width="26" height="${h}" rx="13" fill="${heat(values[key])}" stroke="currentColor" stroke-opacity=".35"/>`;
  const hand = (dx, mirror, side) => {
    const xs = [0, 32, 64, 96]; const ys = [38, 14, 4, 16]; const hs = [62, 86, 96, 84];
    const names = ['Pinky', 'Ring', 'Middle', 'Index'].map((n) => side + n);
    const order = mirror ? [3, 2, 1, 0] : [0, 1, 2, 3];
    return `<g transform="translate(${dx} 0)">${order.map((o, i) => f(xs[i], ys[o], hs[o] + 40, names[o])).join('')}
      <rect x="-4" y="100" width="128" height="80" rx="30" fill="var(--surface)" stroke="currentColor" stroke-opacity=".35"/>
      <rect x="${mirror ? -26 : 104}" y="92" width="26" height="62" rx="13" transform="rotate(${mirror ? -40 : 40} ${mirror ? -13 : 117} 150)" fill="${heat(values.thumb)}" stroke="currentColor" stroke-opacity=".35"/>
      <text x="60" y="210" text-anchor="middle" font-size="16" fill="currentColor" opacity=".6">${mirror ? 'rechts' : 'links'}</text></g>`;
  };
  return `<svg viewBox="-50 0 420 220" width="100%" style="color:var(--text)">${hand(0, false, 'left')}${hand(200, true, 'right')}</svg>`;
};
const FINGER_ERR = { leftPinky: .9, leftRing: .75, leftMiddle: .5, leftIndex: .3, rightIndex: .15, rightMiddle: .2, rightRing: .35, rightPinky: .7, thumb: .05 };
const FINGER_MS = { leftPinky: .85, leftRing: .7, leftMiddle: .3, leftIndex: .35, rightIndex: .2, rightMiddle: .25, rightRing: .4, rightPinky: .75, thumb: .1 };

const list = (rows) => `<ul class="mk-list">${rows.map(([chip, t, note]) => `<li><span class="mk-chip" style="background:${heat(t)}">${chip}</span><span class="mk-bar"><b style="width:${Math.round(t * 100)}%;background:${heat(t)}"></b></span><span class="mk-muted">${note}</span></li>`).join('')}</ul>`;
const moves = (rows) => `<ul class="mk-list">${rows.map(([label, t, word]) => `<li><span class="mk-dot" style="background:${heat(t)}"></span><span style="flex:1">${label}</span><span class="mk-muted">${word}</span></li>`).join('')}</ul>`;

const page = (mode) => {
  const err = mode === 'errors';
  return `<style>${css}</style><div class="mk">
  <div class="mk-tip"><p><b>Das fällt dir gerade schwer:</b></p>
    <p>${err ? 'Statt <b>e</b> drückst du oft <b>w</b>. Das <b>e</b> gehört zum <b>linken Mittelfinger</b>, das <b>w</b> zum Ringfinger daneben.' : 'Bei <b>Sprüngen in die untere Reihe</b> zögerst du am längsten, vor allem bei <b>y</b> und <b>x</b>.'}</p>
    <p>${err ? 'Nach dem <b>f</b> klappt das <b>t</b> noch nicht gut: derselbe Zeigefinger muss schnell nach oben.' : 'Die Folge <b>ft</b> geht langsamer als <b>ff</b>: der Zeigefinger braucht beim Wechsel nach oben Zeit.'}</p></div>
  <div class="mk-row"><span class="mk-toggle"><span class="${err ? 'on' : ''}">Fehler</span><span class="${err ? '' : 'on'}">Tempo</span></span>
    <span class="mk-legend">${err ? 'wenig Fehler' : 'schnell'} <i></i> ${err ? 'viele Fehler' : 'langsam'}</span></div>
  <div id="mk-kb" class="keyboard"></div>
  <div class="mk-grid">
    <div class="mk-card"><h3>Deine Finger</h3>${hands(err ? FINGER_ERR : FINGER_MS)}</div>
    <div class="mk-card"><h3>Schwierige Tastenfolgen</h3>${err
      ? list([['ft', .9, '14 %'], ['we', .8, '12 %'], ['ki', .6, '9 %'], ['ju', .45, '7 %'], ['lö', .4, '6 %']])
      : list([['xy', .95, '520 ms'], ['ft', .75, '410 ms'], ['bn', .7, '390 ms'], ['qa', .6, '370 ms'], ['zu', .5, '330 ms']])}</div>
    <div class="mk-card"><h3>Bewegungen</h3>${moves(err
      ? [['Grundreihe', .1, 'super'], ['Obere Reihe', .45, 'geht so'], ['Untere Reihe', .8, 'üben'], ['Gleicher Finger 2×', .7, 'üben'], ['Handwechsel', .15, 'super'], ['Großbuchstaben', .5, 'geht so']]
      : [['Grundreihe', .1, 'super'], ['Obere Reihe', .4, 'geht so'], ['Untere Reihe', .9, 'üben'], ['Gleicher Finger 2×', .75, 'üben'], ['Handwechsel', .05, 'super'], ['Großbuchstaben', .6, 'geht so']])}</div>
  </div></div>`;
};
const popup = `<div class="mk-pop" style="left:23rem;top:15.5rem"><h3>Taste e <span class="mk-muted">· linker Mittelfinger</span></h3>
  <p>11 von 100 Anschlägen falsch · im Schnitt 230 ms</p>
  <p>Oft stattdessen gedrückt: <b>w</b> (Ringfinger daneben), <b>r</b> (Zeigefinger daneben)</p>
  <p>Schwer davor: <b>we</b>, <b>de</b> · schwer danach: <b>ei</b></p></div>`;

const browser = await chromium.launch();
const out = new URL('.', import.meta.url).pathname;
for (const theme of ['dark', 'light']) {
  const pg = await browser.newPage({ viewport: { width: 1200, height: 1100 }, deviceScaleFactor: 2 });
  await pg.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', t); localStorage.setItem('zehnfinger.posture-seen', 'yes'); }, [JSON.stringify(progress), theme]);
  await pg.goto('http://localhost:8080/zehnfinger/');
  await pg.waitForTimeout(600);
  // Header button „Meine Tasten“ next to „Abzeichen“
  await pg.evaluate(() => { const b = document.getElementById('badges-open'); const n = b.cloneNode(); n.id = 'keys-open'; n.textContent = 'Meine Tasten'; b.before(n); });
  for (const [name, mode, pop] of [['1-fehler', 'errors', false], ['2-tempo', 'tempo', false], ['3-taste', 'errors', true]]) {
    await pg.evaluate(async ([html, mode, ERR, MS, pop, popup]) => {
      const { renderKeyboard } = await import('./src/keyboard-view.js');
      document.body.dataset.screen = 'badges';
      document.getElementById('badges-title').textContent = 'Meine Tasten';
      document.getElementById('badges-total').innerHTML = '';
      const grid = document.getElementById('badge-grid'); grid.className = ''; grid.innerHTML = html;
      const kb = document.getElementById('mk-kb');
      renderKeyboard(kb, new Set(Object.keys(ERR)));
      const heat = (t) => `hsl(${Math.round(130 - 125 * t)} 70% var(--heat-l))`;
      for (const el of kb.querySelectorAll('.key')) {
        const k = el.dataset.key; const v = mode === 'errors' ? ERR[k] : MS[k];
        if (v === undefined) { el.className = 'key unused'; continue; }
        el.style.background = heat(mode === 'errors' ? Math.min(1, v / 0.15) : Math.max(0, Math.min(1, (v - 160) / 280)));
      }
      if (pop) { kb.querySelector('[data-key="e"]').classList.add('sel'); grid.insertAdjacentHTML('beforeend', popup); grid.style.position = 'relative'; }
    }, [page(mode), mode, ERR, MS, pop, popup]);
    await pg.screenshot({ path: `${out}/${name}-${theme}.jpg`, type: 'jpeg', quality: 80, fullPage: true });
  }
}
await browser.close();
