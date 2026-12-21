// Star map (DOM, decision 0038): Sternenkarte, Sternensystem and Planet as one SVG backdrop with positioned buttons.
import { EXERCISES, LESSON_BY_ID, WORLDS } from './lessons.js';
import { MASTER_RUNS, isMastered, lessonSummary, worldSummary } from './progress.js';
import { perfectText, starText } from './rewards.js';
import { span } from './lesson-overview-view.js';
import {
  MAP_SIZE, PLANET_SIZE, SUN_COLORS, SYSTEM_SIZE, SYSTEM_SUN, isSinglePlanetWorld, mapNodes, mapScene, pathD,
  planetExercises, planetLook, planetNodes, planetScene, systemNodes, systemScene,
} from './star-map.js';

/** @typedef {import('./progress.js').Progress} Progress */
/** @typedef {{x: number, y: number}} Point */
/** @typedef {{width: number, height: number}} Size */

const LOCKED_COLORS = /** @type {[string, string]} */ (['#5a6676', '#2a3240']);
const LOCKED_SUN = /** @type {[string, string]} */ (['#8592a3', '#3a4352']);

/** Small seeded random numbers for the star field (same sky on every render). @param {number} seed */
function lcg(seed) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

/**
 * Star field; every third star twinkles with its own duration and delay.
 * @param {number} seed @param {number} count @param {number} width @param {number} height
 */
function starField(seed, count, width, height) {
  const random = lcg(seed);
  let stars = '';
  for (let i = 0; i < count; i += 1) {
    const [x, y, r, o] = [random() * width, random() * height, random() * 1.4 + 0.4, 0.35 + random() * 0.6];
    const twinkle = i % 3 === 0 ? ` class="twinkle" style="animation-duration:${(3 + random() * 3).toFixed(1)}s;animation-delay:-${(random() * 6).toFixed(1)}s"` : '';
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"${twinkle}/>`;
  }
  return stars;
}

/** @param {string} id @param {[string, string]} colors @param {string} [cx] @param {string} [cy] */
const gradient = (id, [light, dark], cx = '35%', cy = '30%') =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;

/** @param {string} prefix ids must be unique in the document */
const filters = (prefix) => `<filter id="${prefix}-fog" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter><filter id="${prefix}-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14"/></filter>`;

