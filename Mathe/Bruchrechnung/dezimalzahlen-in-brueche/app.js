const dailyGoal = 5;
const accuracyWindow = 10;
const maxDenominatorExponent = 4;
const dailyRates = [
  {below: dailyGoal, points: 1, label: '1'},
  {below: 15, points: 1 / 2, label: '½'},
  {below: 30, points: 1 / 4, label: '¼'},
  {below: 50, points: 1 / 8, label: '⅛'},
  {below: Infinity, points: 1 / 16, label: '1/16'}
];
const milestones = Array.from({length: 19}, (_, index) => (index + 1) * 10);
const berlinDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit'
});
const pointFormat = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 4});
const percentFormat = new Intl.NumberFormat('de-DE', {style: 'percent', maximumFractionDigits: 1});
const rateFor = points => dailyRates.find(stage => points < stage.below);
const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

function dayOf(timestamp = Date.now()) {
  const parts = berlinDate.formatToParts(timestamp);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

function gcd(a, b) { return b ? gcd(b, a % b) : a; }

function newTask() {
  const places = randomInt(1, maxDenominatorExponent);
  const denominator = 10 ** places;
  let numerator;
  do { numerator = randomInt(1, denominator - 1); } while (gcd(numerator, denominator) === 1);
  return {numerator, places, stage: 1, draft: [['', ''], ['', '']], mistakes: [], hint: false};
}

const decimalFor = task => '0,' + String(task.numerator).padStart(task.places, '0');
const integer = value => /^\d+$/.test(value.trim()) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
function expected(task, stage = task.stage) {
  const denominator = 10 ** task.places;
  const divisor = stage === 1 ? 1 : gcd(task.numerator, denominator);
  return [task.numerator / divisor, denominator / divisor];
}
function classify(task, draft = task.draft[task.stage - 1]) {
  const [numerator, denominator] = draft.map(integer);
  if (numerator === null || denominator === null || denominator === 0) return 'invalid';
  const [wantedNumerator, wantedDenominator] = expected(task);
  if (numerator === wantedNumerator && denominator === wantedDenominator) return 'correct';
  if (numerator * wantedDenominator === wantedNumerator * denominator) return task.stage === 1 ? 'denominator' : 'reduce';
  return 'wrong';
}
const validDraft = value => typeof value === 'string' && value.length <= 8;
function validTask(task) {
  return Number.isInteger(task?.places) && task.places >= 1 && task.places <= maxDenominatorExponent
    && Number.isInteger(task.numerator) && task.numerator > 0 && task.numerator < 10 ** task.places
    && gcd(task.numerator, 10 ** task.places) > 1 && [1, 2].includes(task.stage)
    && Array.isArray(task.draft) && task.draft.length === 2
    && task.draft.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(validDraft))
    && (task.stage === 1 || task.draft[0].map(integer).every((value, i) => value === expected(task, 1)[i]))
    && typeof task.hint === 'boolean' && Array.isArray(task.mistakes)
    && task.mistakes.every(value => typeof value === 'string' && value.length <= 20);
}
function validate(state) {
  return Array.isArray(state?.history)
    && (state.current === null ? state.history.length > 0 : validTask(state.current))
    && state.history.every(task => validTask(task) && typeof task.revealed === 'boolean'
      && typeof task.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.day)
      && (task.revealed || (task.stage === 2 && classify(task) === 'correct')));
}

const quality = task => task.revealed ? 0 : 2 ** -(task.mistakes.length + Number(task.hint));
const accuracyColor = ratio => ratio === null ? 'gray' : ratio < .5 ? 'red' : ratio <= .75 ? 'yellow' : 'green';

function summarize(history) {
  const pointsByDay = new Map();
  let total = 0;
  let lastCredit = 0;
  for (const task of history) {
    const previous = pointsByDay.get(task.day) ?? 0;
    lastCredit = quality(task) * rateFor(previous).points;
    pointsByDay.set(task.day, previous + lastCredit);
    total += lastCredit;
  }
  const recent = history.slice(-accuracyWindow);
  const ratio = recent.length ? recent.reduce((sum, task) => sum + quality(task), 0) / recent.length : null;
  const colors = [accuracyColor(ratio), ...milestones.map(goal => {
    if (total >= goal) return 'green';
    return total >= goal - 5 ? 'yellow' : 'gray';
  })];
  return {pointsByDay, total, lastCredit, ratio, recentCount: recent.length, colors};
}

const form = q('[data-form]');
const controls = q('[data-controls]');
const answers = [...root.querySelectorAll('[data-answer]')];
const answer = answers[0];
const submit = q('[data-submit]');
const hint = q('[data-hint]');
const reveal = q('[data-reveal]');
const feedback = q('[data-feedback]');
const retry = q('[data-retry]');
const markers = milestones.map(() => document.createElement('span'));
q('[data-milestones]').append(...markers);

