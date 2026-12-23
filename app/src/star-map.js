// Star map (decision 0038): layout, looks and states of the three levels Sternenkarte → Sternensystem → Planet. Pure.
import { EXERCISES, WORLDS } from './lessons.js';
import { isDone, isUnlocked, lessonSummary, worldSummary, worldUnlocked } from './progress.js';

/** @typedef {import('./progress.js').Progress} Progress */
/** @typedef {[string, string]} ColorPair light and dark stop of a radial gradient */
/** @typedef {'locked'|'open'|'done'} NodeState */
/** @typedef {'rings'|'craters'|'moon'|'stripes'} Feature */

/** Scene sizes in viewBox units; labels must fit inside (tested). */
export const MAP_SIZE = { width: 1000, height: 560 };
export const SYSTEM_SIZE = { width: 1000, height: 560 };
export const PLANET_SIZE = { width: 1000, height: 620 };

/** Room a label needs: half its width and its height below the node centre. */
export const LABEL = {
  map: { halfWidth: 100, below: 120 },
  system: { halfWidth: 60, below: 125 },
  planet: { halfWidth: 60, below: 105 },
};

/** One sun colour per world. @type {ColorPair[]} */
export const SUN_COLORS = [
  ['#fff6c8', '#ffb347'], ['#ffe0c8', '#ff7a45'], ['#e6f4ff', '#5ab0ff'],
  ['#f3e0ff', '#b06bff'], ['#ffe0ea', '#ff5f8a'], ['#fffbe0', '#f5d443'],
];

/** @type {ColorPair[]} */
export const PLANET_COLORS = [
  ['#9fe0c0', '#2f7a5a'], ['#ffc48a', '#b4572a'], ['#a8d0ff', '#2f4fa8'], ['#e2b8ff', '#6b3aa8'],
  ['#ff9fb6', '#a83a5a'], ['#fff0a0', '#a88a2a'], ['#a0f0f0', '#2a8a8a'],
];

/** @type {Feature[]} */
export const FEATURES = ['rings', 'craters', 'moon', 'stripes'];

/** Sun of a star system, left of the scene. */
export const SYSTEM_SUN = { x: -60, y: 300 };

/**
 * World 1 has one exercise per lesson: its lessons merge into one planet with the world id (0038).
 * @param {number} worldIndex
 */
const isMergedWorld = (worldIndex) => WORLDS[worldIndex].lessons.every((lesson) => lesson.exercises.length === 1);

/**
 * A world with one planet (merged, or a single lesson) skips its star system (0064).
 * @param {number} worldIndex
 */
export const isSinglePlanetWorld = (worldIndex) => WORLDS[worldIndex].lessons.length === 1 || isMergedWorld(worldIndex);

/**
 * Planet id of an exercise: the lesson id, or the world id for a merged world.
 * @param {import('./lessons.js').Exercise} exercise
 */
export const planetOf = (exercise) => (isMergedWorld(exercise.worldIndex) ? WORLDS[exercise.worldIndex].id : exercise.lessonId);

/**
 * The only planet of a single-planet world.
 * @param {number} worldIndex
 */
export const worldPlanet = (worldIndex) => (isMergedWorld(worldIndex) ? WORLDS[worldIndex].id : WORLDS[worldIndex].lessons[0].id);

/**
 * Exercise indices of a planet, in course order.
 * @param {string} planetId lesson id or single-planet world id
 */
export function planetExercises(planetId) {
  return EXERCISES.flatMap((exercise, index) => (planetOf(exercise) === planetId ? [index] : []));
}

/**
 * Systems zigzag from left to right.
 * @param {number} worldCount
 * @returns {{x: number, y: number}[]}
 */
export function mapNodes(worldCount) {
  const wobble = [0, 10, -30, -30, 0, -10, 20];
  return Array.from({ length: worldCount }, (_, i) => ({
    x: worldCount === 1 ? 500 : Math.round(120 + (760 * i) / (worldCount - 1)),
    y: (i % 2 === 0 ? 390 : 170) + wobble[i % wobble.length],
  }));
}

/**
 * Planets on orbits around the sun, alternately above and below its centre line.
 * @param {number} lessonCount
 * @returns {{x: number, y: number, orbit: number}[]}
 */
export function systemNodes(lessonCount) {
  const step = lessonCount > 1 ? Math.min(150, 730 / (lessonCount - 1)) : 150;
  return Array.from({ length: lessonCount }, (_, k) => {
    const orbit = 210 + step * k;
    const dy = k % 2 === 0 ? -(110 + Math.min(k, 2) * 35) : 110;
    const angle = Math.asin(dy / orbit);
    return {
      x: Math.round(SYSTEM_SUN.x + orbit * Math.cos(angle)),
      y: Math.round(SYSTEM_SUN.y + orbit * Math.sin(angle)),
      orbit: Math.round(orbit),
    };
  });
}

/**
 * Stations on a winding path across the planet surface.
 * @param {number} stationCount
 * @returns {{x: number, y: number}[]}
 */
