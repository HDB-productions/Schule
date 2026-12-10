const dailyGoal = 5;
const accuracyWindow = 10;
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
const denominators = [2, 4, 5, 6, 8, 12, 15, 16, 20, 24, 25, 32, 40, 48, 50, 64, 75, 80];

function dayOf(timestamp = Date.now()) {
  const parts = berlinDate.formatToParts(timestamp);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

function validFraction(task) {
  return denominators.includes(task?.denominator) && Number.isInteger(task.numerator)
    && task.numerator > 0 && task.numerator <= 299 && task.numerator < 26 * task.denominator
    && task.numerator % task.denominator !== 0 && task.numerator * 10_000 % task.denominator === 0;
}

function divisionSteps(numerator, denominator) {
  const whole = String(numerator);
  const steps = [];
  let position = 0;
  let partial = Number(whole[position]);
  // Skip leading places until the divisor fits, leaving one units place for a proper fraction.
  while (partial < denominator && position < whole.length - 1) {
    position += 1;
    partial = partial * 10 + Number(whole[position]);
  }
  while (true) {
    const digit = Math.floor(partial / denominator);
    const product = digit * denominator;
    const remainder = partial - product;
    const nextPosition = position + 1;
    const next = nextPosition < whole.length
      ? {digit: Number(whole[nextPosition]), kind: 'digit'}
      : remainder ? {digit: 0, kind: nextPosition === whole.length ? 'comma' : 'zero'} : null;
    steps.push({position, partial, digit, product, remainder, next});
    if (!next) return steps;
    partial = remainder * 10 + next.digit;
    position = nextPosition;
  }
}

function taskGroup(task) {
  if (task.numerator * 10 < task.denominator) return 'leading-zero';
  const steps = divisionSteps(task.numerator, task.denominator);
  if (steps.slice(1).some(step => step.digit === 0)) return 'inner-zero';
  return task.numerator < task.denominator ? 'proper' : 'improper';
}

const taskPool = {proper: [], improper: [], 'leading-zero': [], 'inner-zero': []};
for (const denominator of denominators) {
  for (let numerator = 1; numerator <= 299 && numerator < 26 * denominator; numerator++) {
    const task = {numerator, denominator};
    if (validFraction(task)) taskPool[taskGroup(task)].push(task);
  }
}

function newTask(history) {
  const group = ['proper', 'improper', 'leading-zero', 'inner-zero'][history.length % 4];
  const recent = history.slice(-8);
  const options = taskPool[group].filter(task => !recent.some(entry =>
    entry.numerator === task.numerator && entry.denominator === task.denominator));
  const fraction = history.length === 0 ? {numerator: 3, denominator: 4}
    : options[Math.floor(Math.random() * options.length)];
  return {...fraction, phase: 'setup', index: 0, draft: {}, mistake: null, errors: 0, helps: 0, hint: false};
}

const setupFields = [
  {key: 'dividend', label: 'Erste Zahl', length: 3},
  {key: 'divisor', label: 'Zweite Zahl', length: 2}
];
const startFields = [{key: 'partial', label: 'Erste Teilzahl', length: 3}];
const calculationFields = [
  {key: 'digit', label: 'Ergebnisziffer', length: 1},
  {key: 'product', label: 'Produkt', length: 3},
  {key: 'remainder', label: 'Rest', length: 2}
];
const commaField = {key: 'comma', label: 'Komma im Ergebnis', length: 1, inputmode: 'decimal'};
const moveField = {key: 'move', label: 'Nächste Ziffer', length: 1};

function fieldsFor(phase, step) {
  if (phase === 'setup') return setupFields;
  if (phase === 'start') return startFields;
  if (phase === 'calculate') return calculationFields;
  return step.next.kind === 'comma' ? [commaField, moveField] : [moveField];
}

function expectedAnswers(task, step) {
  if (task.phase === 'setup') return {dividend: task.numerator, divisor: task.denominator};
  if (task.phase === 'start') return {partial: step.partial};
  if (task.phase === 'calculate') return {digit: step.digit, product: step.product, remainder: step.remainder};
  return {comma: ',', move: step.next.digit};
}

function answerValue(field, raw = '') {
  const text = raw.trim();
  if (field === commaField) return text === ',' || text === '.' ? ',' : null;
  return /^\d+$/.test(text) ? Number(text) : null;
}

function validCounts(task) {
  return Number.isSafeInteger(task.errors) && task.errors >= 0
    && Number.isSafeInteger(task.helps) && task.helps >= 0;
}

function validCurrent(task) {
  if (!validFraction(task) || !validCounts(task)
    || !['setup', 'start', 'calculate', 'bring'].includes(task.phase) || typeof task.hint !== 'boolean') return false;
  const steps = divisionSteps(task.numerator, task.denominator);
  if (!Number.isInteger(task.index) || task.index < 0 || task.index >= steps.length
    || (['setup', 'start'].includes(task.phase) && task.index !== 0)
    || (task.phase === 'bring' && !steps[task.index].next)) return false;
  const fields = fieldsFor(task.phase, steps[task.index]);
  const fieldFor = key => fields.find(field => field.key === key);
  const draft = task.draft;
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)
    || !Object.entries(draft).every(([key, text]) => typeof text === 'string' && text.length <= (fieldFor(key)?.length ?? -1))) {
    return false;
  }
  return task.mistake === null || (typeof task.mistake?.key === 'string'
    && Array.isArray(task.mistake.fields) && task.mistake.fields.every(key => fieldFor(key)));
}