let state;
let progress;
let unsaved = false;
let displayedDay;
const bridge = createEduloBridge({
  root,
  widgetId: 'dezimalzahlen-in-zehnerbrueche',
  stateVersion: 1,
  scoreCount: 1 + milestones.length,
  fresh: () => ({current: newTask(), history: []}),
  validate,
  onStatus: ({text, error, mode}) => {
    q('[data-storage-panel]').hidden = !error && mode !== 'editor';
    q('[data-storage]').textContent = text;
    retry.hidden = !error;
    retry.textContent = unsaved ? 'Erneut speichern' : 'Erneut laden';
    if (!error) unsaved = false;
  }
});

function save(queued = false) {
  unsaved = true;
  if (queued) bridge.queueSave(state, progress.colors);
  else {
    try { bridge.save(state, progress.colors); }
    catch { /* The bridge reports the failure and preserves the pending exercise. */ }
  }
}

function pointsLabel(points) {
  if (points > 0 && points < .0001) return '< 0,0001';
  return pointFormat.format(Math.floor(points * 10_000) / 10_000);
}

function accuracyLabel(ratio) {
  if (ratio === null) return '–';
  const rounded = Math.round(ratio * 1000) / 1000;
  if (rounded === .5 && ratio < .5) return '< ' + percentFormat.format(.5);
  if (rounded === .75 && ratio > .75) return '> ' + percentFormat.format(.75);
  return percentFormat.format(ratio);
}

function hintFor(task) {
  if (task.stage === 1) return 'Zähle alle ' + task.places + ' Nachkommastellen, auch die Nullen. Der Nenner ist deshalb ' + (10 ** task.places) + '. Die Ziffern nach dem Komma bilden den Zähler.';
  return 'Teile Zähler und Nenner durch dieselbe Zahl größer als 1. Prüfe danach, ob beide noch einen gemeinsamen Teiler haben.';
}
const corrections = {
  invalid: 'Gib oben und unten ganze Zahlen ein. Der Nenner muss größer als 0 sein.',
  denominator: 'Der Wert stimmt. Verwende zuerst den Nenner passend zu allen angezeigten Nachkommastellen: ',
  reduce: 'Der Wert stimmt. Der Bruch lässt sich noch kürzen. Teile Zähler und Nenner durch ihren größten gemeinsamen Teiler.',
  wrong: 'Das passt noch nicht. Prüfe Zähler und Nenner und versuche es erneut.'
};
function showFeedback(text, kind = '') {
  if (feedback.textContent !== text) feedback.textContent = text;
  feedback.dataset.kind = kind;
  answers.forEach(input => {
    if (kind === 'error') input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  });
}
function renderTask() {
  const complete = state.current === null;
  const task = state.current ?? state.history.at(-1);
  const second = task.stage === 2 || complete;
  q('[data-decimal]').textContent = decimalFor(task);
  q('[data-step]').textContent = second ? '2. Kürze den Bruch vollständig.' : '1. Schreibe die Dezimalzahl als Zehnerbruch.';
  q('[data-step-note]').textContent = second ? 'Zähler und Nenner dürfen keinen gemeinsamen Teiler größer als 1 mehr haben.' : 'Verwende genau so viele Nullen im Nenner, wie die Zahl Nachkommastellen zeigt.';
  q('[data-accepted]').hidden = !second;
  q('[data-accepted-numerator]').textContent = task.numerator;
  q('[data-accepted-denominator]').textContent = 10 ** task.places;
  q('[data-accepted-fraction]').setAttribute('aria-label', task.numerator + ' durch ' + 10 ** task.places);
  q('[data-answer-group]').setAttribute('aria-label', second ? 'Vollständig gekürzter Bruch' : 'Zehnerbruch');
  const entry = task.revealed ? expected(task, 2).map(String) : task.draft[task.stage - 1];
  answers.forEach((input, i) => {
    if (input.value !== entry[i]) input.value = entry[i];
    input.readOnly = complete;
  });
  submit.textContent = complete ? 'Neue Aufgabe' : second ? 'Kürzen prüfen' : 'Zehnerbruch prüfen';
  hint.hidden = complete || task.hint;
  reveal.hidden = complete || !(task.hint || task.mistakes.length);
  q('[data-hint-text]').textContent = !complete && task.hint ? hintFor(task) : '';
  if (complete) {
    const credit = progress.lastCredit;
    showFeedback(task.revealed ? 'Die Lösung steht oben. Dafür gibt es 0 Übepunkte.'
      : 'Richtig! Für diese Aufgabe gibt es ' + pointsLabel(credit) + (credit === 1 ? ' Übepunkt.' : ' Übepunkte.'), task.revealed ? 'revealed' : 'correct');
    return;
  }
  const key = task.stage + ':' + task.draft[task.stage - 1].map(integer).join('/');
  if (task.mistakes.at(-1) === key) {
    const kind = classify(task);
    showFeedback(corrections[kind] + (kind === 'denominator' ? 10 ** task.places + '.' : ''), 'error');
  } else showFeedback(second ? 'Der Zehnerbruch stimmt. Kürze ihn jetzt vollständig.' : '', second ? 'correct' : '');
}

