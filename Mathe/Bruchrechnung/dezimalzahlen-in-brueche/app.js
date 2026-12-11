const dailyGoal = 5;
const accuracyWindow = 10;
const maxDenominatorExponent = 4;
const maxEntryLength = 8;
const stateVersion = 3;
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
const blankDraft = () => ({numerator: '', denominator: '', divisor: ''});

function newTask() {
  const places = randomInt(1, maxDenominatorExponent);
  const denominator = 10 ** places;
  let numerator;
  do { numerator = randomInt(1, denominator - 1); } while (gcd(numerator, denominator) === 1);
  return {numerator, places, phase: 'fraction', steps: [], draft: blankDraft(), mistakes: [], hint: false};
}

const decimalFor = task => '0,' + String(task.numerator).padStart(task.places, '0');
const integer = value => /^\d+$/.test(value.trim()) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
const originalFraction = task => ({numerator: task.numerator, denominator: 10 ** task.places, divisor: null});
const lastStep = task => task.steps.at(-1);
const simplified = step => !!step && gcd(step.numerator, step.denominator) === 1;

function matchesDecimal(task, {numerator, denominator}) {
  return denominator > 0 && numerator * 10 ** task.places === task.numerator * denominator;
}

function reducedBy(fraction, divisor) {
  return {numerator: fraction.numerator / divisor, denominator: fraction.denominator / divisor, divisor};
}

function matchesReduction(previous, step) {
  return step.divisor > 1 && previous.numerator === step.numerator * step.divisor
    && previous.denominator === step.denominator * step.divisor;
}

function validDivisor(previous, divisor) {
  return !!previous && Number.isInteger(divisor) && divisor > 1
    && previous.numerator % divisor === 0 && previous.denominator % divisor === 0;
}

function enteredStep(task) {
  const {numerator, denominator, divisor} = task.draft;
  return {numerator: integer(numerator), denominator: integer(denominator), divisor: task.phase === 'fraction' ? null : integer(divisor)};
}

function classify(task, step) {
  const previous = lastStep(task);
  if (task.phase === 'divisor') {
    if (!(step.divisor > 1)) return 'invalidDivisor';
    return validDivisor(previous, step.divisor) ? 'correct' : 'wrongDivisor';
  }
  if (step.numerator === null || !step.denominator) return 'invalidFraction';
  if (!previous) return matchesDecimal(task, step) ? 'correct' : 'wrongFraction';
  return matchesReduction(previous, step) ? 'correct' : 'wrongReduction';
}

function attemptKey(task, step) {
  if (task.phase === 'divisor') return `${task.steps.length}:divisor:${step.divisor}`;
  const prefix = `${task.steps.length + 1}:${step.numerator}/${step.denominator}`;
  return step.divisor === null ? prefix : `${prefix}:${step.divisor}`;
}
const decisionKey = task => `${task.steps.length}:again`;

const validDraftValue = value => typeof value === 'string' && value.length <= maxEntryLength;
const positiveEntry = value => Number.isInteger(value) && value > 0 && value < 10 ** maxEntryLength;
function validTaskBase(task) {
  return Number.isInteger(task?.places) && task.places >= 1 && task.places <= maxDenominatorExponent
    && Number.isInteger(task.numerator) && task.numerator > 0 && task.numerator < 10 ** task.places
    && gcd(task.numerator, 10 ** task.places) > 1
    && typeof task.hint === 'boolean' && Array.isArray(task.mistakes)
    && task.mistakes.every(key => typeof key === 'string' && key.length <= 3 * maxEntryLength + 5);
}

function validTask(task) {
  return validTaskBase(task)
    && ['numerator', 'denominator', 'divisor'].every(field => validDraftValue(task.draft?.[field]))
    && Array.isArray(task.steps) && task.steps.every((step, index, steps) =>
      positiveEntry(step?.numerator) && positiveEntry(step.denominator)
      && (index === 0 ? step.divisor === null && matchesDecimal(task, step)
        : positiveEntry(step.divisor) && matchesReduction(steps[index - 1], step)));
}

function validCurrent(task) {
  if (!validTask(task)) return false;
  const previous = lastStep(task);
  switch (task.phase) {
    case 'fraction': return !previous;
    case 'divisor': return !!previous && !simplified(previous);
    case 'result': return validDivisor(previous, integer(task.draft.divisor));
    case 'again': return task.steps.length >= 2;
    default: return false;
  }
}

