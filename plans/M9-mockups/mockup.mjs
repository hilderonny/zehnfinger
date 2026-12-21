// Throwaway mockup generator for M9 (screenshots in this folder). Not app code: reuse the SVG drawing ideas, not the structure. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
import fs from 'node:fs';
const { EXERCISES } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
EXERCISES.slice(0, 28).forEach((e, i) => { exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 20, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: [3,2,3,1,2,3][i%6] }; });
const progress = { version: 2, totalKeystrokes: 5000, exercises, keys: {} };
const css = fs.readFileSync(new URL('../M8-mockups/mockup.css', import.meta.url), 'utf8') + `
.tile-row{display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1rem}.tile-row .tile{margin:0}
.game-tile{background:linear-gradient(135deg,#2a1d4d,#1d2d55);color:#DCE6F2;border:1px solid #3a3466}
.game-tile .rec{font-size:.85em;color:#F5C451;margin-left:.6rem}
.game .word{font:700 24px ui-monospace,Menlo,monospace;fill:#DCE6F2;text-anchor:middle}
.game .typed{fill:#5CB8E0}
.game .hud{font:600 22px system-ui,sans-serif;fill:#DCE6F2}
.game .big{font:800 52px system-ui,sans-serif;fill:#F5C451;text-anchor:middle}
.game .mid{font:600 24px system-ui,sans-serif;fill:#DCE6F2;text-anchor:middle}
.game .small{font:20px system-ui,sans-serif;fill:#8FA3B8;text-anchor:middle}
`;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const starfield = (n, h) => { let s=''; for (let i=0;i<n;i++){ s+=`<circle cx="${(rnd()*1000).toFixed(1)}" cy="${(rnd()*h).toFixed(1)}" r="${(rnd()*1.4+0.4).toFixed(2)}" fill="#fff" opacity="${(0.35+rnd()*0.6).toFixed(2)}"/>`;} return s; };
const W = 1000, H = 440;
const meteor = (x, y, word, typed = 0, target = false) => {
  const w = word.length * 15 + 34;
  return `<g><path d="M${x+8} ${y-18} L${x+70} ${y-120}" stroke="url(#tail)" stroke-width="16" stroke-linecap="round" opacity=".7"/>
  <circle cx="${x+10}" cy="${y-22}" r="20" fill="#7a5a48" stroke="#a07c62" stroke-width="3"/><circle cx="${x+4}" cy="${y-26}" r="5" fill="#5f4535"/><circle cx="${x+16}" cy="${y-16}" r="3.5" fill="#5f4535"/>
  <rect x="${x-w/2+10}" y="${y+4}" width="${w}" height="36" rx="18" fill="#0f1a2a" opacity=".85" stroke="${target?'#5CB8E0':'#2A3B52'}" stroke-width="${target?3:1.5}"/>
  <text class="word" x="${x+10}" y="${y+30}"><tspan class="typed">${word.slice(0,typed)}</tspan>${word.slice(typed)}</text></g>`;
};
const defs = `<defs><linearGradient id="tail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffb347"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></linearGradient><linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a63"/><stop offset="1" stop-color="#1a1233"/></linearGradient></defs>`;
const base = () => `<path d="M0 ${H-40} Q250 ${H-70} 500 ${H-50} T1000 ${H-45} V${H} H0Z" fill="url(#ground)"/>
  <path d="M0 ${H-95} Q500 ${H-190} 1000 ${H-95}" fill="none" stroke="#5CB8E0" stroke-opacity=".45" stroke-width="3" stroke-dasharray="3 9"/>
  <g transform="translate(500 ${H-55})"><rect x="-34" y="-18" width="68" height="26" rx="8" fill="#e8eef6"/><rect x="-6" y="-48" width="12" height="34" rx="4" fill="#cfd9e6"/><circle cx="0" cy="-6" r="7" fill="#5CB8E0"/></g>`;
const hud = (pts, wave, shields) => `<text class="hud" x="24" y="40">Punkte <tspan style="fill:#F5C451">${pts}</tspan></text><text class="hud" x="500" y="40" text-anchor="middle">Welle ${wave}</text>
  <text class="hud" x="976" y="40" text-anchor="end">Schutzschild ${'<tspan style="fill:#5CB8E0">◆</tspan>'.repeat(shields)}${'<tspan style="fill:#3a4352">◆</tspan>'.repeat(3-shields)}</text>`;
