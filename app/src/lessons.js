// The course in worlds, lessons and exercises (decisions 0028, 0031). Pure data.

/** @typedef {'drill'|'move'|'new'|'combo'|'words'} ExerciseKind */
/** @typedef {{id: string, kind: ExerciseKind, keys: string[], label: string, worldIndex: number, lessonId: string}} Exercise */
/** @typedef {{id: string, title: string, intro: boolean, exercises: Exercise[]}} Lesson */
/** @typedef {{id: string, name: string, lessons: Lesson[]}} World */

const LEFT_CAPITALS = [...'QWERTASDFGYXCVB'];
const RIGHT_CAPITALS = [...'ZUIOPÜHJKLÖÄNM'];

/**
 * @typedef {object} LessonSpec
 * @property {string} id
 * @property {string} title
 * @property {string[]} keys
 * @property {string[][]} moves keys of each Bewegung exercise
 * @property {ExerciseKind[]} stages after the Bewegung exercises; ['drill'] for a home-row lesson
 */

/** @param {string} id @param {string} keys @returns {LessonSpec} */
const drill = (id, keys) => ({ id, title: [...keys].join(' '), keys: [...keys], moves: [], stages: ['drill'] });

/** @param {string} id @param {string} keys @returns {LessonSpec} */
const staged = (id, keys) => ({
  id, title: [...keys].join(' '), keys: [...keys], moves: [...keys].map((key) => [key]),
  stages: keys.length > 1 ? ['new', 'combo', 'words'] : ['combo', 'words'],
});

/** @type {{id: string, name: string, lessons: LessonSpec[]}[]} */
const COURSE = [
  { id: 'w1', name: 'Grundreihe', lessons: [
    drill('fj', 'fj'), drill('dk', 'dk'), drill('fjdk', 'fjdk'), drill('sl', 'sl'),
    drill('fjdksl', 'fjdksl'), drill('ao', 'aö'), drill('home', 'asdfjklö'),
  ] },
  { id: 'w2', name: 'Zeigefinger-Strecke', lessons: [staged('gh', 'gh')] },
  { id: 'w3', name: 'Obere Reihe', lessons: [staged('ei', 'ei'), staged('ru', 'ru'), staged('tz', 'tz'), staged('wo', 'wo'), staged('qp', 'qp')] },
  { id: 'w4', name: 'Untere Reihe', lessons: [staged('vm', 'vm'), staged('bn', 'bn'), staged('cx', 'cx'), staged('y', 'y')] },
  { id: 'w5', name: 'Sonderzeichen', lessons: [staged('punct', ',.-'), staged('umlaut', 'äüß')] },
  { id: 'w6', name: 'Großbuchstaben', lessons: [
    { id: 'shiftR', title: 'Shift rechts', keys: LEFT_CAPITALS, moves: [[...'ASDF']], stages: ['new', 'combo'] },
    { id: 'shiftL', title: 'Shift links', keys: RIGHT_CAPITALS, moves: [[...'JKLÖ']], stages: ['new', 'combo'] },
    { id: 'caps-mix', title: 'Beide Shift-Tasten', keys: [...LEFT_CAPITALS, ...RIGHT_CAPITALS], moves: [], stages: ['combo'] },
    { id: 'caps-words', title: 'Wörter mit Großbuchstaben', keys: [...LEFT_CAPITALS, ...RIGHT_CAPITALS], moves: [], stages: ['words'] },
  ] },
];

/** @type {Record<Exclude<ExerciseKind, 'drill'|'move'>, string>} */
const STAGE_LABEL = { new: 'Neue Tasten', combo: 'Kombination', words: 'Wörter' };

/** @param {string} key */
const isCapital = (key) => key !== key.toLowerCase();

/** @type {World[]} */
export const WORLDS = COURSE.map((world, worldIndex) => ({
  id: world.id,
  name: world.name,
  lessons: world.lessons.map((spec) => {
    const single = spec.moves.length + spec.stages.length === 1;
    /** @type {Exercise[]} */
    const exercises = [
      ...spec.moves.map((keys, n) => /** @type {Exercise} */ ({
        id: `${spec.id}-move-${n + 1}`, kind: 'move', keys,
        label: isCapital(keys[0]) ? 'Bewegung ⇧' : `Bewegung ${keys[0]}`, worldIndex, lessonId: spec.id,
      })),
      ...spec.stages.map((kind) => /** @type {Exercise} */ ({
        id: single ? spec.id : `${spec.id}-${kind}`, kind, keys: spec.keys,
        label: kind === 'drill' || kind === 'move' ? spec.title : STAGE_LABEL[kind], worldIndex, lessonId: spec.id,
      })),
    ];
    return { id: spec.id, title: spec.title, intro: worldIndex > 0 && spec.moves.length > 0, exercises };
  }),
}));

/** All exercises in course order. */
export const EXERCISES = WORLDS.flatMap((world) => world.lessons.flatMap((lesson) => lesson.exercises));

/** @type {Record<string, Lesson>} */
export const LESSON_BY_ID = Object.fromEntries(WORLDS.flatMap((world) => world.lessons.map((lesson) => [lesson.id, lesson])));

/**
 * Characters usable in the exercise at `exerciseIndex`: keys of all exercises so far, space,
 * and for capitals also their lowercase letters.
 * @param {number} exerciseIndex
 * @returns {Set<string>}
 */
export function learnedChars(exerciseIndex) {
  const keys = EXERCISES.slice(0, exerciseIndex + 1).flatMap((exercise) => exercise.keys);
  return new Set([' ', ...keys, ...keys.map((key) => key.toLowerCase())]);
}

/**
 * Title of an exercise, e.g. „Obere Reihe · e i · Bewegung e“, for a home-row drill „Grundreihe · f j“.
 * @param {Exercise} exercise
 * @returns {string}
 */
export function exerciseTitle(exercise) {
  const world = WORLDS[exercise.worldIndex].name;
  const lesson = LESSON_BY_ID[exercise.lessonId].title;
  return exercise.kind === 'drill' ? `${world} · ${lesson}` : `${world} · ${lesson} · ${exercise.label}`;
}
