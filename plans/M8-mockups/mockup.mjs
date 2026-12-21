// Throwaway mockup generator for M8 (approved screenshots in this folder). Not app code: reuse the SVG drawing ideas, not the structure. Needs `npm run dev`; breadcrumb row see the M8 plan.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/zehnfinger/')('playwright');
import fs from 'node:fs';
const { EXERCISES } = await import('/home/user/zehnfinger/app/src/lessons.js');
const exercises = {};
EXERCISES.slice(0, 28).forEach((e, i) => { exercises[e.id] = { bestAccuracy: 0.97, bestSpeed: 20, attempts: 2, perfectAtAttempt: null, lastErrorCount: 1, everFailed: false, stars: [3,2,3,1,2,3][i%6] }; });
const progress = { version: 2, totalKeystrokes: 5000, exercises, keys: {} };
const css = fs.readFileSync(new URL('./mockup.css', import.meta.url), 'utf8') + `
.starmap kbd-like{}
.starmap .key{font:600 22px ui-monospace,Menlo,monospace;fill:#DCE6F2}
.starmap .keybox{fill:#172539;stroke:#2A3B52;stroke-width:1.5}
.starmap .node-text{font:700 26px ui-monospace,Menlo,monospace;text-anchor:middle;fill:#0F1A2A}
.starmap .node-label{font:16px system-ui,sans-serif;fill:#DCE6F2;text-anchor:middle}
.starmap .node-stars{font:18px system-ui;fill:#F5C451;text-anchor:middle;letter-spacing:2px}
`;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const starfield = (n, h=560) => { let s=''; for (let i=0;i<n;i++){ s+=`<circle cx="${(rnd()*1000).toFixed(1)}" cy="${(rnd()*h).toFixed(1)}" r="${(rnd()*1.4+0.4).toFixed(2)}" fill="#fff" opacity="${(0.35+rnd()*0.6).toFixed(2)}"/>`;} return s; };
const rocket = (x,y,rot=35,sc=1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sc})"><path d="M0 -26 C10 -16 12 0 10 14 L-10 14 C-12 0 -10 -16 0 -26Z" fill="#e8eef6"/><circle cx="0" cy="-6" r="5" fill="#5CB8E0" stroke="#2f4f7a" stroke-width="2"/><path d="M-10 6 L-18 18 L-10 14Z M10 6 L18 18 L10 14Z" fill="#e0574f"/><path d="M-6 14 Q0 34 6 14Z" fill="#ffb347"/><path d="M-3 14 Q0 26 3 14Z" fill="#fff3b0"/></g>`;
const grad = (id,a,b,cx='35%',cy='30%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
const fogAt = (x,y,r) => `<g opacity=".55" filter="url(#fog)"><ellipse cx="${x-r*.4}" cy="${y+r*.2}" rx="${r}" ry="${r*.5}" fill="#8a97a8"/><ellipse cx="${x+r*.5}" cy="${y-r*.1}" rx="${r*.9}" ry="${r*.45}" fill="#8a97a8"/></g>`;
const check = (x,y) => `<circle cx="${x}" cy="${y}" r="14" fill="#3fbf7f"/><text x="${x}" y="${y+6}" text-anchor="middle" font-size="18" fill="#fff" font-weight="700">✓</text>`;
const lock = (x,y,s=26) => `<text x="${x}" y="${y+s/3}" text-anchor="middle" font-size="${s}">🔒</text>`;
const label2 = (x,y,a,b,locked) => `<text class="label" x="${x}" y="${y}" ${locked?'fill="#6b7a8d" style="fill:#6b7a8d"':''}>${a}</text>${b?`<text class="sub" x="${x}" y="${y+21}">${b.split('★')[0]}<tspan class="star-count">★${b.split('★')[1]}</tspan></text>`:''}`;
const defs = `<defs><filter id="fog"><feGaussianBlur stdDeviation="9"/></filter><filter id="glow"><feGaussianBlur stdDeviation="14"/></filter></defs>`;

// 1. Galaxy: worlds as star systems
function galaxy() {
  seed = 7;
  const P = [[120,390],[280,180],[480,360],[620,150],[750,390],[880,170]];
  const names = ['Grundreihe','Zeigefinger-Strecke','Obere Reihe','Untere Reihe','Sonderzeichen','Großbuchstaben'];
  const sub = ['7/7 · ★ 17','5/5 · ★ 12','16/25 · ★ 37','','',''];
  const suns = [['#fff6c8','#ffb347'],['#ffe0c8','#ff7a45'],['#e6f4ff','#5ab0ff'],['#f3e0ff','#b06bff'],['#ffe0ea','#ff5f8a'],['#fffbe0','#f5d443']];
  const nPl = [1,4,5,4,2,4];
  let g = `<path d="M${P.map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#5CB8E0" stroke-opacity=".35" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M${P.slice(0,3).map(p=>p.join(' ')).join(' L')}" fill="none" stroke="#5CB8E0" stroke-width="3.5" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  P.forEach(([x,y],i) => {
    const locked = i>2; const [a,b] = locked?['#8592a3','#3a4352']:suns[i];
    let s = grad(`s${i}`,a,b,'50%','50%');
    s = `<defs>${s}</defs>`;
    if (!locked) s += `<circle cx="${x}" cy="${y}" r="34" fill="${b}" opacity=".55" filter="url(#glow)"/>`;
    for (let k=0;k<nPl[i];k++){ const r=40+k*13; s+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.42}" fill="none" stroke="${locked?'#4a5566':'#9fb3cc'}" stroke-opacity=".45" stroke-width="1.3"/>`; const ang=(k*1.9+i)%6.28; const pc=['#7fd1a8','#ffb36b','#7fb7ff','#d79bff','#ff8fa8'][k%5]; s+=`<circle cx="${(x+r*Math.cos(ang)).toFixed(1)}" cy="${(y+r*.42*Math.sin(ang)).toFixed(1)}" r="${5+(k%2)*2}" fill="${locked?'#5a6676':pc}"/>`; }
    s += `<circle cx="${x}" cy="${y}" r="22" fill="url(#s${i})"/>`;
    if (i===2) s += `<circle cx="${x}" cy="${y}" r="${40+4*13+14}" fill="none" stroke="#5CB8E0" stroke-width="0" />`;
    if (locked) s += fogAt(x,y,55) + lock(x,y);
    if (i<2) s += check(x+30,y-30);
    g += `<g ${locked?'opacity=".75"':''}>${s}${label2(x,y+(40+(nPl[i]-1)*13)*.42+38,`Welt ${i+1} · ${names[i]}`,sub[i],locked)}</g>`;
  });
  g += `<ellipse cx="${P[2][0]}" cy="${P[2][1]}" rx="${40+4*13+16}" ry="${(40+4*13)*.42+16}" fill="none" stroke="#5CB8E0" stroke-width="3" stroke-dasharray="4 6"/>`;
  g += rocket(P[2][0]-130, P[2][1]-40, 60);
  return `<svg viewBox="0 0 1000 560">${defs}${starfield(140)}${g}</svg>`;
}