function play() {
  seed = 11;
  let g = starfield(90, H-60) + base() + hud(860, 3, 2);
  g += meteor(160, 140, 'lose') + meteor(720, 120, 'kiste') + meteor(380, 230, 'rose', 2, true) + meteor(850, 250, 'tor');
  g += `<path d="M500 ${H-103} L390 210" stroke="#5CB8E0" stroke-width="4" stroke-linecap="round"/><circle cx="390" cy="208" r="14" fill="#bfe9ff" opacity=".8"/>`;
  g += `<text x="610" y="${H-140}" class="small" style="fill:#3fbf7f">+40</text>`;
  return `<svg viewBox="0 0 ${W} ${H}">${defs}${g}</svg>`;
}
function over() {
  seed = 11;
  let g = starfield(90, H-60) + base() + hud(1380, 5, 0);
  g += `<rect x="250" y="65" width="500" height="290" rx="24" fill="#0f1a2a" opacity=".92" stroke="#2A3B52" stroke-width="2"/>
  <text class="mid" x="500" y="115">Der Schutzschild ist leer!</text>
  <text class="big" x="500" y="185">1380 Punkte</text>
  <text class="mid" x="500" y="228" style="fill:#3fbf7f">Neuer Rekord! (vorher 1240)</text>
  <text class="small" x="500" y="280">31 Wörter · Welle 5 · 96 % richtig</text>
  <text class="small" x="500" y="325">Enter: neue Runde · Esc: zurück zur Sternenkarte</text>`;
  return `<svg viewBox="0 0 ${W} ${H}">${defs}${g}</svg>`;
}
const browser = await chromium.launch();
const out = new URL('.', import.meta.url).pathname;
for (const theme of ['dark','light']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1050 }, deviceScaleFactor: 2 });
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress', p); localStorage.setItem('zehnfinger.theme', t); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/');
  await page.waitForTimeout(500);
  if (await page.isVisible('#posture-start')) await page.click('#posture-start');
  await page.addStyleTag({ content: css });
  await page.evaluate(() => { const a = document.getElementById('adaptive-tile'); a.hidden = false; a.innerHTML = '<span class="tile-title">Schwachstellen üben</span><kbd>e</kbd><kbd>r</kbd><kbd>ö</kbd>';
    const row = document.createElement('div'); row.className = 'tile-row'; a.before(row); row.append(a);
    const g = document.createElement('button'); g.className = 'tile game-tile'; g.innerHTML = '<span class="tile-title">☄️ Meteoritenschauer</span><span class="rec">Rekord 1240</span>'; row.append(g); });
  await page.screenshot({ path: `${out}/1-start-${theme}.jpg`, type: 'jpeg', quality: 80 });
  await page.evaluate(async (svg) => {
    const { renderKeyboard, highlightKey } = await import('./src/keyboard-view.js');
    document.body.dataset.screen = 'exercise';
    document.getElementById('exercise-title').textContent = 'Meteoritenschauer';
    document.getElementById('exercise-back').textContent = '← Sternenkarte';
    document.getElementById('show-me').hidden = true; document.getElementById('stage-hint').hidden = true;
    document.querySelector('.stats').hidden = true;
    const t = document.getElementById('text'); t.className = 'starmap game'; t.innerHTML = svg;
    const kb = document.getElementById('keyboard'); renderKeyboard(kb, new Set('asdfghjklöäqwertzuiopü')); highlightKey(kb, ['s']);
    document.getElementById('hint').textContent = 'Tippe das Wort auf einem Meteoriten, um ihn zu zerstören.';
  }, play());
  await page.screenshot({ path: `${out}/2-spiel-${theme}.jpg`, type: 'jpeg', quality: 80 });
  await page.evaluate((svg) => { document.getElementById('text').innerHTML = svg; const h = document.getElementById('hint'); h.innerHTML = '<span class="actions" style="display:inline-flex;gap:.75rem"><button type="button">Nochmal</button><button type="button" class="ghost">← Sternenkarte</button></span>'; }, over());
  await page.screenshot({ path: `${out}/3-ende-${theme}.jpg`, type: 'jpeg', quality: 80 });
  await page.close();
}
await browser.close();