function validate(state) {
  return Array.isArray(state?.history)
    && (state.current === null ? state.history.length > 0 : validCurrent(state.current))
    && state.history.every(task => validTask(task) && typeof task.revealed === 'boolean'
      && typeof task.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.day)
      && task.revealed !== simplified(lastStep(task)));
}

function migrateSnapshot(snapshot) {
  const {data} = snapshot;
  if (![1, 2].includes(snapshot.version) || !Array.isArray(data?.history)) throw Error('Unbekannter älterer Lernstand.');
  const legacy = snapshot.version === 1;
  const current = legacy && data.current !== null ? migrateTask(data.current) : data.current;
  if (current !== null && !validTask(current)) throw Error('Ältere Aufgabe konnte nicht wiederhergestellt werden.');
  return {...snapshot, version: stateVersion, data: {
    current: current === null ? null : {...current, phase: current.steps.length ? 'divisor' : 'fraction'},
    history: legacy ? data.history.map(task => migrateTask(task, true)) : data.history
  }};
}

function migrateTask(task, completed = false) {
  if (!validTaskBase(task) || ![1, 2].includes(task.stage) || !Array.isArray(task.draft) || task.draft.length !== 2
    || !task.draft.every(pair => Array.isArray(pair) && pair.length === 2 && pair.every(validDraftValue))) {
    throw Error('Ältere Aufgabe konnte nicht wiederhergestellt werden.');
  }
  const {stage, draft: pairs, ...saved} = task;
  const [numerator, denominator] = pairs[stage - 1];
  const original = originalFraction(task);
  const steps = [];
  if (stage === 2) {
    const [firstNumerator, firstDenominator] = pairs[0].map(integer);
    if (firstNumerator !== original.numerator || firstDenominator !== original.denominator) {
      throw Error('Gespeicherter Zehnerbruch passt nicht zur Aufgabe.');
    }
    steps.push(original);
  }
  if (completed && !task.revealed && stage === 2) {
    steps.push({numerator: integer(numerator), denominator: integer(denominator), divisor: gcd(original.numerator, original.denominator)});
  }
  // Recover wrongly penalized equivalent entries for exercises still in progress.
  const mistakes = completed ? task.mistakes : task.mistakes.filter(key => {
    const match = /^[12]:(\d+)\/(\d+)$/.exec(key);
    return !match || !matchesDecimal(task, {numerator: Number(match[1]), denominator: Number(match[2])});
  });
  return {...saved, steps, draft: {numerator, denominator, divisor: ''}, mistakes};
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
const fields = {
  numerator: q('[data-numerator]'),
  denominator: q('[data-denominator]'),
  divisor: q('[data-divisor]')
};
const fieldEntries = Object.entries(fields);
const submit = q('[data-submit]');
const hint = q('[data-hint]');
const reveal = q('[data-reveal]');
const decisions = q('[data-decisions]');
const decisionPrompt = q('[data-decision-prompt]');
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
  stateVersion,
  migrateSnapshot,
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
  if (!lastStep(task)) return 'Für den Zehnerbruch zählst du alle ' + task.places + ' Nachkommastellen, auch die Nullen. Der Nenner ist ' + (10 ** task.places) + '. Die Ziffern nach dem Komma bilden den Zähler.';
  if (task.phase === 'result') return 'Teile zuerst den Zähler und dann den Nenner durch ' + task.draft.divisor + '.';
  if (task.phase === 'again') return 'Prüfe, ob Zähler und Nenner einen gemeinsamen Teiler größer als 1 haben.';
  return 'Suche eine ganze Zahl größer als 1, durch die du sowohl den Zähler als auch den Nenner teilen kannst.';
}
const corrections = {
  invalidFraction: {field: 'fraction', message: 'Gib für Zähler und Nenner ganze Zahlen ein. Der Nenner muss größer als 0 sein.'},
  wrongFraction: {field: 'fraction', message: 'Der Bruchwert passt noch nicht. Prüfe Zähler und Nenner.'},
  invalidDivisor: {field: 'divisor', message: 'Gib eine ganze Kürzungszahl größer als 1 ein.'},
  wrongDivisor: {field: 'divisor', message: 'Die Kürzungszahl muss Zähler und Nenner des vorherigen Bruchs ohne Rest teilen.'},
  wrongReduction: {field: 'fraction', message: 'Teile Zähler und Nenner des vorherigen Bruchs durch die angegebene Kürzungszahl.'}
};
function showFeedback(text, kind = '', invalid = '') {
  if (feedback.textContent !== text) feedback.textContent = text;
  feedback.dataset.kind = kind;
  for (const [name, input] of fieldEntries) {
    if (invalid === name || (invalid === 'fraction' && name !== 'divisor')) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
}

function showCorrection(result) {
  const {field, message} = corrections[result];
  showFeedback(message, 'error', field);
  return field === 'divisor' ? fields.divisor : fields.numerator;
}

function mathSpan(className, value) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = value;
  return span;
}