/** @param {string} prefix @param {number} x @param {number} y @param {number} r */
const fog = (prefix, x, y, r) => `<g opacity=".55" filter="url(#${prefix}-fog)"><ellipse cx="${x - r * 0.4}" cy="${y + r * 0.2}" rx="${r}" ry="${r * 0.5}" fill="#8a97a8"/><ellipse cx="${x + r * 0.5}" cy="${y - r * 0.1}" rx="${r * 0.9}" ry="${r * 0.45}" fill="#8a97a8"/></g>`;
/** @param {number} x @param {number} y @param {number} [size] */
const lock = (x, y, size = 26) => `<text x="${x}" y="${y + size / 3}" text-anchor="middle" font-size="${size}">🔒</text>`;
/** @param {number} x @param {number} y */
const check = (x, y) => `<circle class="space-check" cx="${x}" cy="${y}" r="14"/><path d="M${x - 6} ${y} l4 5 l8 -9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Dotted route: dim through all nodes, bright up to `reached`. @param {Point[]} nodes @param {number} reached */
function route(nodes, reached) {
  const line = (/** @type {Point[]} */ points, /** @type {string} */ cls) =>
    (points.length > 1 ? `<path class="${cls}" d="M${points.map((p) => `${p.x} ${p.y}`).join(' L')}"/>` : '');
  return line(nodes, 'space-route') + line(nodes.slice(0, reached + 1), 'space-route reached');
}

const ROCKET = '<svg viewBox="-20 -28 40 64" aria-hidden="true"><path d="M0 -26 C10 -16 12 0 10 14 L-10 14 C-12 0 -10 -16 0 -26Z" fill="#e8eef6"/><circle cx="0" cy="-6" r="5" fill="#5CB8E0" stroke="#2f4f7a" stroke-width="2"/><path d="M-10 6 L-18 18 L-10 14Z M10 6 L18 18 L10 14Z" fill="#e0574f"/><path d="M-6 14 Q0 34 6 14Z" fill="#ffb347"/><path d="M-3 14 Q0 26 3 14Z" fill="#fff3b0"/></svg>';

/**
 * The scene: one SVG backdrop, buttons on top.
 * @param {Size} size @param {string} svg inner SVG markup
 */
function scene(size, svg) {
  const element = document.createElement('div');
  element.className = 'space-scene';
  element.style.aspectRatio = `${size.width} / ${size.height}`;
  element.innerHTML = `<svg class="space-sky" viewBox="0 0 ${size.width} ${size.height}" aria-hidden="true">${svg}</svg>`;
  return element;
}

/**
 * A button whose hit area (width × height in viewBox units) is centred on a node; labels follow below.
 * @param {Size} size @param {Point} node @param {number} width @param {number} height @param {boolean} open
 */
function nodeButton(size, node, width, height, open) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = open ? 'space-node' : 'space-node locked';
  button.disabled = !open;
  button.style.left = `${(node.x / size.width) * 100}%`;
  button.style.top = `${(node.y / size.height) * 100}%`;
  button.style.setProperty('--hit-w', String(width / 10));
  button.style.setProperty('--hit-h', String(height / 10));
  button.append(span('space-hit', ''));
  return button;
}

/**
 * Rocket beside the current node; flies there from `from` once when asked (decision 0038).
 * @param {HTMLElement} container @param {Size} size @param {Point} at @param {number} angle @param {Point|null} from
 */
function placeRocket(container, size, at, angle, from) {
  const rocket = document.createElement('div');
  rocket.className = 'rocket';
  rocket.innerHTML = ROCKET;
  const position = (/** @type {Point} */ p) => ({ left: `${(p.x / size.width) * 100}%`, top: `${(p.y / size.height) * 100}%` });
  Object.assign(rocket.style, position(at), { rotate: `${angle}deg` });
  container.append(rocket);
  if (from && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    rocket.animate([position(from), position(at)], { duration: 1200, easing: 'ease-in-out' });
  }
}

/** „done/total · ★ n“; the hidden word keeps the text readable aloud. @param {{done: number, total: number, stars: number}} summary */
function progressLine({ done, total, stars }) {
  const line = span('space-sub', `${done}/${total}`);
  line.append(span('visually-hidden', ' geschafft'), ' · ', span('space-stars', `★ ${stars}`));
  return line;
}

/** @param {string[]} keys @param {string} className */
function keyCaps(keys, className) {
  const caps = span(className, '');
  caps.append(...keys.map((key) => {
    const kbd = document.createElement('kbd');
    kbd.textContent = key;
    return kbd;
  }));
  return caps;
}

/**
 * Keys of a lesson as caps, or its title when it has more than 4 keys or is a Shift lesson.
 * @param {string} lessonId @param {string} [className]
 */
function lessonKeys(lessonId, className = 'space-keys') {
  const lesson = LESSON_BY_ID[lessonId];
  const asCaps = lesson.exercises[0].keys.length <= 4 && !lesson.exercises.some((e) => e.label === 'Bewegung ⇧');
  return asCaps ? keyCaps(lesson.title.split(' '), className) : span(className, lesson.title);
}

/**
 * Sternenkarte: each world a star system on one route.
 * @param {HTMLElement} container
 * @param {Progress} progress
 * @param {(worldIndex: number) => void} onOpen
 * @param {number|undefined} flightTo world whose opening the rocket flies to once
 */
export function renderStarMap(container, progress, onOpen, flightTo) {
  const worlds = mapScene(progress);
  const nodes = mapNodes(worlds.length);
  const current = worlds.findIndex((world) => world.current);
  const reached = current >= 0 ? current : worlds.map((world) => world.state !== 'locked').lastIndexOf(true);
  let svg = `<defs>${filters('map')}</defs>${starField(7, 140, MAP_SIZE.width, MAP_SIZE.height)}${route(nodes, reached)}`;
  /** @type {number[]} */ const outer = [];
  worlds.forEach((world, i) => {
    const { x, y } = nodes[i];
    const locked = world.state === 'locked';
    const lessons = WORLDS[i].lessons;
    const orbits = isSinglePlanetWorld(i) ? 1 : lessons.length;
    const [light, dark] = locked ? LOCKED_SUN : SUN_COLORS[i];
    let g = `<defs>${gradient(`map-sun${i}`, [light, dark], '50%', '50%')}</defs>`;
    if (!locked) g += `<circle cx="${x}" cy="${y}" r="34" fill="${dark}" opacity=".55" filter="url(#map-glow)"/>`;
    for (let k = 0; k < orbits; k += 1) {
      const r = 40 + k * 13;
      const angle = (k * 1.9 + i) % 6.28;
      const color = locked ? '#5a6676' : planetLook(i, k).colors[0];
      g += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.42}" fill="none" stroke="${locked ? '#4a5566' : '#9fb3cc'}" stroke-opacity=".45" stroke-width="1.3"/>`;
      g += `<circle cx="${(x + r * Math.cos(angle)).toFixed(1)}" cy="${(y + r * 0.42 * Math.sin(angle)).toFixed(1)}" r="${5 + (k % 2) * 2}" fill="${color}"/>`;
    }
    g += `<circle cx="${x}" cy="${y}" r="22" fill="url(#map-sun${i})"/>`;
    const r = 40 + (orbits - 1) * 13;
    outer.push(r);
    if (world.current) g += `<ellipse class="space-ring" cx="${x}" cy="${y}" rx="${r + 16}" ry="${r * 0.42 + 16}"/>`;
    if (locked) g += fog('map', x, y, 55) + lock(x, y);
    if (world.state === 'done') g += check(x + 30, y - 30);
    svg += `<g${locked ? ' opacity=".75"' : ''}>${g}</g>`;
  });
  const element = scene(MAP_SIZE, svg);
  worlds.forEach((world, i) => {
    const name = `Welt ${i + 1} · ${WORLDS[i].name}`;
    const button = nodeButton(MAP_SIZE, nodes[i], outer[i] * 2 + 20, outer[i] * 0.84 + 30, world.state !== 'locked');
    button.dataset.world = WORLDS[i].id;
    const label = span('space-label', `Welt ${i + 1}`);
    label.append(span('space-name', ` · ${WORLDS[i].name}`));
    button.append(label, world.state === 'locked' ? span('visually-hidden', 'Gesperrt') : progressLine(world));
    button.title = world.state === 'locked' ? `${name} – gesperrt` : name;
    button.addEventListener('click', () => onOpen(i));
    element.append(button);
  });
  if (current >= 0) {
    const at = { x: nodes[current].x - outer[current] - 40, y: nodes[current].y - 40 };
    const from = flightTo === current ? (current > 0 ? { x: nodes[current - 1].x, y: nodes[current - 1].y - 40 } : { x: 0, y: at.y }) : null;
    placeRocket(element, MAP_SIZE, at, 60, from);
  }
  container.replaceChildren(element);
}

