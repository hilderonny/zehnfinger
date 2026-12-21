// Throwaway mockup generator for M11 (screenshots in this folder): real app with injected progress, DOM patched to show the knowledge texts. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
import fs from 'node:fs';
const { EXERCISES } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
EXERCISES.forEach((e) => { exercises[e.id] = { bestAccuracy: 0.98, bestSpeed: 90, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: 3 }; });
const progress = { version: 2, totalKeystrokes: 42000, exercises, keys: {}, games: { meteor: { record: 1240 } } };
const out = new URL('.', import.meta.url).pathname;
// texts from the review file
const md = fs.readFileSync(new URL('../M11-texts/texts.md', import.meta.url), 'utf8').split('\n');
const topics = []; let cur = null; let t = null;
for (const l of md) {
  if (l.startsWith('## ') && l.includes(' · ')) { cur = { id: l.slice(3).split(' · ')[0], name: l.split(' · ')[1], texts: [] }; topics.push(cur); }
  else if (l.startsWith('### ')) { const [id, title] = l.slice(4).split(' · '); t = { id, title }; cur.texts.push(t); }
  else if (t && l.trim()) { t.text = l; t = null; }
}
const collected = new Set(['blauwal', 'krake', 'sonne', 'mond', 'sternschnuppen', 'herz', 'vulkane']);
const icons = { tiere: '🐋', weltall: '🪐', koerper: '🫀', natur: '🌋', erfindungen: '💡', frueher: '🏰' };
const css = `
.knowledge-tile{background:linear-gradient(135deg,#1d3d3a,#1d2d55);color:#DCE6F2;border:1px solid #2f5f5a}
.knowledge-tile .tile-title{color:#DCE6F2}
.k-count{font-size:.85em;color:#7fd6c2;margin-left:.6rem}
.k-wrap{max-width:900px;margin:0 auto}
.k-intro{color:var(--muted);margin:.2rem 0 1rem}
.k-topic{margin:1.1rem 0 .4rem;font-size:1.05rem}
.k-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:.6rem}
.k-card{display:flex;justify-content:space-between;align-items:center;gap:.5rem;padding:.65rem .8rem;border:1px solid var(--border);border-radius:10px;background:var(--surface,transparent);font:inherit;color:var(--text);text-align:left;cursor:pointer}
.k-card .k-check{color:#3fbf7f;font-weight:700}
.k-collect{margin:.2rem 0 .6rem}
.k-mystery{color:var(--muted);justify-content:center;font-size:1.3rem;min-height:2.6rem;cursor:default}
.k-mystery-title{font-size:.8rem;display:block}
.k-read{max-width:640px;margin:1rem auto;padding:1.4rem 1.6rem;border:1px solid var(--border);border-radius:14px;line-height:1.6;font-size:1.1rem}
.k-read h3{margin-top:0}
.k-meta{color:var(--muted);font-size:.9rem}
#text.k-long{font-size:1.35rem;line-height:1.9;max-width:900px}
`;
const b = await chromium.launch();
for (const theme of ['dark', 'light']) {
  const page = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(8000);
  await page.addInitScript(([p, th]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', th); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/'); await page.waitForTimeout(500);
  if (await page.isVisible('#posture-start')) await page.click('#posture-start');
  await page.addStyleTag({ content: css });
  const shot = (name) => page.screenshot({ path: `${out}/${name}-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  // 1 star map with the new tile
  await page.evaluate(() => {
    const tile = Object.assign(document.createElement('button'), { className: 'tile knowledge-tile', type: 'button' });
    tile.innerHTML = '<span class="tile-title">📚 Wissenstexte</span><span class="k-count">7 von 30 gesammelt</span>';
    document.querySelector('.tile-row').append(tile);
  });
  await shot('1-sternenkarte');
  // 2 choice screen
  const listScreen = (collect) => page.evaluate(([topics, col, icons, collect]) => {
    document.body.dataset.screen = 'badges';
    const sec = document.getElementById('badges');
    const cards = (tp) => tp.texts.map((x) => collect
      ? (col.includes(x.id) ? `<button class="k-card"><span>${x.title}</span><span>📖</span></button>` : `<div class="k-card k-mystery">?</div>`)
      : `<button class="k-card"><span>${x.title}</span>${col.includes(x.id) ? '<span class="k-check">✓</span>' : ''}</button>`).join('');
    sec.innerHTML = `<div class="k-wrap"><div class="exercise-head"><h2>${collect ? '🧠 Das weiß ich jetzt' : '📚 Wissenstexte'}</h2>
      <button class="ghost" type="button">${collect ? '← Wissenstexte' : '← Sternenkarte'}</button></div>
      <p class="k-intro">${collect ? '7 von 30 Texten gesammelt. Tippe einen Text mit mindestens 90 % Genauigkeit, dann kommt er in deine Sammlung.' : 'Tippe einen Text ab und lerne nebenbei etwas. Mit mindestens 90 % Genauigkeit kommt er in deine Sammlung.'}</p>
      ${collect ? '' : '<p class="k-collect"><button type="button">🧠 Das weiß ich jetzt · 7 von 30</button></p>'}
      ${topics.map((tp) => `<h3 class="k-topic">${icons[tp.id]} ${tp.name}</h3><div class="k-grid">${cards(tp)}</div>`).join('')}</div>`;
  }, [topics, [...collected], icons, collect]);
  await listScreen(false); await shot('2-auswahl');
  // 3 typing screen
  const krake = topics[0].texts.find((x) => x.id === 'krake');
  await page.evaluate(() => { document.body.dataset.screen = 'lessons'; });
  await page.click('text=Welt 6'); await page.waitForTimeout(200);
  await page.click('.space-node:visible'); await page.waitForTimeout(300);
  await page.locator('button.stage:not(.intro)').last().click(); await page.waitForTimeout(300);
  await page.evaluate((x) => {
    document.body.dataset.screen = 'exercise';
    document.getElementById('show-me').hidden = true;
    document.getElementById('exercise-title').textContent = `📚 ${x.title}`;
    document.getElementById('exercise-back').textContent = 'Wissenstexte';
    document.getElementById('stage-hint').hidden = true;
    const el = document.getElementById('text'); el.classList.add('k-long');
    const pos = 118;
    el.innerHTML = [...x.text].map((c, i) => `<span class="char${c === ' ' ? ' space' : ''}${i < pos ? ' typed' : ''}${i === pos ? ' current' : ''}${i === 61 ? ' error' : ''}">${c}</span>`).join('');
    document.getElementById('errors').textContent = '1';
  }, krake);
  await shot('3-tippen');
  // 4 result
  await page.evaluate(() => {
    document.body.dataset.screen = 'result';
    document.getElementById('result-title').textContent = 'Geschafft!';
    document.getElementById('result-stars').textContent = '';
    document.getElementById('result-accuracy').textContent = 'Genauigkeit: 97 %';
    document.getElementById('result-speed').textContent = 'Tempo: 96 Anschläge/Min.';
    document.getElementById('result-message').textContent = '🧠 „Der Krake“ ist jetzt in deiner Sammlung.';
    document.getElementById('result-praise').innerHTML = '<li>8 von 30 Texten gesammelt</li>';
    document.getElementById('result-break').hidden = true;
    document.getElementById('result-next').textContent = 'Nächster Text';
    document.getElementById('result-back').textContent = 'Wissenstexte';
  });
  await shot('4-ergebnis');
  // 5 collection
  await listScreen(true); await shot('5-sammlung');
  // 6 reading a collected text
  await page.evaluate((x) => {
    document.getElementById('badges').innerHTML = `<div class="k-wrap"><div class="exercise-head"><h2>🧠 Das weiß ich jetzt</h2><button class="ghost" type="button">← Sammlung</button></div>
      <article class="k-read"><p class="k-meta">🪐 Weltall</p><h3>${x.title}</h3><p>${x.text}</p>
      <div class="actions"><button type="button">Nochmal tippen</button></div></article></div>`;
  }, topics[1].texts[1]);
  await shot('6-lesen');
  await page.close();
}
await b.close();