// 2. Star system: lessons as planets
function system() {
  seed = 11;
  const lessons = [['e','i'],['r','u'],['t','z'],['w','o'],['q','p']];
  const subs = ['5/5 · ★ 13','5/5 · ★ 12','5/5 · ★ 11','1/5 · ★ 1',''];
  const cols = [['#9fe0c0','#2f7a5a'],['#ffc48a','#b4572a'],['#a8d0ff','#2f4fa8'],['#e2b8ff','#6b3aa8'],['#ff9fb6','#a83a5a']];
  const sunX=-60, sunY=300;
  let g = `<defs>${grad('sun','#fff','#5ab0ff','40%','40%')}</defs><circle cx="${sunX}" cy="${sunY}" r="170" fill="#5ab0ff" opacity=".35" filter="url(#glow)"/><circle cx="${sunX}" cy="${sunY}" r="130" fill="url(#sun)"/>`;
  const pts = [];
  lessons.forEach((l,i)=>{ const r=210+i*150; const ang=[-0.55,0.30,-0.36,0.17,-0.22][i]; const x=sunX+r*Math.cos(ang), y=sunY+r*Math.sin(ang); pts.push([x,y,r]);
    g += `<circle cx="${sunX}" cy="${sunY}" r="${r}" fill="none" stroke="#9fb3cc" stroke-opacity=".22" stroke-width="1.5"/>`; });
  g += `<path d="M${pts.map(p=>p[0].toFixed(0)+' '+p[1].toFixed(0)).join(' L')}" fill="none" stroke="#5CB8E0" stroke-opacity=".35" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M${pts.slice(0,4).map(p=>p[0].toFixed(0)+' '+p[1].toFixed(0)).join(' L')}" fill="none" stroke="#5CB8E0" stroke-width="3.5" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  pts.forEach(([x,y],i)=>{ const locked=i>3, rad=[40,46,42,52,44][i]; const [a,b]=locked?['#5a6676','#2a3240']:cols[i];
    let s=`<defs>${grad('p'+i,a,b)}</defs>`;
    if (i===3) s+=`<circle cx="${x}" cy="${y}" r="${rad+14}" fill="none" stroke="#5CB8E0" stroke-width="3" stroke-dasharray="4 6"/>`;
    if (i===1) s+=`<ellipse cx="${x}" cy="${y}" rx="${rad*1.6}" ry="${rad*.35}" fill="none" stroke="${a}" stroke-width="5" opacity=".8" transform="rotate(-15 ${x} ${y})"/>`;
    s+=`<circle cx="${x}" cy="${y}" r="${rad}" fill="url(#p${i})"/>`;
    if (i===0||i===3) s+=[[-.3,-.2,.18],[.25,.15,.22],[-.05,.45,.12]].map(([dx,dy,r])=>`<circle cx="${x+dx*rad}" cy="${y+dy*rad}" r="${r*rad}" fill="#000" opacity=".16"/>`).join('');
    if (i===2) s+=`<circle cx="${x+rad*1.3}" cy="${y-rad*.8}" r="${rad*.2}" fill="#c9d4e0"/>`;
    if (locked) s+=fogAt(x,y,rad)+lock(x,y);
    if (i<3) s+=check(x+rad*.75,y-rad*.75);
    // key caps as label
    const ky=y+rad+22; const w=34;
    s+=lessons[i].map((k,j)=>{const kx=x-(lessons[i].length*w+8)/2+j*(w+8)+4; return `<rect class="keybox" x="${kx}" y="${ky}" width="${w}" height="34" rx="6" ${locked?'opacity=".5"':''}/><text class="key" x="${kx+w/2}" y="${ky+25}" text-anchor="middle" ${locked?'opacity=".5"':''}>${k}</text>`;}).join('');
    if (subs[i]) s+=`<text class="sub" x="${x}" y="${ky+58}">${subs[i].split('★')[0]}<tspan class="star-count">★${subs[i].split('★')[1]}</tspan></text>`;
    g+=`<g ${locked?'opacity=".75"':''}>${s}</g>`; });
  g += rocket(pts[3][0]-85, pts[3][1]-55, 50);
  return `<svg viewBox="0 0 1000 600">${defs}${starfield(150,600)}${g}</svg>`;
}

// 3. Planet: exercises as path on the surface
function planet() {
  seed = 23;
  const W=1000,H=620;
  let g = `<defs>${grad('ground','#d9b8ff','#4a2a80','50%','0%')}<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1c" stop-opacity="0"/><stop offset="1" stop-color="#3a2a6a" stop-opacity=".6"/></linearGradient></defs>`;
  g += `<rect x="0" y="0" width="${W}" height="200" fill="url(#sky)"/>`;
  g += `<circle cx="860" cy="70" r="34" fill="#c9d4e0"/><circle cx="848" cy="62" r="7" fill="#000" opacity=".12"/><circle cx="872" cy="82" r="5" fill="#000" opacity=".12"/>`; // moon
  g += `<ellipse cx="500" cy="1180" rx="1150" ry="1010" fill="url(#ground)"/>`;
  g += `<ellipse cx="500" cy="1180" rx="1150" ry="1010" fill="none" stroke="#e9d6ff" stroke-opacity=".5" stroke-width="3"/>`;
  // craters & rocks decor
  for (const [x,y,r] of [[90,330,26],[210,560,18],[880,300,22],[930,520,30],[560,590,16],[400,250,12],[720,240,14],[60,520,14]]) g+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="#2a1450" opacity=".35"/><ellipse cx="${x}" cy="${y-r*.08}" rx="${r*.8}" ry="${r*.32}" fill="#2a1450" opacity=".25"/>`;
  for (const [x,y] of [[160,420],[830,420],[330,600],[640,300]]) g+=`<path d="M${x-14} ${y} L${x-6} ${y-16} L${x+4} ${y-12} L${x+14} ${y} Z" fill="#6b4aa0"/>`;
  // crystal decor
  for (const [x,y] of [[300,440],[760,560]]) g+=`<path d="M${x} ${y} l-8 -26 l8 -12 l8 12 Z" fill="#9fe7ff" opacity=".85"/><path d="M${x+10} ${y} l-5 -16 l5 -8 l5 8 Z" fill="#c9f2ff" opacity=".85"/>`;
  const S = [[110,450,'👀','Zeigen','',0],[260,330,'w','Bewegung','★★☆',1],[430,450,'o','Bewegung','',2],[590,340,'✨','Neue Tasten','',3],[740,450,'🔀','Kombination','',3],[890,345,'📖','Wörter','',3]];
  const d = `M${S.map(s=>s[0]+' '+s[1]).join(' L')}`;
  g += `<path d="${S.map((s,i)=>i?`Q${(S[i-1][0]+s[0])/2} ${i%2? s[1]-0 : s[1]} ${s[0]} ${s[1]}`:`M${s[0]} ${s[1]}`).join(' ')}" fill="none"/>`;
  // smooth path via cubic
  let p = `M${S[0][0]} ${S[0][1]}`; for (let i=1;i<S.length;i++){ const [x0,y0]=S[i-1],[x1,y1]=S[i]; const mx=(x0+x1)/2; p+=` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`; }
  g += `<path d="${p}" fill="none" stroke="#2a1450" stroke-opacity=".45" stroke-width="30" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#f0e2ff" stroke-opacity=".55" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  S.forEach(([x,y,c,l,st,state])=>{
    const r=36; let s='';
    if (state===0) s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#172539" stroke="#5CB8E0" stroke-width="3" stroke-dasharray="6 5"/><text x="${x}" y="${y+10}" text-anchor="middle" font-size="28">${c}</text>`;
    if (state===1) s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#5CB8E0" stroke="#e8f6ff" stroke-width="3"/><text class="node-text" x="${x}" y="${y+9}">${c}</text><path d="M${x+20} ${y-r-2} v-34" stroke="#e8eef6" stroke-width="3"/><path d="M${x+21} ${y-r-36} l22 7 l-22 7 Z" fill="#e0574f"/>`;
    if (state===2) s+=`<circle cx="${x}" cy="${y}" r="${r+10}" fill="none" stroke="#5CB8E0" stroke-width="3" stroke-dasharray="4 6"/><circle cx="${x}" cy="${y}" r="${r}" fill="#172539" stroke="#5CB8E0" stroke-width="4"/><text class="node-text" x="${x}" y="${y+9}" style="fill:#5CB8E0">${c}</text>`;
    if (state===3) s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2440" stroke="#4a4466" stroke-width="3"/><text x="${x}" y="${y+10}" text-anchor="middle" font-size="26" opacity=".45">${c}</text><text x="${x+24}" y="${y-20}" text-anchor="middle" font-size="18">🔒</text>`;
    s+=`<rect x="${x-58}" y="${y+r+8}" width="116" height="26" rx="13" fill="#0f1a2a" opacity=".55"/><text class="node-label" x="${x}" y="${y+r+27}" ${state===3?'style="fill:#8FA3B8"':''}>${l}</text>`;
    if (st) s+=`<text class="node-stars" x="${x}" y="${y+r+56}">${st}</text>`;
    g+=s; });
  // astronaut-ish rocket landed next to current station
  g += rocket(S[2][0]-62, S[2][1]-40, -10, 1.1);
  return `<svg viewBox="0 0 ${W} ${H}">${defs}${starfield(110,260)}${g}</svg>`;
}