/**
 * One planet body with its feature, used in a star system.
 * @param {string} id gradient id @param {Point} at @param {ReturnType<typeof planetLook>} look @param {boolean} locked
 */
function planetBody(id, { x, y }, look, locked) {
  const r = look.radius;
  const [light, dark] = locked ? LOCKED_COLORS : look.colors;
  let g = `<defs>${gradient(id, [light, dark])}<clipPath id="${id}-clip"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs>`;
  const ring = `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r * 0.35}" fill="none" stroke="${light}" stroke-width="5" opacity=".8" transform="rotate(-15 ${x} ${y})"`;
  if (look.feature === 'rings') g += `${ring} clip-path="inset(0 0 50% 0)"/>`;
  g += `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`;
  if (look.feature === 'rings') g += `${ring} clip-path="inset(50% 0 0 0)"/>`;
  if (look.feature === 'craters') {
    g += [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.22], [-0.05, 0.45, 0.12]]
      .map(([dx, dy, s]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${s * r}" fill="#000" opacity=".16"/>`).join('');
  }
  if (look.feature === 'moon') g += `<circle cx="${x + r * 1.3}" cy="${y - r * 0.8}" r="${r * 0.2}" fill="#c9d4e0"/>`;
  if (look.feature === 'stripes') {
    g += `<g clip-path="url(#${id}-clip)" opacity=".22">${[-0.45, 0, 0.45].map((dy) => `<rect x="${x - r}" y="${y + dy * r - r * 0.1}" width="${2 * r}" height="${r * 0.2}" fill="#fff"/>`).join('')}</g>`;
  }
  return g;
}

/**
 * Sternensystem: the lessons of a world as planets around its sun.
 * @param {HTMLElement} container
 * @param {number} worldIndex
 * @param {Progress} progress
 * @param {(lessonId: string) => void} onOpen
 * @param {string|undefined} flightTo lesson whose opening the rocket flies to once
 */
export function renderSystem(container, worldIndex, progress, onOpen, flightTo) {
  const lessons = systemScene(progress, worldIndex);
  const nodes = systemNodes(lessons.length);
  const current = lessons.findIndex((lesson) => lesson.current);
  const reached = current >= 0 ? current : lessons.map((lesson) => lesson.state !== 'locked').lastIndexOf(true);
  const [light, dark] = SUN_COLORS[worldIndex];
  const { x: sx, y: sy } = SYSTEM_SUN;
  let svg = `<defs>${filters('sys')}${gradient('sys-sun', [light, dark], '40%', '40%')}</defs>${starField(11, 150, SYSTEM_SIZE.width, SYSTEM_SIZE.height)}`;
  svg += `<circle cx="${sx}" cy="${sy}" r="170" fill="${dark}" opacity=".35" filter="url(#sys-glow)"/><circle cx="${sx}" cy="${sy}" r="130" fill="url(#sys-sun)"/>`;
  svg += nodes.map((node) => `<circle class="space-orbit" cx="${sx}" cy="${sy}" r="${node.orbit}"/>`).join('');
  svg += route(nodes, reached);
  const looks = lessons.map((_, i) => planetLook(worldIndex, i));
  lessons.forEach((lesson, i) => {
    const { x, y } = nodes[i];
    const r = looks[i].radius;
    const locked = lesson.state === 'locked';
    let g = '';
    if (lesson.current) g += `<circle class="space-ring" cx="${x}" cy="${y}" r="${r + 14}"/>`;
    g += planetBody(`sys-p${i}`, nodes[i], looks[i], locked);
    if (locked) g += fog('sys', x, y, r) + lock(x, y);
    if (lesson.state === 'done') g += check(x + r * 0.75, y - r * 0.75);
    svg += `<g${locked ? ' opacity=".75"' : ''}>${g}</g>`;
  });
  const element = scene(SYSTEM_SIZE, svg);
  lessons.forEach((lesson, i) => {
    const r = looks[i].radius;
    const button = nodeButton(SYSTEM_SIZE, nodes[i], 2 * r + 20, 2 * r + 20, lesson.state !== 'locked');
    button.dataset.lesson = lesson.lessonId;
    const title = `Planet ${LESSON_BY_ID[lesson.lessonId].title}`;
    button.title = lesson.state === 'locked' ? `${title} – gesperrt` : title;
    button.append(lessonKeys(lesson.lessonId), lesson.state === 'locked' ? span('visually-hidden', 'Gesperrt') : progressLine(lesson));
    button.addEventListener('click', () => onOpen(lesson.lessonId));
    element.append(button);
  });
  if (current >= 0) {
    const r = looks[current].radius;
    const at = { x: nodes[current].x - r - 45, y: nodes[current].y - r - 10 };
    const from = flightTo === lessons[current].lessonId
      ? (current > 0 ? { x: nodes[current - 1].x, y: nodes[current - 1].y } : { x: 40, y: sy }) : null;
    placeRocket(element, SYSTEM_SIZE, at, 50, from);
  }
  container.replaceChildren(element);
}

/** Symbol inside a station. @type {Record<Exclude<import('./lessons.js').ExerciseKind, 'drill'|'move'>, string>} */
const ICON = { new: '✨', combo: '🔀', words: '📖' };

/** @param {import('./lessons.js').Exercise} exercise */
function stationSymbol(exercise) {
  if (exercise.kind === 'drill') return exercise.keys.length <= 2 ? exercise.keys.join('') : '⌨️';
  if (exercise.kind === 'move') return exercise.label === 'Bewegung ⇧' ? '⇧' : exercise.keys[0];
  return ICON[exercise.kind];
}

/** @param {import('./lessons.js').Exercise} exercise */
const stationLabel = (exercise) => (exercise.kind === 'drill' ? exercise.keys.join(' ') : exercise.kind === 'move' ? 'Bewegung' : exercise.label);

/** Decor on the planet surface: craters, rocks, crystals. @param {string} shade */
function surfaceDecor(shade) {
  let g = '';
  for (const [x, y, r] of [[90, 330, 26], [210, 560, 18], [880, 300, 22], [930, 520, 30], [560, 590, 16], [400, 250, 12], [720, 240, 14], [60, 520, 14]]) {
    g += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.45}" fill="${shade}" opacity=".35"/><ellipse cx="${x}" cy="${y - r * 0.08}" rx="${r * 0.8}" ry="${r * 0.32}" fill="${shade}" opacity=".25"/>`;
  }
  for (const [x, y] of [[160, 420], [830, 420], [330, 600], [640, 300]]) {
    g += `<path d="M${x - 14} ${y} L${x - 6} ${y - 16} L${x + 4} ${y - 12} L${x + 14} ${y} Z" fill="${shade}" opacity=".45"/>`;
  }
  for (const [x, y] of [[300, 440], [760, 560]]) {
    g += `<path d="M${x} ${y} l-8 -26 l8 -12 l8 12 Z" fill="#9fe7ff" opacity=".85"/><path d="M${x + 10} ${y} l-5 -16 l5 -8 l5 8 Z" fill="#c9f2ff" opacity=".85"/>`;
  }
  return g;
}