function fractionTerm({numerator, denominator, divisor}) {
  const term = mathSpan('equation-term', '');
  const relation = mathSpan('relation', '');
  const equals = mathSpan('equals', '=');
  equals.setAttribute('aria-hidden', 'true');
  relation.append(equals);
  if (divisor !== null) {
    const operation = mathSpan('operation', ': ' + divisor);
    operation.setAttribute('role', 'math');
    operation.setAttribute('aria-label', 'gekürzt durch ' + divisor);
    relation.append(operation);
  }
  const fraction = mathSpan('fraction', '');
  fraction.setAttribute('role', 'math');
  fraction.setAttribute('aria-label', numerator + ' durch ' + denominator);
  const top = mathSpan('numerator', numerator);
  const bottom = mathSpan('', denominator);
  top.setAttribute('aria-hidden', 'true');
  bottom.setAttribute('aria-hidden', 'true');
  fraction.append(top, bottom);
  term.append(relation, fraction);
  return term;
}

function shownSteps(task) {
  if (!task.revealed) return task.steps;
  const previous = lastStep(task) ?? originalFraction(task);
  const accepted = task.steps.length ? task.steps : [previous];
  return [...accepted, reducedBy(previous, gcd(previous.numerator, previous.denominator))];
}

function showDecisionFeedback(task) {
  if (task.mistakes.at(-1) !== decisionKey(task)) {
    showFeedback('Richtig gekürzt.', 'correct');
    return;
  }
  showFeedback(simplified(lastStep(task))
    ? 'Der Bruch ist schon vollständig gekürzt. Zähler und Nenner haben keinen gemeinsamen Teiler größer als 1.'
    : 'Du kannst noch weiter kürzen. Suche einen gemeinsamen Teiler größer als 1.', 'error');
}