function validate(state) {
  return Array.isArray(state?.history)
    && (state.current === null ? state.history.length > 0 : validCurrent(state.current))
    && state.history.every(task => validFraction(task) && validCounts(task) && typeof task.revealed === 'boolean'
      && typeof task.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.day));
}

const quality = task => task.revealed ? 0 : 2 ** -(task.errors + task.helps);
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
const fieldArea = q('[data-fields]');
const submit = q('[data-submit]');
const hint = q('[data-hint]');
const reveal = q('[data-reveal]');
const feedback = q('[data-feedback]');
const retry = q('[data-retry]');
const paper = q('[data-paper]');
const paperScroller = q('[data-paper-scroll]');
const markers = milestones.map(() => document.createElement('span'));
q('[data-milestones]').append(...markers);

let state;
let progress;
let unsaved = false;
let displayedDay;
let inputs = new Map();
const bridge = createEduloBridge({
  root,
  widgetId: 'brueche-schriftlich-dividieren',
  stateVersion: 1,
  scoreCount: 1 + milestones.length,
  fresh: () => ({current: newTask([]), history: []}),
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

function guidance(task, step) {
  if (task.phase === 'setup') return {
    instruction: 'Trage die Division in der richtigen Reihenfolge ein.',
    help: 'Der Bruchstrich bedeutet „geteilt durch“. Schreibe den Zähler zuerst und den Nenner danach.'
  };
  if (task.phase === 'start') return {
    instruction: 'Mit welcher Teilzahl von links beginnst du?',
    help: 'Nimm von links so wenige Ziffern wie möglich, sodass der Divisor hineinpasst. Ist der ganze Dividend kleiner, nimm ihn vollständig.'
  };
  if (task.phase === 'calculate') return {
    instruction: 'Teile ' + step.partial + ' durch ' + task.denominator + '. Trage Ergebnisziffer, Produkt und Rest ein.',
    help: 'Wie oft passt der Divisor in die Teilzahl? Multipliziere diese Ziffer mit dem Divisor und ziehe das Produkt von der Teilzahl ab.'
  };
  if (step.next.kind === 'digit') return {
    instruction: 'Ziehe die nächste Ziffer des Dividenden zum Rest herunter.',
    help: 'Schau oben im Dividenden unmittelbar rechts neben der zuletzt verwendeten Stelle nach.'
  };
  if (step.next.kind === 'comma') return {
    instruction: 'Alle Ziffern des Dividenden sind verbraucht. Setze das Komma im Ergebnis und ergänze die nächste Ziffer neben dem Rest.',
    help: 'Schreibe ein Komma hinter die letzte Ergebnisziffer. Hänge an den Rest eine Null an.'
  };
  return {
    instruction: 'Es bleibt ein Rest. Ergänze die nächste Ziffer neben dem Rest.',
    help: 'Hänge an den Rest eine weitere Null an.'
  };
}

function span(className, content) {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = content;
  return element;
}

function paperRow(className) {
  const element = document.createElement('div');
  element.className = 'paper-row ' + className;
  return element;
}

function place(row, content, end, className = '') {
  const start = end - content.length + 1;
  for (const [index, character] of [...content].entries()) {
    const cell = span('paper-cell ' + className, character);
    cell.style.gridColumn = String(start + index);
    row.append(cell);
  }
}

function paperText(value, width) {
  const text = String(value ?? '');
  return /^\d+$/.test(text) && text.length <= width ? text : '□';
}

function quotientText(steps, task, complete) {
  const boundary = String(task.numerator).length;
  let result = '';
  for (const [index, step] of steps.entries()) {
    if (!complete && (index > task.index || task.phase === 'start')) break;
    if (step.position === boundary) result += ',';
    const current = !complete && index === task.index && task.phase === 'calculate';
    result += current ? paperText(task.draft.digit, 1) : step.digit;
  }
  if (!complete && task.phase === 'bring' && steps[task.index].next.kind === 'comma'
    && answerValue(commaField, task.draft.comma) === ',') result += ',';
  return result;
}

function renderPaper(task, steps, complete) {
  paperScroller.hidden = !complete && task.phase === 'setup';
  if (paperScroller.hidden) {
    paper.replaceChildren();
    return;
  }
  const dividend = String(task.numerator);
  const result = quotientText(steps, task, complete);
  const top = document.createElement('div');
  top.className = 'paper-top';
  const whole = span('paper-dividend', dividend);
  if (complete || task.phase !== 'start') {
    const firstEnd = steps[0].position + 1;
    whole.replaceChildren(span('paper-start', dividend.slice(0, firstEnd)),
      document.createTextNode(dividend.slice(firstEnd)));
  }
  top.append(whole, span('paper-operator', '\u00a0:\u00a0'),
    span('paper-divisor', task.denominator), span('paper-operator', '\u00a0=\u00a0'), span('paper-result', result));
  paper.replaceChildren(top);

  if (!complete && task.phase === 'start') return;
  for (const [index, step] of steps.entries()) {
    if (!complete && index > task.index) break;
    const isCurrent = !complete && index === task.index;
    const checking = isCurrent && task.phase === 'calculate';
    const moving = isCurrent && task.phase === 'bring';
    const end = step.position + 2;
    const topWidth = index === 0 ? String(step.partial).length
      : String(steps[index - 1].remainder).length + 1;
    const product = checking ? paperText(task.draft.product, end - 1) : String(step.product);
    const difference = paperRow('subtraction');
    const sign = span('paper-cell minus', '−');
    sign.style.gridColumn = String(end - product.length);
    difference.append(sign);
    place(difference, product, end, checking ? 'paper-entry' : '');
    const rule = span('paper-rule', '');
    rule.style.gridColumn = (end - Math.max(topWidth, product.length)) + ' / ' + (end + 1);
    difference.append(rule);
    paper.append(difference);

    const rest = paperRow('rest');
    const remainder = checking ? paperText(task.draft.remainder, end - 1) : String(step.remainder);
    place(rest, remainder, end, checking ? 'paper-entry' : '');
    if (step.next && !checking) {
      const brought = moving ? paperText(task.draft.move, 1) : String(step.next.digit);
      place(rest, brought, end + 1, moving ? 'paper-entry' : 'brought-digit');
    }
    paper.append(rest);
  }
}

function showFeedback(text = '', kind = '') {
  if (feedback.textContent !== text) feedback.textContent = text;
  feedback.dataset.kind = kind;
}

function markInputs(invalid = []) {
  for (const [key, input] of inputs) {
    if (invalid.includes(key)) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
}

function answersFor(task, fields) {
  return fields.map(field => answerValue(field, task.draft[field.key]));
}

function focusedInput(key) {
  const input = inputs.get(key) ?? inputs.values().next().value;
  if (input) input.focus({preventScroll: true});
  else submit.focus({preventScroll: true});
}

function renderFields(task, step, complete) {
  inputs = new Map();
  fieldArea.replaceChildren();
  if (complete) return;
  const fields = fieldsFor(task.phase, step);
  for (const [index, field] of fields.entries()) {
    if (task.phase === 'setup' && index === 1) {
      const operator = span('entry-operator', ':');
      operator.setAttribute('aria-hidden', 'true');
      fieldArea.append(operator);
    }
    const label = document.createElement('label');
    label.append(span('field-label', field.label));
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = field.inputmode ?? 'numeric';
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.maxLength = field.length;
    input.dataset.entry = field.key;
    input.value = task.draft[field.key] ?? '';
    input.setAttribute('aria-describedby', 'brueche-schriftlich-dividieren-rueckmeldung');
    label.append(input);
    fieldArea.append(label);
    inputs.set(field.key, input);
  }
}

function renderTask() {
  const complete = state.current === null;
  const task = state.current ?? state.history.at(-1);
  const steps = divisionSteps(task.numerator, task.denominator);
  const step = steps[task.index] ?? steps.at(-1);
  q('[data-numerator]').textContent = task.numerator;
  q('[data-denominator]').textContent = task.denominator;
  q('[data-fraction]').setAttribute('aria-label', task.numerator + ' durch ' + task.denominator + ' als Bruch');
  renderPaper(task, steps, complete);
  renderFields(task, step, complete);
  submit.textContent = complete ? 'Neue Aufgabe' : 'Prüfen';
  hint.hidden = complete || task.hint;
  reveal.hidden = complete || !(task.helps || task.errors);
  if (complete) {
    q('[data-instruction]').textContent = '';
    q('[data-hint-text]').textContent = '';
    const credit = progress.lastCredit;
    const points = pointsLabel(credit) + (credit === 1 ? ' Übepunkt' : ' Übepunkte');
    const result = quotientText(steps, task, true);
    showFeedback(task.revealed ? 'Die Dezimalzahl ist ' + result + '. Dafür gibt es 0 Übepunkte.'
      : 'Richtig! Die Dezimalzahl ist ' + result + '. Dafür gibt es ' + points + '.', task.revealed ? 'revealed' : 'correct');
    return;
  }
  const {instruction, help} = guidance(task, step);
  q('[data-instruction]').textContent = instruction;
  q('[data-hint-text]').textContent = task.hint ? help : '';
  const mistakeActive = task.mistake?.key === JSON.stringify(answersFor(task, fieldsFor(task.phase, step)));
  markInputs(mistakeActive ? task.mistake.fields : []);
  showFeedback(mistakeActive ? 'Prüfe die markierten Einträge.' : '', mistakeActive ? 'error' : '');
}

function finish(revealed) {
  const {numerator, denominator, errors, helps} = state.current;
  state.history.push({numerator, denominator, errors, helps, revealed, day: dayOf()});
  state.current = null;
  progress = summarize(state.history);
  save();
  renderTask();
  renderProgress();
  focusedInput();
}

function advance(task, step) {
  if (task.phase === 'calculate' && !step.next) {
    finish(false);
    return;
  }
  if (task.phase === 'bring') task.index += 1;
  task.phase = {setup: 'start', start: 'calculate', calculate: 'bring', bring: 'calculate'}[task.phase];
  task.draft = {};
  task.mistake = null;
  task.hint = false;
  save();
  renderTask();
  focusedInput();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (controls.disabled) return;
  const task = state.current;
  if (!task) {
    state.current = newTask(state.history);
    save();
    renderTask();
    focusedInput();
    return;
  }
  const step = divisionSteps(task.numerator, task.denominator)[task.index];
  const fields = fieldsFor(task.phase, step);
  const expected = expectedAnswers(task, step);
  const answers = answersFor(task, fields);
  const empty = fields.filter(field => !task.draft[field.key]?.trim());
  if (empty.length) {
    markInputs(empty.map(field => field.key));
    showFeedback('Fülle alle Felder für diesen Schritt aus.', 'error');
    focusedInput(empty[0].key);
    return;
  }
  const invalid = fields.filter((field, index) => answers[index] !== expected[field.key]);
  if (invalid.length) {
    const key = JSON.stringify(answers);
    if (task.mistake?.key !== key) task.errors += 1;
    task.mistake = {key, fields: invalid.map(field => field.key)};
    save();
    markInputs(task.mistake.fields);
    showFeedback('Prüfe die markierten Einträge.', 'error');
    reveal.hidden = false;
    focusedInput(invalid[0].key);
    return;
  }
  advance(task, step);
});

fieldArea.addEventListener('input', event => {
  const task = state.current;
  const input = event.target;
  const key = input.dataset.entry;
  if (controls.disabled || !task || inputs.get(key) !== input) return;
  task.draft[key] = input.value.slice(0, input.maxLength);
  markInputs();
  showFeedback();
  renderPaper(task, divisionSteps(task.numerator, task.denominator), false);
  save(true);
});

hint.addEventListener('click', () => {
  if (controls.disabled || !state.current || state.current.hint) return;
  state.current.hint = true;
  state.current.helps += 1;
  save();
  const task = state.current;
  q('[data-hint-text]').textContent = guidance(task, divisionSteps(task.numerator, task.denominator)[task.index]).help;
  hint.hidden = true;
  reveal.hidden = false;
  focusedInput();
});

reveal.addEventListener('click', () => {
  if (!controls.disabled && state.current && (state.current.helps || state.current.errors)) finish(true);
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