/** Sky decor of a planet by its feature. @param {ReturnType<typeof planetLook>} look */
function skyDecor(look) {
  const [light, dark] = look.colors;
  if (look.feature === 'moon' || look.feature === 'craters') {
    return '<circle cx="860" cy="70" r="34" fill="#c9d4e0"/><circle cx="848" cy="62" r="7" fill="#000" opacity=".12"/><circle cx="872" cy="82" r="5" fill="#000" opacity=".12"/>';
  }
  if (look.feature === 'rings') {
    return `<circle cx="860" cy="75" r="26" fill="${dark}"/><ellipse cx="860" cy="75" rx="48" ry="10" fill="none" stroke="${light}" stroke-width="4" opacity=".8" transform="rotate(-15 860 75)"/>`;
  }
  return '<circle cx="140" cy="80" r="16" fill="#c9d4e0"/><circle cx="880" cy="60" r="10" fill="#e2b8ff"/>';
}

/**
 * Planet: the stations of a lesson (world 1: of the whole world) on a winding path.
 * @param {HTMLElement} container
 * @param {string} planetId lesson id or single-planet world id
 * @param {Progress} progress
 * @param {(exerciseIndex: number) => void} onStart
 * @param {(lessonId: string) => void} onIntro
 */
export function renderPlanet(container, planetId, progress, onStart, onIntro) {
  const stations = planetScene(progress, planetId);
  const nodes = planetNodes(stations.length);
  const first = EXERCISES[planetExercises(planetId)[0]];
  const lessonIndex = WORLDS[first.worldIndex].lessons.findIndex((lesson) => lesson.id === planetId);
  const look = planetLook(first.worldIndex, Math.max(0, lessonIndex));
  const [light, dark] = look.colors;
  const { width: W, height: H } = PLANET_SIZE;
  let svg = `<defs>${filters('pl')}${gradient('pl-ground', [light, dark], '50%', '0%')}<linearGradient id="pl-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070d1c" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".6"/></linearGradient></defs>`;
  svg += `<rect width="${W}" height="200" fill="url(#pl-sky)"/>${starField(23, 110, W, 260)}${skyDecor(look)}`;
  svg += `<ellipse cx="500" cy="1180" rx="1150" ry="1010" fill="url(#pl-ground)"/><ellipse cx="500" cy="1180" rx="1150" ry="1010" fill="none" stroke="${light}" stroke-opacity=".5" stroke-width="3"/>`;
  if (look.feature === 'stripes') svg += [300, 420, 540].map((y) => `<path d="M0 ${y} Q500 ${y - 60} 1000 ${y}" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="40"/>`).join('');
  svg += surfaceDecor('#1a0f30');
  const d = pathD(nodes);
  svg += `<path d="${d}" fill="none" stroke="#1a0f30" stroke-opacity=".45" stroke-width="30" stroke-linecap="round"/><path class="space-path" d="${d}"/>`;
  const R = 36;
  stations.forEach((station, i) => {
    const { x, y } = nodes[i];
    if (station.state === 'locked') {
      svg += `<circle cx="${x}" cy="${y}" r="${R}" fill="#2a2440" stroke="#4a4466" stroke-width="3"/>${lock(x + 24, y - 20, 18)}`;
    } else if ('intro' in station) {
      svg += `<circle class="space-station intro" cx="${x}" cy="${y}" r="${R}"/>`;
    } else if (station.state === 'done') {
      const mastered = isMastered(progress.exercises[EXERCISES[station.exerciseIndex].id]);
      svg += `<circle class="space-station done${mastered ? ' mastered' : ''}" cx="${x}" cy="${y}" r="${R}"/><path d="M${x + 20} ${y - R - 2} v-34" stroke="#e8eef6" stroke-width="3"/><path d="M${x + 21} ${y - R - 36} l22 7 l-22 7 Z" fill="#e0574f"/>`;
    } else {
      if (station.current) svg += `<circle class="space-ring" cx="${x}" cy="${y}" r="${R + 10}"/>`;
      svg += `<circle class="space-station" cx="${x}" cy="${y}" r="${R}"/>`;
    }
  });
  const element = scene(PLANET_SIZE, svg);
  stations.forEach((station, i) => {
    const open = station.state !== 'locked';
    const button = nodeButton(PLANET_SIZE, nodes[i], 2 * R + 8, 2 * R + 8, open);
    button.classList.add('stage', station.state);
    if (station.current) button.classList.add('current');
    if ('intro' in station) {
      button.classList.add('intro');
      button.dataset.intro = station.intro;
      button.title = open ? 'Zeigen' : 'Zeigen – gesperrt';
      /** @type {HTMLElement} */ (button.firstElementChild).append(span('space-symbol', '👀'));
      button.append(span('stage-label', 'Zeigen'), span('stage-status', ''));
      button.addEventListener('click', () => onIntro(station.intro));
    } else {
      const exercise = EXERCISES[station.exerciseIndex];
      const entry = progress.exercises[exercise.id];
      button.dataset.exercise = exercise.id;
      button.title = open ? exercise.label : `${exercise.label} – gesperrt`;
      /** @type {HTMLElement} */ (button.firstElementChild).append(span('space-symbol', stationSymbol(exercise)));
      button.append(span('stage-label', stationLabel(exercise)), open && entry ? span('stage-status tile-stars', starText(entry.stars)) : span('stage-status', ''));
      const runs = entry?.masterRuns ?? 0;
      const perfect = perfectText(entry);
      if (open && isMastered(entry)) {
        const trophy = span('stage-trophy', '🏆');
        trophy.setAttribute('aria-hidden', 'true');
        /** @type {HTMLElement} */ (button.firstElementChild).append(trophy);
        button.append(span('stage-master', 'Gemeistert'));
      } else if (open && perfect) {
        const medal = span('stage-medal', '🏅');
        medal.title = perfect;
        medal.setAttribute('aria-label', perfect);
        /** @type {HTMLElement} */ (button.firstElementChild).append(medal);
      }
      if (open && runs > 0 && runs < MASTER_RUNS) {
        const count = span('stage-master', `🏆 ${runs}/${MASTER_RUNS}`);
        count.setAttribute('aria-label', `${runs} von ${MASTER_RUNS} Meister-Läufen`);
        button.append(count);
      }
      button.addEventListener('click', () => onStart(station.exerciseIndex));
    }
    element.append(button);
  });
  const current = stations.findIndex((station) => station.current);
  if (current >= 0) placeRocket(element, PLANET_SIZE, { x: nodes[current].x - 62, y: nodes[current].y - 40 }, -10, null);
  container.replaceChildren(element);
}

