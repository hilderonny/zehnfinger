// Throwaway mockup generator for M10 (screenshots in this folder): real app with injected progress, DOM patched to show mastery. Needs `npm run dev`.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const { EXERCISES } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
EXERCISES.slice(0, 11).forEach((e, i) => { exercises[e.id] = { bestAccuracy: 1, bestSpeed: 70, attempts: 6, perfectAtAttempt: i % 3 ? 2 : null, lastErrorCount: 0, everFailed: false, stars: 3 }; });
const progress = { version: 2, totalKeystrokes: 5000, exercises, keys: {}, games: {} };
const out = new URL('.', import.meta.url).pathname;
const css = `.space-station.mastered{fill:#F5C451 !important;stroke:#fff3c4 !important;stroke-width:4 !important}
.stage-master{font-size:.85em;font-weight:700;color:#F5C451;white-space:nowrap}
.stage-trophy{position:absolute;top:-.55em;left:-.7em;font-size:1.3em}
.master-line{font-weight:700}`;
const b = await chromium.launch();
for (const theme of ['dark', 'light']) {
  const page = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(8000);
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress.v2', p); localStorage.setItem('zehnfinger.theme', t); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/'); await page.waitForTimeout(500);
  if (await page.isVisible('#posture-start')) await page.click('#posture-start');
  await page.addStyleTag({ content: css });
  await page.click('text=Welt 2'); await page.waitForTimeout(200);
  await page.click('.space-node:visible'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    const s = document.querySelector('.screen-planet p, [id*=planet-summary]') ;
    for (const el of document.querySelectorAll('p')) if (el.offsetParent && el.textContent.includes('geschafft ·')) el.textContent += ' · 🏆 1 gemeistert';
    const stations = [...document.querySelectorAll('button.stage:not(.intro)')];
    const master = ['done', '3/5', '1/5', null, null];
    stations.forEach((btn, i) => {
      const m = master[i]; if (!m) return;
      const box = btn.firstElementChild;
      if (m === 'done') {
        box.querySelector('.stage-medal')?.remove();
        const t = document.createElement('span'); t.className = 'stage-trophy'; t.textContent = '🏆'; box.append(t);
        btn.append(Object.assign(document.createElement('span'), { className: 'stage-master', textContent: 'Gemeistert' }));
      } else btn.append(Object.assign(document.createElement('span'), { className: 'stage-master', textContent: `🏆 ${m}` }));
    });
    const circles = [...document.querySelectorAll('circle.space-station.done')];
    circles[0]?.classList.add('mastered');
  });
  await page.screenshot({ path: `${out}/1-planet-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  const result = async (title, msg, lines) => page.evaluate(([title, msg, lines]) => {
    document.body.dataset.screen = 'result';
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-stars').textContent = '★★★';
    document.getElementById('result-accuracy').textContent = 'Genauigkeit: 100 %';
    document.getElementById('result-speed').textContent = 'Tempo: 72 Anschläge/Min.';
    document.getElementById('result-message').textContent = msg;
    document.getElementById('result-praise').innerHTML = lines.map((l, i) => `<li class="${i === 0 ? 'master-line' : ''}">${l}</li>`).join('');
    document.getElementById('result-break').hidden = true;
  }, [title, msg, lines]);
  await result('Geschafft!', 'Nächste Übung freigeschaltet!', ['🏆 Meister-Lauf 3 von 5', 'Neuer Rekord!']);
  await page.screenshot({ path: `${out}/2-ergebnis-lauf-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  await result('Gemeistert!', 'Diese Übung sitzt. Du hast sie 5-mal fehlerfrei und flink getippt.', ['🏆 Übung gemeistert', '🏆 Neues Abzeichen: Meisterlich']);
  await page.screenshot({ path: `${out}/3-ergebnis-gemeistert-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  await page.evaluate(() => {
    document.getElementById('result-title').textContent = 'Geschafft!';
    document.getElementById('result-stars').textContent = '★★☆';
    document.getElementById('result-accuracy').textContent = 'Genauigkeit: 98 %';
    document.getElementById('result-speed').textContent = 'Tempo: 64 Anschläge/Min.';
    document.getElementById('result-message').textContent = 'Nächste Übung freigeschaltet!';
    document.getElementById('result-praise').innerHTML = '<li>Meister-Lauf: fehlerfrei und ab 60 Anschlägen/Min. (bisher 3 von 5)</li>';
  });
  await page.screenshot({ path: `${out}/4-ergebnis-kein-lauf-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  await page.click('#badges-open'); await page.waitForTimeout(200);
  await page.evaluate(() => {
    const grid = document.getElementById('badge-grid');
    const after = [...grid.children].find((c) => c.textContent.includes('Sternenhimmel'));
    const mk = (icon, name, how, n, t) => { const d = document.createElement('div'); d.className = 'badge' + (n >= t ? ' earned' : '');
      d.innerHTML = `<div class="badge-icon">${icon}</div><p class="badge-name">${name}</p>` + (n >= t ? '<p class="badge-done">✓ Geschafft</p>' : `<p class="badge-how">${how}</p>`) + (n >= t ? '' : `<div class="badge-bar"><div style="width:${Math.round(100 * n / t)}%"></div></div><p class="badge-progress">${n} / ${t}</p>`); return d; };
    after.after(mk('🏆', 'Meisterlich', 'Meistere 10 verschiedene Übungen.', 10, 10), mk('🎖️', 'Großmeister', 'Meistere 25 verschiedene Übungen.', 10, 25), mk('🧙', 'Tastenzauberer', 'Meistere 50 verschiedene Übungen.', 10, 50));
    document.getElementById('badges-total').textContent = document.getElementById('badges-total').textContent.replace(/(\d+) von (\d+)/, (m, a, z) => `${+a + 1} von ${+z + 3}`);
    after.nextElementSibling.scrollIntoView({ block: 'center' });
  });
  await page.screenshot({ path: `${out}/5-abzeichen-${theme}.jpg`, quality: 85, animations: 'disabled', timeout: 15000 });
  await page.close();
}
await b.close();
