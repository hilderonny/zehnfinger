// Throwaway mockup generator for M16 (screenshots in this folder). Not app code. Needs `npm run dev`.
// Injects the welcome page (step 1) and the posture step (step 2) into #posture of the running app.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
const OUT = new URL('.', import.meta.url).pathname;
const POSTURE = `<h2>So sitzt du richtig</h2><ul>
<li>Setz dich aufrecht hin, beide Füße stehen flach auf dem Boden.</li>
<li>Die Oberarme hängen locker, die Unterarme sind etwa waagerecht.</li>
<li>Die Handgelenke bleiben gerade und liegen nicht auf.</li>
<li>Die Finger sind leicht gekrümmt und liegen auf der Grundreihe: links <kbd>a</kbd> <kbd>s</kbd> <kbd>d</kbd> <kbd>f</kbd>, rechts <kbd>j</kbd> <kbd>k</kbd> <kbd>l</kbd> <kbd>ö</kbd>.</li>
<li>Auf <kbd>f</kbd> und <kbd>j</kbd> fühlst du kleine Erhebungen. Dort liegen deine Zeigefinger.</li>
<li>Die Daumen ruhen über der Leertaste.</li>
<li>Schau auf den Bildschirm, nicht auf die Tastatur.</li></ul>`;
const CSS = `
.welcome-lead{font-size:1.15rem;margin:0 0 1rem;max-width:60ch}
.posture .chips{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1.25rem;padding:0;list-style:none}
.chips li{border:1px solid var(--border);border-radius:999px;padding:.3rem .8rem;background:var(--bg);font-size:.95rem;margin:0}
.sep{border:0;border-top:1px solid var(--border);margin:1.25rem 0}
.hero{text-align:center;padding:1rem 0 .5rem}
.hero .big{font-size:3rem;margin:0}
.hero h2{font-size:2rem}
.hero p{font-size:1.15rem;max-width:52ch;margin:0 auto 1.5rem}
.feat{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin:0 0 1.5rem}
.feat div{display:flex;gap:.75rem;align-items:flex-start;text-align:left}.feat div>span.e{flex:none;line-height:1.2}.feat2{display:grid;grid-template-columns:repeat(4,1fr);gap:1.5rem;margin:0 0 1.5rem;text-align:center}.feat2 b{display:block;color:var(--accent);margin:.3rem 0}.feat2 .e{font-size:2.4rem}.feat2 small{color:var(--muted);font-size:.95rem}
.feat b{display:block;color:var(--accent);margin:.3rem 0}
.feat span.e{font-size:1.8rem}.feat p{margin:0}
.feat small{color:var(--muted);font-size:.95rem}
.foot{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.note{color:var(--muted);font-size:.95rem}
.dots{display:flex;gap:.4rem;justify-content:center;margin-top:1.25rem}
.dots i{width:.6rem;height:.6rem;border-radius:50%;background:var(--border)}
.dots i.on{background:var(--accent)}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:2rem}
.cols>div+div{border-left:1px solid var(--border);padding-left:2rem}
.steps{list-style:none;padding:0;margin:0 0 1rem;counter-reset:s}
.steps li{display:flex;gap:.75rem;align-items:flex-start;margin-bottom:.8rem}
.steps .n{flex:none;width:2rem;height:2rem;border-radius:50%;background:var(--accent);color:var(--bg);display:grid;place-items:center;font-weight:700}
.row{display:flex;gap:.3rem;margin:.25rem 0 1rem}
.row kbd{width:2.4rem;height:2.4rem;display:grid;place-items:center;font-size:1.1rem;border:1px solid var(--border)}
.row .gap{width:1.2rem}
.pin{background:var(--finger-pinky)}.rin{background:var(--finger-ring)}.mid{background:var(--finger-middle)}.ind{background:var(--finger-index)}
.row kbd.hit{outline:3px solid var(--accent)}
`;
const V = { '1-willkommen': `<div class="hero"><p class="big">🚀⌨️</p><h2>Tippen lernen mit zehn Fingern</h2>
<p>Zehnfinger ist ein kostenloses Tipp-Training für Kinder und Schüler. Du reist von Planet zu Planet und lernst dabei jede Taste der Tastatur.</p></div>
<div class="feat2"><div><div class="e">🪐</div><b>Kurze Lektionen</b><small>Von der Grundreihe bis zur ganzen Tastatur.</small></div><div><div class="e">🖐️</div><b>Richtiger Finger</b><small>Die Bildschirmtastatur zeigt, welcher Finger dran ist.</small></div><div><div class="e">☄️</div><b>Spiele</b><small>Meteoritenschauer und Raketenrennen.</small></div><div><div class="e">🏆</div><b>Belohnungen</b><small>Sterne, Abzeichen und eine Urkunde.</small></div></div>
<div class="foot"><span class="note">Ohne Anmeldung und Werbung. Dein Fortschritt bleibt auf diesem Gerät.</span><button>Weiter: So sitzt du richtig</button></div>
<div class="dots"><i class="on"></i><i></i></div>`, '2-haltung': `${POSTURE}<div class="foot"><button class="ghost">Zurück</button><button>Los geht's</button></div><div class="dots"><i></i><i class="on"></i></div>` };
const b = await chromium.launch();
for (const theme of ['dark', 'light']) for (const [k, html] of Object.entries(V)) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.addInitScript((t) => localStorage.setItem('zehnfinger.theme', t), theme);
  await p.goto('http://localhost:8080/zehnfinger/'); await p.waitForTimeout(500);
  await p.evaluate(([h, c]) => { const s = document.createElement('style'); s.textContent = c; document.head.append(s); document.getElementById('posture').innerHTML = h; }, [html, CSS]);
  await p.screenshot({ path: `${OUT}${k}-${theme}.jpg`, quality: 88 });
  await p.close();
}
await b.close();
