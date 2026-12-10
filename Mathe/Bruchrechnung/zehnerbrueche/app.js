const dailyGoal = 5;
const accuracyWindow = 10;
const maxDenominatorExponent = 4;
const maxResultExponent = 2;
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

function newTask() {
  const places = randomInt(1, maxDenominatorExponent);
  const highestExponent = randomInt(0, places + maxResultExponent);
  let numerator;
  do {
    numerator = 0;
    for (let exponent = highestExponent; exponent >= 0; exponent--) {
      const digit = Math.random() < 0.5 ? 0 : randomInt(1, 9);
      numerator = numerator * 10 + digit;
    }
  } while (numerator === 0);

  return {numerator, places, draft: '', mistakes: [], hint: false};
}

function normalizeDecimal(input) {
  const match = input.trim().match(/^([+-]?)(\d*)(?:[,.](\d+))?$/);
  if (!match || (!match[2] && !match[3])) return null;
  const whole = (match[2] || '0').replace(/^0+(?=\d)/, '');
  const fraction = (match[3] || '').replace(/0+$/, '');
  const sign = match[1] === '-' && (whole !== '0' || fraction) ? '-' : '';
  return sign + whole + (fraction ? ',' + fraction : '');
}

function solution(task) {
  const digits = String(task.numerator).padStart(task.places + 1, '0');
  return normalizeDecimal(digits.slice(0, -task.places) + ',' + digits.slice(-task.places));
}

const validDraft = value => typeof value === 'string' && value.length <= 32;

function validTask(task) {
  return Number.isInteger(task?.places) && task.places >= 1 && task.places <= maxDenominatorExponent
    && Number.isInteger(task.numerator) && task.numerator > 0
    && task.numerator < 10 ** (task.places + maxResultExponent + 1)
    && validDraft(task.draft) && typeof task.hint === 'boolean'
    && Array.isArray(task.mistakes) && task.mistakes.every(validDraft);
}

function validate(state) {
  return Array.isArray(state?.history)
    && (state.current === null ? state.history.length > 0 : validTask(state.current))
    && state.history.every(task => validTask(task) && typeof task.revealed === 'boolean'
      && typeof task.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.day)
      && (task.revealed || normalizeDecimal(task.draft) === solution(task)));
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
const answer = q('[data-answer]');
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
  widgetId: 'zehnerbrueche-dezimalzahlen',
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

function hintFor(places) {
  const zeros = places === 1 ? 'eine Null' : places + ' Nullen';
  const move = places === 1 ? 'eine Stelle' : places + ' Stellen';
  return 'Der Nenner hat ' + zeros + '. Denk dir das Komma hinter der letzten Ziffer des Zählers '
    + 'und verschiebe es um ' + move + ' nach links. Ergänze bei Bedarf links Nullen.';
}

function showFeedback(text, kind = '') {
  if (feedback.textContent !== text) feedback.textContent = text;
  feedback.dataset.kind = kind;
  if (kind === 'error') answer.setAttribute('aria-invalid', 'true');
  else answer.removeAttribute('aria-invalid');
}

function renderTask() {
  const complete = state.current === null;
  const task = state.current ?? state.history.at(-1);
  const denominator = 10 ** task.places;
  const grouped = value => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  q('[data-numerator]').textContent = grouped(task.numerator);
  q('[data-denominator]').textContent = grouped(denominator);
  q('[data-fraction]').setAttribute('aria-label', task.numerator + ' durch ' + denominator);
  const entry = task.revealed ? solution(task) : task.draft;
  if (answer.value !== entry) answer.value = entry;
  answer.readOnly = complete;
  submit.textContent = complete ? 'Neue Aufgabe' : 'Prüfen';
  hint.hidden = complete || task.hint;
  reveal.hidden = complete || !(task.hint || task.mistakes.length);
  q('[data-hint-text]').textContent = !complete && task.hint ? hintFor(task.places) : '';

  if (complete) {
    const credit = progress.lastCredit;
    const earned = pointsLabel(credit) + (credit === 1 ? ' Übepunkt' : ' Übepunkte');
    if (task.revealed) showFeedback('Die Lösung ist ' + entry + '. Dafür gibt es 0 Übepunkte.', 'revealed');
    else showFeedback('Richtig! Für diese Aufgabe gibt es ' + earned + '.', 'correct');
    return;
  }
  const lastMistake = task.mistakes.at(-1);
  if (lastMistake !== undefined && normalizeDecimal(lastMistake) === normalizeDecimal(task.draft)) {
    showFeedback('Das passt noch nicht. Versuch es noch einmal.', 'error');
  } else showFeedback('');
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
    save();
    renderTask();
    answer.focus({preventScroll: true});
    return;
  }
  const task = state.current;
  task.draft = answer.value.slice(0, 32);
  const value = normalizeDecimal(task.draft);
  if (value === null) {
    showFeedback('Gib eine Dezimalzahl ein, zum Beispiel 0,75. Auch ganze Zahlen sind möglich.', 'error');
    answer.focus({preventScroll: true});
  } else if (value === solution(task)) {
    finish(false);
  } else {
    const previous = task.mistakes.at(-1);
    if (previous === undefined || value !== normalizeDecimal(previous)) task.mistakes.push(task.draft);
    save();
    renderTask();
    answer.focus({preventScroll: true});
    answer.select();
  }
});

answer.addEventListener('input', () => {
  if (controls.disabled || !state.current) return;
  state.current.draft = answer.value.slice(0, 32);
  showFeedback('');
  save(true);
});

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