const browser = await chromium.launch();
for (const theme of ['dark','light']) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
  await page.addInitScript(([p, t]) => { localStorage.setItem('zehnfinger.progress', p); localStorage.setItem('zehnfinger.theme', t); }, [JSON.stringify(progress), theme]);
  await page.goto('http://localhost:8080/zehnfinger/');
  await page.waitForTimeout(400);
  if (await page.isVisible('#posture-start')) await page.click('#posture-start');
  await page.addStyleTag({ content: css });
  const out = new URL('.', import.meta.url).pathname;
  await page.evaluate((svg) => { const t = document.getElementById('lesson-tiles'); t.className = 'starmap'; t.innerHTML = svg;
    const a = document.getElementById('adaptive-tile'); a.hidden = false; a.innerHTML = '<span class="tile-title">Schwachstellen üben</span><kbd>e</kbd><kbd>r</kbd><kbd>ö</kbd>'; }, galaxy());
  await page.screenshot({ path: `${out}/1-sternenkarte-${theme}.png` });
  await page.evaluate((svg) => { document.body.dataset.screen = 'world'; document.getElementById('world-title').textContent = 'Welt 3 · Obere Reihe';
    document.getElementById('world-summary').textContent = '16/25 geschafft · ★ 37'; document.getElementById('world-back').textContent = 'Sternenkarte';
    const w = document.getElementById('world-lessons'); w.className = 'starmap'; w.innerHTML = svg; }, system());
  await page.screenshot({ path: `${out}/2-sternensystem-${theme}.png` });
  await page.evaluate((svg) => { document.getElementById('world-title').innerHTML = 'Planet <kbd>w</kbd> <kbd>o</kbd>';
    document.getElementById('world-summary').textContent = 'Obere Reihe · 1/5 geschafft · ★ 1'; document.getElementById('world-back').textContent = 'Obere Reihe';
    document.getElementById('world-lessons').innerHTML = svg; }, planet());
  await page.screenshot({ path: `${out}/3-planet-${theme}.png` });
  await page.close();
}
await browser.close();