/** Name of a planet: „Planet Grundreihe“ for world 1, else „Planet “ + the lesson title. @param {string} planetId */
export function planetName(planetId) {
  const world = WORLDS.find((w) => w.id === planetId);
  return world ? `Planet ${world.name}` : `Planet ${LESSON_BY_ID[planetId].title}`;
}

/** „ · 🏆 n gemeistert“ when n > 0 (decision 0047). @param {number} mastered */
const masteredText = (mastered) => (mastered > 0 ? ` · 🏆 ${mastered} gemeistert` : '');

/**
 * Headings of the system screen.
 * @param {HTMLElement} title @param {HTMLElement} summary @param {number} worldIndex @param {Progress} progress
 */
export function renderSystemHead(title, summary, worldIndex, progress) {
  const { done, total, stars, mastered } = worldSummary(progress, worldIndex);
  title.textContent = `Welt ${worldIndex + 1} · ${WORLDS[worldIndex].name}`;
  summary.textContent = `${done}/${total} geschafft · ★ ${stars}${masteredText(mastered)}`;
}

/**
 * Headings of the planet screen.
 * @param {HTMLElement} title @param {HTMLElement} summary @param {string} planetId @param {Progress} progress
 */
export function renderPlanetHead(title, summary, planetId, progress) {
  const worldIndex = WORLDS.findIndex((w) => w.id === planetId);
  if (worldIndex >= 0) {
    title.textContent = planetName(planetId);
  } else {
    title.replaceChildren('Planet ', lessonKeys(planetId, 'title-keys'));
  }
  const exercise = EXERCISES[planetExercises(planetId)[0]];
  const { done, total, stars, mastered } = worldIndex >= 0 ? worldSummary(progress, worldIndex) : lessonSummary(progress, planetId);
  summary.textContent = `${WORLDS[exercise.worldIndex].name} · ${done}/${total} geschafft · ★ ${stars}${masteredText(mastered)}`;
}

/**
 * Breadcrumb trail: every part but the last is a link-like button.
 * @param {HTMLElement} nav @param {{label: string, onClick?: () => void}[]} parts
 */
export function renderCrumbs(nav, parts) {
  nav.replaceChildren(...parts.flatMap((part, i) => {
    /** @type {HTMLElement} */ let item;
    if (part.onClick) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'crumb';
      button.textContent = part.label;
      button.addEventListener('click', part.onClick);
      item = button;
    } else {
      item = span('crumb-current', part.label);
      item.setAttribute('aria-current', 'page');
    }
    return i === 0 ? [item] : [span('crumb-sep', '›'), item];
  }));
}
