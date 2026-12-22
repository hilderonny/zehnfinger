// Throwaway mockup generator for M13 (screenshots in this folder). Not app code. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const { WORLDS } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
WORLDS.slice(0, 4).flatMap((w) => w.lessons.flatMap((l) => l.exercises)).forEach((e, i) => { exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 90, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: [3,2,3,1,2,3][i%6], masterRuns: 0 }; });
const progress = { version: 2, totalKeystrokes: 9000, exercises, keys: {}, games: { meteor: { record: 1240 } }, knowledge: [] };
const W = 1000, H = 440;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = () => { seed = 7; let s=''; for (let i=0;i<110;i++) s+=`<circle cx="${(rnd()*W).toFixed(1)}" cy="${(rnd()*H).toFixed(1)}" r="${(rnd()*1.4+0.4).toFixed(2)}" fill="currentColor" opacity="${(0.25+rnd()*0.55).toFixed(2)}"/>`; return s; };
const X0 = 90, X1 = 900; // start and finish line
const laneY = [170, 275]; // ghost lane, own lane
const rocket = (x, y, ghost) => `<g transform="translate(${x} ${y})" ${ghost ? 'opacity=".38"' : ''}>
  ${ghost ? '' : `<path d="M-38 0 L-80 -9 L-72 0 L-80 9Z" fill="#ffb347"/><path d="M-38 0 L-62 -5 L-58 0 L-62 5Z" fill="#fff2c4"/>`}
  <path d="M-38 -14 H18 Q46 -14 56 0 Q46 14 18 14 H-38Z" fill="${ghost ? 'none' : '#e8eef6'}" stroke="${ghost ? 'currentColor' : '#9fb3cc'}" stroke-width="3" ${ghost ? 'stroke-dasharray="6 5"' : ''}/>
  <circle cx="14" cy="0" r="7" fill="${ghost ? 'none' : '#5CB8E0'}" stroke="${ghost ? 'currentColor' : '#2a6f90'}" stroke-width="2.5"/>
  <path d="M-30 -14 L-44 -28 L-20 -14Z M-30 14 L-44 28 L-20 14Z" fill="${ghost ? 'none' : '#e0675a'}" stroke="${ghost ? 'currentColor' : 'none'}" stroke-width="2"/></g>`;