function renderToday(today = dayOf()) {
  displayedDay = today;
  const points = progress.pointsByDay.get(today) ?? 0;
  const complete = points >= dailyGoal;
  q('[data-daily-points]').textContent = complete ? pointsLabel(points) + ' Übepunkte'
    : pointsLabel(points) + ' / ' + dailyGoal + ' Übepunkte';
  const bar = q('[data-daily-bar]');
  bar.value = Math.min(points, dailyGoal);
  bar.dataset.complete = String(complete);
  bar.setAttribute('aria-valuetext', complete ? 'Tagesziel erreicht'
    : pointsLabel(points) + ' von ' + dailyGoal + ' Übepunkten');
  q('[data-daily-note]').textContent = (complete ? 'Tagesziel erreicht. ' : '')
    + 'Eine fehlerfreie Lösung bringt jetzt ' + rateFor(points).label + ' Punkt.';
}

function renderProgress() {
  const accuracy = q('[data-accuracy]');
  accuracy.textContent = accuracyLabel(progress.ratio);
  accuracy.dataset.color = progress.colors[0];
  const count = progress.recentCount;
  q('[data-accuracy-note]').textContent = count === 0 ? 'Es zählen bis zu ' + accuracyWindow + ' Aufgaben.'
    : count === 1 ? 'Aus der ersten abgeschlossenen Aufgabe.' : 'Aus den letzten ' + count + ' abgeschlossenen Aufgaben.';
  q('[data-total-points]').textContent = pointsLabel(progress.total) + (progress.total === 1 ? ' Übepunkt' : ' Übepunkte');
  markers.forEach((marker, index) => { marker.dataset.color = progress.colors[index + 1]; });
  const next = milestones.find(goal => progress.total < goal);
  q('[data-total-note]').textContent = next === undefined ? 'Alle Meilensteine erreicht.'
    : 'Den nächsten Meilenstein erreichst du bei ' + next + ' Übepunkten.';
  renderToday();
}

function watchDay() {
  if (!root.isConnected) return;
  const today = dayOf();
  if (progress && today !== displayedDay) renderToday(today);
  setTimeout(watchDay, 60_000 - Date.now() % 60_000);
}

function finish(revealed) {
  state.history.push({...state.current, revealed, day: dayOf()});
  state.current = null;
  progress = summarize(state.history);
  save();
  renderTask();
  renderProgress();
  submit.focus({preventScroll: true});
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (controls.disabled) return;
  if (!state.current) {
    state.current = newTask();
    save(); renderTask(); answer.focus({preventScroll: true});
    return;
  }
  const task = state.current;
  task.draft[task.stage - 1] = answers.map(input => input.value.slice(0, 8));
  const result = classify(task);
  if (result === 'invalid') {
    showFeedback(corrections.invalid, 'error');
    answer.focus({preventScroll: true});
    return;
  }
  if (result === 'correct') {
    if (task.stage === 2) { finish(false); return; }
    task.stage = 2;
    save(); renderTask(); answer.focus({preventScroll: true});
    return;
  }
  const key = task.stage + ':' + task.draft[task.stage - 1].map(integer).join('/');
  if (task.mistakes.at(-1) !== key) task.mistakes.push(key);
  save(); renderTask(); answer.focus({preventScroll: true}); answer.select();
});
answers.forEach(input => input.addEventListener('input', () => {
  if (controls.disabled || !state.current) return;
  state.current.draft[state.current.stage - 1] = answers.map(field => field.value.slice(0, 8));
  showFeedback(''); save(true);
}));

hint.addEventListener('click', () => {
  if (controls.disabled || !state.current || state.current.hint) return;
  state.current.hint = true;
  save();
  renderTask();
  answer.focus({preventScroll: true});
});

reveal.addEventListener('click', () => {
  if (!controls.disabled && state.current && (state.current.hint || state.current.mistakes.length)) finish(true);
});

async function start() {
  controls.disabled = true;
  try {
    state = (await bridge.load()).data;
    progress = summarize(state.history);
    renderTask();
    renderProgress();
    controls.disabled = bridge.getStatus().mode === 'editor';
  } catch { /* Keep the original data and show the bridge's load error. */ }
}

retry.addEventListener('click', () => unsaved ? save() : start());
start();
watchDay();