export function planetNodes(stationCount) {
  return Array.from({ length: stationCount }, (_, i) => ({
    x: stationCount === 1 ? 500 : Math.round(110 + (780 * i) / (stationCount - 1)),
    y: i % 2 === 0 ? 450 : 340,
  }));
}

/**
 * Smooth path through the nodes (horizontal tangents at each node).
 * @param {{x: number, y: number}[]} nodes
 */
export function pathD(nodes) {
  return nodes.map((node, i) => {
    if (i === 0) return `M${node.x} ${node.y}`;
    const previous = nodes[i - 1];
    const mid = (previous.x + node.x) / 2;
    return `C${mid} ${previous.y} ${mid} ${node.y} ${node.x} ${node.y}`;
  }).join(' ');
}

/**
 * Look of a planet; neighbours in one system differ in colour and feature.
 * @param {number} worldIndex
 * @param {number} lessonIndex
 * @returns {{colors: ColorPair, feature: Feature, radius: number}}
 */
export function planetLook(worldIndex, lessonIndex) {
  return {
    colors: PLANET_COLORS[(worldIndex * 3 + lessonIndex) % PLANET_COLORS.length],
    feature: FEATURES[(worldIndex + lessonIndex) % FEATURES.length],
    radius: 40 + ((worldIndex * 5 + lessonIndex * 7) % 13),
  };
}

/**
 * @param {boolean} open
 * @param {number} done
 * @param {number} total
 * @returns {NodeState}
 */
const stateOf = (open, done, total) => (!open ? 'locked' : done === total ? 'done' : 'open');

/**
 * @template {{state: NodeState}} T
 * @param {T[]} items
 * @returns {(T & {current: boolean})[]} the first open, not done item is current
 */
function markCurrent(items) {
  const current = items.findIndex((item) => item.state === 'open');
  return items.map((item, i) => ({ ...item, current: i === current }));
}

/**
 * @param {Progress} progress
 * @returns {{state: NodeState, current: boolean, done: number, total: number, stars: number}[]} per world
 */
export function mapScene(progress) {
  return markCurrent(WORLDS.map((_, index) => {
    const { done, total, stars } = worldSummary(progress, index);
    return { state: stateOf(worldUnlocked(progress, index), done, total), done, total, stars };
  }));
}

/**
 * @param {Progress} progress
 * @param {number} worldIndex
 * @returns {{lessonId: string, state: NodeState, current: boolean, done: number, total: number, stars: number}[]} per lesson
 */
export function systemScene(progress, worldIndex) {
  return markCurrent(WORLDS[worldIndex].lessons.map((lesson) => {
    const { done, total, stars } = lessonSummary(progress, lesson.id);
    const first = EXERCISES.findIndex((exercise) => exercise.lessonId === lesson.id);
    return { lessonId: lesson.id, state: stateOf(isUnlocked(progress, first), done, total), done, total, stars };
  }));
}

/**
 * @typedef {{intro: string, state: NodeState, current: false}} IntroStation Zeigen of a lesson, never done
 * @typedef {{exerciseIndex: number, state: NodeState, current: boolean, stars: number}} ExerciseStation
 */

/**
 * Stations of a planet: Zeigen first (if the lesson has one), then its exercises.
 * @param {Progress} progress
 * @param {string} planetId
 * @returns {(IntroStation|ExerciseStation)[]}
 */
export function planetScene(progress, planetId) {
  const indices = planetExercises(planetId);
  const exercises = markCurrent(indices.map((index) => ({
    exerciseIndex: index,
    state: stateOf(isUnlocked(progress, index), isDone(progress, index) ? 1 : 0, 1),
    stars: progress.exercises[EXERCISES[index].id]?.stars ?? 0,
  })));
  const lesson = WORLDS[EXERCISES[indices[0]].worldIndex].lessons.find((l) => l.id === planetId);
  if (!lesson?.intro) return exercises;
  const firstMove = indices.find((index) => EXERCISES[index].kind === 'move') ?? indices[0];
  /** @type {IntroStation} */
  const intro = { intro: planetId, state: isUnlocked(progress, firstMove) ? 'open' : 'locked', current: false };
  return [intro, ...exercises];
}

/**
 * What a result opened: a world (for the rocket flight on the map) and a lesson of a star system.
 * @param {Progress} before
 * @param {Progress} after
 * @returns {{worldIndex?: number, lessonId?: string}}
 */
export function newlyOpened(before, after) {
  /** @type {{worldIndex?: number, lessonId?: string}} */ const opened = {};
  WORLDS.forEach((world, worldIndex) => {
    if (!worldUnlocked(before, worldIndex) && worldUnlocked(after, worldIndex)) opened.worldIndex = worldIndex;
    if (isSinglePlanetWorld(worldIndex)) return;
    for (const lesson of world.lessons) {
      const first = EXERCISES.findIndex((exercise) => exercise.lessonId === lesson.id);
      if (!isUnlocked(before, first) && isUnlocked(after, first)) opened.lessonId = lesson.id;
    }
  });
  return opened;
}
