import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURES, LABEL, MAP_SIZE, PLANET_COLORS, PLANET_SIZE, SUN_COLORS, SYSTEM_SIZE,
  isSinglePlanetWorld, mapNodes, mapScene, newlyOpened, pathD, planetExercises, planetLook, planetNodes, planetOf, planetScene, systemNodes, systemScene, worldPlanet,
} from '../../app/src/star-map.js';
import { EXERCISES, WORLDS } from '../../app/src/lessons.js';
import { emptyProgress, recordResult } from '../../app/src/progress.js';

/** @param {import('../../app/src/progress.js').Progress} progress @param {number} count passes the first `count` exercises */
function passFirst(progress, count) {
  for (const exercise of EXERCISES.slice(0, count)) {
    progress = recordResult(progress, exercise.id, { accuracy: 1, speed: 100, textLength: 80, errorCount: 0 });
  }
  return progress;
}

/**
 * @param {{x: number, y: number}[]} nodes
 * @param {{width: number, height: number}} size
 * @param {{halfWidth: number, below: number}} label
 * @param {number} minDistance
 */
function assertLayout(nodes, size, label, minDistance) {
  for (const { x, y } of nodes) {
    assert.ok(x - label.halfWidth >= 0 && x + label.halfWidth <= size.width, `x ${x}`);
    assert.ok(y - 60 >= 0 && y + label.below <= size.height, `y ${y}`);
  }
  for (let i = 1; i < nodes.length; i += 1) {
    assert.ok(Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y) >= minDistance, `distance ${i}`);
  }
}

test('nodes and their labels fit the scene for 1–7 items and keep apart', () => {
  for (let n = 1; n <= 7; n += 1) {
    assertLayout(mapNodes(n), MAP_SIZE, LABEL.map, 150);
    assertLayout(systemNodes(n), SYSTEM_SIZE, LABEL.system, 150);
    assertLayout(planetNodes(n), PLANET_SIZE, LABEL.planet, 120);
  }
  assert.deepEqual(systemNodes(5).map((node) => node.orbit), [210, 360, 510, 660, 810]);
});

test('pathD draws one smooth segment per node', () => {
  assert.equal(pathD([{ x: 0, y: 10 }, { x: 100, y: 50 }]), 'M0 10 C50 10 50 50 100 50');
});

test('palettes: a sun per world, enough planet colours and four features', () => {
  assert.equal(SUN_COLORS.length, WORLDS.length);
  assert.ok(PLANET_COLORS.length >= 6);
  assert.deepEqual(FEATURES, ['rings', 'craters', 'moon', 'stripes']);
});

test('planetLook is deterministic and neighbours differ', () => {
  assert.deepEqual(planetLook(2, 3), planetLook(2, 3));
  WORLDS.forEach((world, w) => {
    for (let l = 1; l < world.lessons.length; l += 1) {
      const [a, b] = [planetLook(w, l - 1), planetLook(w, l)];
      assert.notDeepEqual(a.colors, b.colors);
      assert.notEqual(a.feature, b.feature);
    }
  });
});

test('world 1 is one planet with 7 stations; other planets are lessons', () => {
  assert.equal(planetOf(EXERCISES[0]), 'w1');
  assert.equal(planetExercises('w1').length, 7);
  assert.equal(planetScene(emptyProgress(), 'w1').length, 7);
  assert.equal(planetOf(EXERCISES[7]), 'gh');
});

test('worlds with one planet skip their star system (0064)', () => {
  assert.deepEqual(WORLDS.map((_, i) => isSinglePlanetWorld(i)), [true, true, false, false, false, false]);
  assert.equal(worldPlanet(0), 'w1');
  assert.equal(worldPlanet(1), 'gh');
});

test('empty progress: world 1 and fj open and current, the rest locked', () => {
  const progress = emptyProgress();
  const map = mapScene(progress);
  assert.deepEqual(map.map((world) => world.state), ['open', 'locked', 'locked', 'locked', 'locked', 'locked']);
  assert.deepEqual(map.map((world) => world.current), [true, false, false, false, false, false]);
  const stations = planetScene(progress, 'w1');
  assert.deepEqual(stations.map((s) => s.state), ['open', 'locked', 'locked', 'locked', 'locked', 'locked', 'locked']);
  assert.equal(stations[0].current, true);
  assert.deepEqual(systemScene(progress, 2).map((lesson) => lesson.state), ['locked', 'locked', 'locked', 'locked', 'locked']);
});

test('partial progress: done worlds and lessons, current is the first open, not done item', () => {
  const progress = passFirst(emptyProgress(), 7 + 5 + 5 + 1); // world 1, world 2, lesson ei, ru-move-1
  const map = mapScene(progress);
  assert.deepEqual(map.slice(0, 4).map((world) => world.state), ['done', 'done', 'open', 'locked']);
  assert.equal(map.findIndex((world) => world.current), 2);
  assert.deepEqual(map[2], { state: 'open', current: true, done: 6, total: 25, stars: 18 });
  const system = systemScene(progress, 2);
  assert.deepEqual(system.map((lesson) => lesson.state), ['done', 'open', 'locked', 'locked', 'locked']);
  assert.deepEqual(system.map((lesson) => lesson.current), [false, true, false, false, false]);
  const stations = planetScene(progress, 'ru');
  assert.deepEqual(stations[0], { intro: 'ru', state: 'open', current: false });
  assert.deepEqual(stations.slice(1).map((s) => s.state), ['done', 'open', 'locked', 'locked', 'locked']);
  assert.deepEqual(stations.map((s) => s.current), [false, false, true, false, false, false]);
  assert.equal(/** @type {{stars: number}} */ (stations[1]).stars, 3);
  assert.equal(planetScene(progress, 'tz')[0].state, 'locked');
});

test('full progress: everything done, nothing current', () => {
  const progress = passFirst(emptyProgress(), EXERCISES.length);
  assert.ok(mapScene(progress).every((world) => world.state === 'done' && !world.current));
  assert.ok(systemScene(progress, 5).every((lesson) => lesson.state === 'done' && !lesson.current));
  assert.ok(planetScene(progress, 'qp').every((station) => !station.current));
});

test('newlyOpened: nothing, a new lesson, a new world with its first lesson', () => {
  const start = passFirst(emptyProgress(), 9);
  assert.deepEqual(newlyOpened(start, passFirst(start, 9)), {});
  assert.deepEqual(newlyOpened(start, passFirst(start, 1)), {});
  const beforeEi = passFirst(emptyProgress(), 7 + 4);
  assert.deepEqual(newlyOpened(beforeEi, passFirst(beforeEi, 12)), { worldIndex: 2, lessonId: 'ei' });
  const beforeRu = passFirst(emptyProgress(), 7 + 5 + 4);
  assert.deepEqual(newlyOpened(beforeRu, passFirst(beforeRu, 17)), { lessonId: 'ru' });
  const beforeGh = passFirst(emptyProgress(), 6);
  assert.deepEqual(newlyOpened(beforeGh, passFirst(beforeGh, 7)), { worldIndex: 1 });
});