const track = (pOwn, pGhost) => {
  let g = '';
  laneY.forEach((y, i) => { g += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="currentColor" stroke-opacity=".22" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`; });
  g += `<line x1="${X0}" y1="${laneY[1]}" x2="${X0 + (X1-X0)*pOwn}" y2="${laneY[1]}" stroke="var(--space-accent)" stroke-width="3.5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  g += `<line x1="${X0}" y1="120" x2="${X0}" y2="325" stroke="currentColor" stroke-opacity=".5" stroke-width="3"/><text x="${X0}" y="348" text-anchor="middle" font-size="18" fill="currentColor" opacity=".7">Start</text>`;
  // finish: checkered line and planet
  for (let k = 0; k < 13; k++) g += `<rect x="${X1-8 + (k%2)*8}" y="${120 + k*16}" width="8" height="16" fill="${k%2? '#fff':'#1a1233'}" opacity=".85"/><rect x="${X1-8 + ((k+1)%2)*8}" y="${120 + k*16}" width="8" height="16" fill="${(k+1)%2? '#fff':'#1a1233'}" opacity=".85"/>`;
  g += `<circle cx="${X1+70}" cy="222" r="58" fill="#7c5cc4"/><path d="M${X1+12} 236 Q${X1+70} 196 ${X1+128} 212" stroke="#c9b6f5" stroke-width="6" fill="none" opacity=".7"/><circle cx="${X1+52}" cy="198" r="9" fill="#5e44a0"/>`;
  g += `<text x="${X0 - 70}" y="${laneY[0]+7}" font-size="18" fill="currentColor" opacity=".6">Rekord</text><text x="${X0 - 70}" y="${laneY[1]+7}" font-size="18" fill="currentColor" font-weight="700">Du</text>`;
  g += rocket(X0 + (X1-X0)*pGhost, laneY[0], true) + rocket(X0 + (X1-X0)*pOwn, laneY[1], false);
  return g;
};
const hud = (time, rec) => `<text x="24" y="44" font-size="24" font-weight="600" fill="currentColor">Zeit <tspan fill="#F5C451">${time}</tspan></text>
  <text x="976" y="44" font-size="24" font-weight="600" fill="currentColor" text-anchor="end">Rekord ${rec}</text>`;
const textLine = (done, rest) => `<rect x="120" y="370" width="760" height="50" rx="25" fill="#0f1a2a" opacity=".85" stroke="#2A3B52"/>
  <text x="500" y="404" text-anchor="middle" font-family="ui-monospace,Menlo,monospace" font-size="26" font-weight="700" fill="#DCE6F2" xml:space="preserve"><tspan fill="#5CB8E0" opacity=".75">${done}</tspan><tspan fill="#0f1a2a" style="fill:#0f1a2a"><tspan fill="#F5C451" text-decoration="underline">${rest[0]}</tspan></tspan>${rest.slice(1)}</text>`;
const svg = (inner) => `<svg class="space-sky" viewBox="0 0 ${W} ${H}" font-family="system-ui,sans-serif">${stars()}${inner}</svg>`;
const countdown = () => svg(hud('0:00,0', '0:42,6') + track(0, 0) + `<text x="500" y="250" text-anchor="middle" font-size="120" font-weight="800" fill="#F5C451">2</text>` + textLine('', 'leise reisen lila sterne fliegen ...'));
const race = () => svg(hud('0:19,3', '0:42,6') + track(0.52, 0.44) + `<text x="${X0+(X1-X0)*0.52+60}" y="${laneY[1]-28}" font-size="18" fill="#3fbf7f" font-weight="700">vorn!</text>` + textLine('… reisen lila ', 'sterne fliegen weit '));
const panel = (lines) => `<rect x="210" y="60" width="580" height="300" rx="24" fill="#0f1a2a" opacity=".93" stroke="#2A3B52" stroke-width="2"/>${lines}`;
const result = () => svg(hud('0:38,9', '0:38,9') + track(1, 0.91) + panel(`
  <text x="500" y="112" text-anchor="middle" font-size="26" font-weight="600" fill="#DCE6F2">Im Ziel!</text>
  <text x="500" y="185" text-anchor="middle" font-size="56" font-weight="800" fill="#F5C451">0:38,9</text>
  <text x="500" y="230" text-anchor="middle" font-size="24" font-weight="600" fill="#3fbf7f">Neuer Rekord! (vorher 0:42,6)</text>
  <text x="500" y="282" text-anchor="middle" font-size="20" fill="#8FA3B8">154 Anschläge/Min. · 96 % richtig</text>
  <text x="500" y="325" text-anchor="middle" font-size="20" fill="#8FA3B8">Enter: neues Rennen · Esc: zurück zur Sternenkarte</text>`));
const browser = await chromium.launch();
const out = new URL('.', import.meta.url).pathname;
for (const theme of ['dark', 'light']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1050 }, deviceScaleFactor: 2 });
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', t); localStorage.setItem('zehnfinger.posture-seen', 'yes'); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/');
  await page.waitForTimeout(600);
  await page.evaluate(() => { const g = document.getElementById('game-tile'); const r = document.createElement('button'); r.className = 'tile game-tile'; r.innerHTML = '<span class="tile-title">🚀 Raketenrennen</span><span class="tile-sub">Rekord 0:42,6</span>'; g.after(r); r.querySelector('.tile-sub').style.cssText = 'font-size:.85em;color:#F5C451;margin-left:.6rem'; });
  await page.screenshot({ path: `${out}/1-start-${theme}.jpg`, type: 'jpeg', quality: 80 });
  const shots = [['2-countdown', countdown(), 'Gleich geht es los …', false], ['3-rennen', race(), 'Tippe den Text. Jedes richtige Zeichen bringt deine Rakete weiter.', false], ['4-ziel', result(), '', true]];
  for (const [name, s, hint, end] of shots) {
    await page.evaluate(async ([s, hint, end]) => {
      const { renderKeyboard, highlightKey } = await import('./src/keyboard-view.js');
      document.body.dataset.screen = 'game';
      document.querySelector('#game h2').textContent = 'Raketenrennen';
      document.getElementById('game-scene').innerHTML = s;
      const kb = document.getElementById('game-keyboard'); renderKeyboard(kb, new Set('asdfghjklöäqwertzuiopüyxcvbnm')); if (!end) highlightKey(kb, ['s']);
      document.getElementById('game-hint').textContent = hint;
      document.getElementById('game-again').hidden = !end; document.getElementById('game-leave').hidden = !end;
    }, [s, hint, end]);
    await page.screenshot({ path: `${out}/${name}-${theme}.jpg`, type: 'jpeg', quality: 80 });
  }
}
await browser.close();