function renderTask() {
  const complete = state.current === null;
  const task = state.current ?? state.history.at(-1);
  const reducing = !!lastStep(task);
  const choosingDivisor = !complete && task.phase === 'divisor';
  const enteringResult = !complete && task.phase === 'result';
  const deciding = !complete && task.phase === 'again';
  const acceptedDivisor = q('[data-accepted-divisor]');
  q('[data-decimal]').textContent = decimalFor(task);
  q('[data-step]').textContent = complete ? 'Vollständig gekürzter Bruch'
    : reducing ? '2. Kürze den Bruch vollständig.' : '1. Schreibe die Dezimalzahl als Bruch.';
  q('[data-step-note]').textContent = choosingDivisor ? 'Trage die Kürzungszahl unter dem Gleichheitszeichen ein.'
    : enteringResult ? 'Teile Zähler und Nenner durch ' + task.draft.divisor + ' und trage den neuen Bruch ein.'
    : 'Du kannst mit einem Zehnerbruch beginnen oder direkt kürzen.';
  q('[data-step-note]').hidden = complete || deciding;
  q('[data-work]').replaceChildren(...shownSteps(task).map(fractionTerm));
  q('[data-entry]').hidden = complete || deciding;
  q('[data-divisor-entry]').hidden = !choosingDivisor;
  q('[data-fraction-entry]').hidden = choosingDivisor;
  acceptedDivisor.hidden = !enteringResult;
  if (enteringResult) {
    acceptedDivisor.textContent = ': ' + task.draft.divisor;
    acceptedDivisor.setAttribute('aria-label', 'gekürzt durch ' + task.draft.divisor);
  }
  for (const [name, input] of fieldEntries) {
    if (input.value !== task.draft[name]) input.value = task.draft[name];
  }
  decisions.hidden = !deciding;
  submit.hidden = deciding;
  submit.textContent = complete ? 'Neue Aufgabe' : choosingDivisor ? 'Kürzungszahl prüfen'
    : enteringResult ? 'Ergebnis prüfen' : 'Bruch prüfen';
  hint.hidden = complete || task.hint;
  reveal.hidden = complete || deciding || !(task.hint || task.mistakes.length);
  q('[data-hint-text]').textContent = !complete && task.hint ? hintFor(task) : '';
  if (complete) {
    const credit = progress.lastCredit;
    showFeedback(task.revealed ? 'Die Lösung steht oben. Dafür gibt es 0 Übepunkte.'
      : 'Richtig! Für diese Aufgabe gibt es ' + pointsLabel(credit) + (credit === 1 ? ' Übepunkt.' : ' Übepunkte.'), task.revealed ? 'revealed' : 'correct');
    return;
  }
  if (deciding) {
    showDecisionFeedback(task);
    return;
  }
  const step = enteredStep(task);
  const result = classify(task, step);
  if (corrections[result] && task.mistakes.at(-1) === attemptKey(task, step)) showCorrection(result);
  else if (enteringResult) showFeedback('Die Kürzungszahl passt.', 'correct');
  else if (choosingDivisor) showFeedback(task.steps.length === 1 ? 'Der Bruchwert stimmt.'
    : 'Richtig, du kannst weiter kürzen.', 'correct');
  else showFeedback('');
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

function focusCurrentField(task) {
  const field = task.phase === 'divisor' ? fields.divisor : task.phase === 'again' ? decisionPrompt : fields.numerator;
  field.focus();
}

function recordMistake(task, key) {
  if (task.mistakes.at(-1) !== key) task.mistakes.push(key);
  save();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (controls.disabled) return;
  if (!state.current) {
    state.current = newTask();
    save(); renderTask(); focusCurrentField(state.current);
    return;
  }
  const task = state.current;
  if (task.phase === 'again') return;
  const names = task.phase === 'divisor' ? ['divisor'] : ['numerator', 'denominator'];
  for (const name of names) task.draft[name] = fields[name].value.slice(0, maxEntryLength);
  const step = enteredStep(task);
  const result = classify(task, step);
  if (result === 'correct') {
    if (task.phase === 'divisor') {
      task.draft.divisor = String(step.divisor);
      task.phase = 'result';
    } else {
      task.steps.push(step);
      task.draft = blankDraft();
      if (task.phase === 'fraction' && simplified(step)) { finish(false); return; }
      task.phase = task.phase === 'fraction' ? 'divisor' : 'again';
    }
    save(); renderTask(); focusCurrentField(task);
    return;
  }
  if (result !== 'invalidFraction' && result !== 'invalidDivisor') {
    recordMistake(task, attemptKey(task, step));
    reveal.hidden = false;
  }
  const input = showCorrection(result);
  input.focus({preventScroll: true});
  input.select();
});
fieldEntries.forEach(([name, input]) => input.addEventListener('input', () => {
  if (controls.disabled || !state.current) return;
  state.current.draft[name] = input.value.slice(0, maxEntryLength);
  showFeedback(''); save(true);
}));

decisions.addEventListener('click', event => {
  const choice = event.target.closest('button[data-again]')?.dataset.again;
  const task = state.current;
  if (!choice || controls.disabled || task?.phase !== 'again') return;
  const canReduce = !simplified(lastStep(task));
  if ((choice === 'yes') !== canReduce) {
    recordMistake(task, decisionKey(task));
    showDecisionFeedback(task);
    return;
  }
  if (!canReduce) { finish(false); return; }
  task.phase = 'divisor';
  save(); renderTask(); focusCurrentField(task);
});

hint.addEventListener('click', () => {
  if (controls.disabled || !state.current || state.current.hint) return;
  state.current.hint = true;
  save();
  renderTask();
  focusCurrentField(state.current);
});

reveal.addEventListener('click', () => {
  if (!controls.disabled && state.current && state.current.phase !== 'again'
    && (state.current.hint || state.current.mistakes.length)) finish(true);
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
