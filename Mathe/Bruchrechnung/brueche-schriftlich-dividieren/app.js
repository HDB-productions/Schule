const dailyGoal = 5;
const accuracyWindow = 10;
const stateVersion = 4;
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
const previousDenominators = new Set([2, 4, 5, 6, 8, 12, 15, 16, 20, 24, 25, 32, 40, 48, 50, 64, 75, 80]);
const oneDigit = Array.from({length: 9}, (_, index) => index + 1);
const denominators = [25, ...[1, 10, 100].flatMap(place => oneDigit.map(digit => digit * place))];

function dayOf(timestamp = Date.now()) {
  const parts = berlinDate.formatToParts(timestamp);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type).value).join('-');
}

function terminatesWithinFourPlaces(task) {
  return Number.isInteger(task.numerator)
    && task.numerator > 0 && task.numerator <= 299 && task.numerator < 26 * task.denominator
    && task.numerator % task.denominator !== 0 && task.numerator * 10_000 % task.denominator === 0;
}

function necessaryFactor(denominator) {
  for (const factor of [2, 5]) {
    while (denominator % factor === 0) denominator /= factor;
  }
  return denominator;
}

function greatestCommonDivisor(first, second) {
  while (second) [first, second] = [second, first % second];
  return first;
}

function eligibleFraction(task) {
  if (!denominators.includes(task?.denominator) || !terminatesWithinFourPlaces(task)) return false;
  // Only cancel the factors that otherwise make the decimal repeat.
  const required = necessaryFactor(task.denominator);
  return (required === 1 || task.numerator > required)
    && greatestCommonDivisor(task.numerator, task.denominator) === required;
}

function validFraction(task) {
  return previousDenominators.has(task?.denominator) ? terminatesWithinFourPlaces(task) : eligibleFraction(task);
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
    if (eligibleFraction(task)) taskPool[taskGroup(task)].push(task);
  }
}

function newTask(history) {
  const group = ['proper', 'improper', 'leading-zero', 'inner-zero'][history.length % 4];
  const recent = history.slice(-8);
  const options = taskPool[group].filter(task => !recent.some(entry =>
    entry.numerator === task.numerator && entry.denominator === task.denominator));
  const fraction = history.length === 0 ? {numerator: 3, denominator: 4}
    : options[Math.floor(Math.random() * options.length)];
  return {...fraction, cursor: 0, draft: {}, wrong: null, helpGroup: null, errors: 0, helps: 0, revealed: false};
}

const cellLabels = {
  dividend: 'Dividend', divisor: 'Divisor', digit: 'Ergebnisziffer',
  product: 'Produkt', remainder: 'Rest', move: 'Ziffer zum Herunterziehen', comma: 'Komma im Ergebnis'
};

function calculationGrid(task, legacyOrder = false) {
  const {numerator, denominator} = task;
  const dividend = String(numerator);
  const divisor = String(denominator);
  const steps = divisionSteps(numerator, denominator);
  const cells = [];
  const signs = [];
  const addNumber = (kind, group, value, row, start) => {
    const digits = [...String(value)].map((character, offset) => ({
      kind, group, value: character, row, column: start + offset
    }));
    if (kind === 'remainder' && !legacyOrder) digits.reverse();
    cells.push(...digits);
  };
  const divisorStart = dividend.length + 3;
  const equalsColumn = divisorStart + divisor.length;
  let quotientColumn = equalsColumn + 1;
  addNumber('dividend', 'setup', dividend, 1, 2);
  signs.push({value: ':', row: 1, column: divisorStart - 1, showAt: 0});
  addNumber('divisor', 'setup', divisor, 1, divisorStart);
  signs.push({value: '=', row: 1, column: equalsColumn, showAt: cells.length});

  for (const [index, step] of steps.entries()) {
    const calculate = 'calculate:' + index;
    const bring = 'bring:' + index;
    const productRow = 2 + 2 * index;
    const place = step.position + 2;
    const product = String(step.product);
    const remainder = String(step.remainder);
    addNumber('digit', calculate, step.digit, 1, quotientColumn++);
    const minusColumn = place - product.length;
    const partialWidth = index === 0 ? String(step.partial).length : String(steps[index - 1].remainder).length + 1;
    const lineStart = Math.min(minusColumn, place - partialWidth);
    signs.push({value: '−', row: productRow, column: minusColumn, showAt: cells.length});
    signs.push({value: '', row: productRow, column: lineStart, end: place + 1, showAt: cells.length});
    addNumber('product', calculate, product, productRow, minusColumn + 1);
    addNumber('remainder', calculate, remainder, productRow + 1, place - remainder.length + 1);
    if (step.next) addNumber('move', bring, step.next.digit, productRow + 1, place + 1);
    if (step.next?.kind === 'comma') addNumber('comma', 'comma', ',', 1, quotientColumn++);
  }
  const quotient = steps.map(step => (step.position === dividend.length ? ',' : '') + step.digit).join('');
  return {cells, signs, steps, quotient};
}

function validCounts(task) {
  return Number.isSafeInteger(task.errors) && task.errors >= 0
    && Number.isSafeInteger(task.helps) && task.helps >= 0;
}

function validCurrent(task, cells) {
  if (!validFraction(task) || !validCounts(task)) return false;
  cells ??= calculationGrid(task).cells;
  if (!Number.isInteger(task.cursor) || task.cursor < 0 || task.cursor >= cells.length) return false;
  const draft = task.draft;
  return draft && typeof draft === 'object' && !Array.isArray(draft)
    && Object.entries(draft).every(([key, text]) => /^\d+$/.test(key) && Number(key) >= task.cursor
      && Number(key) < cells.length && typeof text === 'string' && text.length === 1)
    && (task.wrong === null || typeof task.wrong === 'string' && task.wrong.length === 1)
    && (task.helpGroup === null || task.helpGroup === cells[task.cursor].group);
}

function validate(state) {
  return Array.isArray(state?.history)
    && (state.current === null ? state.history.length > 0
      : validCurrent(state.current) && typeof state.current.revealed === 'boolean')
    && state.history.every(task => validFraction(task) && validCounts(task) && typeof task.revealed === 'boolean'
      && typeof task.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(task.day));
}

function legacyGroup(task) {
  if (task.phase === 'setup') return 'setup';
  if (task.phase === 'start') return 'calculate:0';
  return task.phase + ':' + task.index;
}

function migrateVersionOne(snapshot) {
  const {data} = snapshot;
  if (data?.current === null) return {...snapshot, version: 2};
  const old = data?.current;
  if (!validFraction(old) || !validCounts(old) || !['setup', 'start', 'calculate', 'bring'].includes(old.phase)
    || !Number.isInteger(old.index) || (['setup', 'start'].includes(old.phase) && old.index !== 0)
    || typeof old.hint !== 'boolean' || !old.draft || typeof old.draft !== 'object' || Array.isArray(old.draft)) {
    return null;
  }
  const cells = calculationGrid(old, true).cells.filter(cell => cell.kind !== 'comma');
  const group = legacyGroup(old);
  const cursor = cells.findIndex(cell => cell.group === group);
  if (cursor < 0) return null;
  const {numerator, denominator, errors, helps} = old;
  const current = {numerator, denominator, errors, helps, cursor, draft: {}, wrong: null,
    helpGroup: old.hint && old.phase !== 'start' ? group : null};
  const groupedIndexes = new Map();
  for (let index = cursor; cells[index]?.group === group; index++) {
    const {kind} = cells[index];
    if (!groupedIndexes.has(kind)) groupedIndexes.set(kind, []);
    groupedIndexes.get(kind).push(index);
  }
  for (const [kind, indexes] of groupedIndexes) {
    const saved = old.phase === 'start' ? '' : old.draft[kind];
    if (typeof saved !== 'string') continue;
    const digits = saved.trim().replace(/^0+(?=\d)/, '');
    if (digits.length > indexes.length) continue;
    for (const [offset, character] of [...digits].entries()) current.draft[indexes[offset]] = character;
  }
  if (old.mistake?.fields?.includes(cells[cursor].kind) && current.draft[cursor] !== cells[cursor].value) {
    current.wrong = current.draft[cursor] ?? null;
  }
  return {...snapshot, version: 2, data: {...data, current}};
}

function migrateToVersionThree(snapshot) {
  if (snapshot.version === 3) return snapshot;
  const old = snapshot.version === 1 ? migrateVersionOne(snapshot) : snapshot;
  if (old?.version !== 2) throw Error('Älterer Lernstand konnte nicht übernommen werden.');
  const task = old.data?.current;
  if (task === null) return {...old, version: 3};
  if (!validFraction(task)) throw Error('Gespeicherte Aufgabe konnte nicht übernommen werden.');

  const {cells} = calculationGrid(task, true);
  const commaIndex = cells.findIndex(cell => cell.kind === 'comma');
  const previousCells = cells.filter(cell => cell.kind !== 'comma');
  if (!validCurrent(task, previousCells)) throw Error('Gespeicherter Rechenweg konnte nicht übernommen werden.');

  const newIndex = index => index >= commaIndex ? index + 1 : index;
  const draft = Object.fromEntries(Object.entries(task.draft).map(([index, value]) => [newIndex(Number(index)), value]));
  // Version 1 already required the comma in the same step as the first added zero.
  const needsComma = snapshot.version === 2 && task.cursor === commaIndex;
  const current = {...task, draft, cursor: needsComma ? commaIndex : newIndex(task.cursor)};
  if (needsComma) {
    current.wrong = null;
    current.helpGroup = null;
  }
  return {...old, version: 3, data: {...old.data, current}};
}

function migrateSnapshot(snapshot) {
  const previous = migrateToVersionThree(snapshot);
  const task = previous.data?.current;
  if (task === null) return {...previous, version: stateVersion};
  if (!validFraction(task)) throw Error('Gespeicherte Aufgabe konnte nicht übernommen werden.');

  const previousCells = calculationGrid(task, true).cells;
  if (!validCurrent(task, previousCells)) throw Error('Gespeicherter Rechenweg konnte nicht übernommen werden.');
  const {cells} = calculationGrid(task);
  const position = cell => cell.row + ':' + cell.column;
  const previousIndex = new Map(previousCells.map((cell, index) => [position(cell), index]));
  const indexBefore = cell => previousIndex.get(position(cell));
  const cursor = cells.findIndex(cell => indexBefore(cell) >= task.cursor);
  const draft = {};
  for (let index = cursor; index < cells.length; index++) {
    const cell = cells[index];
    const oldIndex = indexBefore(cell);
    // Reordered rest digits that were already checked can be confirmed again in their grid cells.
    const value = oldIndex < task.cursor ? cell.value : task.draft[oldIndex];
    if (value !== undefined) draft[index] = value;
  }
  const wrong = indexBefore(cells[cursor]) === task.cursor ? task.wrong : null;
  const helpGroup = task.helpGroup === cells[cursor].group ? task.helpGroup : null;
  const current = {...task, cursor, draft, wrong, helpGroup, revealed: false};
  return {...previous, version: stateVersion, data: {...previous.data, current}};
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
const submit = q('[data-submit]');
const check = q('[data-check]');
const hint = q('[data-hint]');
const reveal = q('[data-reveal]');
const feedback = q('[data-feedback]');
const retry = q('[data-retry]');
const paper = q('[data-paper]');
const paperScroller = q('[data-paper-scroll]');
const keypad = q('[data-keypad]');
const markers = milestones.map(() => document.createElement('span'));
q('[data-milestones]').append(...markers);

let state;
let progress;
let unsaved = false;
let displayedDay;
let activeGrid;
let editCell;
let cellElements;
let signElements;
const bridge = createEduloBridge({
  root,
  widgetId: 'brueche-schriftlich-dividieren',
  stateVersion,
  scoreCount: 1 + milestones.length,
  fresh: () => ({current: newTask([]), history: []}),
  validate,
  migrateSnapshot,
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

function guidance(task, grid, cell) {
  if (cell.group === 'setup') return 'Der Bruchstrich bedeutet „geteilt durch“. Schreibe den Zähler zuerst und den Nenner danach.';
  if (cell.kind === 'comma') return 'Alle Stellen vor dem Komma sind berechnet. Trenne sie durch ein Komma von den Nachkommastellen.';
  const step = grid.steps[Number(cell.group.split(':')[1])];
  switch (cell.kind) {
    case 'digit':
      return 'Wie oft passt ' + task.denominator + ' in ' + step.partial + '?';
    case 'product':
      return 'Multipliziere deine neue Ergebnisziffer mit dem Divisor.';
    case 'remainder':
      return 'Ziehe das Produkt von der Teilzahl darüber ab. Beginne rechts bei den Einern.';
    case 'move':
      return step.next.kind === 'digit'
        ? 'Schau oben im Dividenden rechts neben der zuletzt verwendeten Stelle nach.'
        : 'Alle Ziffern des Dividenden sind verbraucht. Hänge an den Rest eine Null an.';
  }
}

function positionCell(element, {row, column, end}) {
  element.style.gridRow = row;
  element.style.gridColumn = end ? column + ' / ' + end : column;
  return element;
}

function printedCell(cell, className) {
  const element = document.createElement('span');
  element.className = className;
  element.textContent = cell.value;
  return positionCell(element, cell);
}

function showFeedback(text = '', kind = '') {
  if (feedback.textContent !== text) feedback.textContent = text;
  feedback.dataset.kind = kind;
}

function buildPaper(task) {
  activeGrid = calculationGrid(task);
  cellElements = activeGrid.cells.map(cell => printedCell(cell, 'paper-cell paper-' + cell.kind));
  signElements = activeGrid.signs.map(sign => printedCell(sign, sign.end ? 'paper-rule' : 'paper-cell paper-symbol'));
  editCell = document.createElement('input');
  editCell.type = 'text';
  editCell.className = 'paper-input';
  editCell.dataset.cell = '';
  editCell.inputMode = 'none';
  editCell.maxLength = 1;
  editCell.autocomplete = 'off';
  editCell.spellcheck = false;
  editCell.setAttribute('aria-describedby', 'brueche-schriftlich-dividieren-rueckmeldung');
  paper.replaceChildren(...signElements, ...cellElements, editCell);
}

function renderActiveCell(task) {
  cellElements.forEach((element, index) => { element.hidden = index >= task.cursor; });
  signElements.forEach((element, index) => { element.hidden = activeGrid.signs[index].showAt > task.cursor; });
  const cell = activeGrid.cells[task.cursor];
  positionCell(editCell, cell);
  editCell.dataset.kind = cell.kind;
  editCell.setAttribute('aria-label', cellLabels[cell.kind]);
  const draft = task.draft[task.cursor] ?? '';
  if (editCell.value !== draft) editCell.value = draft;
  const wrong = task.wrong !== null && draft === task.wrong;
  if (wrong) editCell.setAttribute('aria-invalid', 'true');
  else editCell.removeAttribute('aria-invalid');
  const helped = task.helpGroup === cell.group;
  hint.hidden = helped;
  reveal.hidden = false;
  q('[data-hint-text]').textContent = helped ? guidance(task, activeGrid, cell) : '';
  const prompt = cell.kind === 'comma' ? 'Setze das Komma im Ergebnis.' : '';
  const correction = cell.kind === 'comma' ? 'Hier gehört das Komma hin.'
    : draft === ',' ? 'Hier gehört eine Ziffer hin.' : 'Prüfe diese Ziffer.';
  showFeedback(wrong ? correction : prompt, wrong ? 'error' : '');
}

function focusNext() {
  const target = state.current ? editCell : submit;
  if (document.activeElement !== target) target.focus({preventScroll: true});
  if (state.current && target.value) target.select();
  const bounds = target.getBoundingClientRect();
  const keys = keypad.getBoundingClientRect();
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop ?? 0;
  if (target === editCell && !keypad.hidden && bounds.bottom > keys.top && bounds.top < keys.bottom) {
    target.scrollIntoView({block: 'center', inline: 'nearest'});
  } else if (bounds.top < top || bounds.bottom > top + (viewport?.height ?? window.innerHeight)) {
    target.scrollIntoView({block: 'nearest', inline: 'nearest'});
  } else if (target === editCell) {
    const paperBounds = paperScroller.getBoundingClientRect();
    if (bounds.left < paperBounds.left || bounds.right > paperBounds.right) {
      target.scrollIntoView({block: 'nearest', inline: 'nearest'});
    }
  }
}

function renderTask() {
  const complete = state.current === null;
  const task = state.current ?? state.history.at(-1);
  q('[data-numerator]').textContent = task.numerator;
  q('[data-denominator]').textContent = task.denominator;
  q('[data-fraction]').setAttribute('aria-label', task.numerator + ' durch ' + task.denominator + ' als Bruch');
  buildPaper(task);
  submit.hidden = !complete;
  keypad.hidden = complete;
  if (!complete) {
    renderActiveCell(task);
    return;
  }
  editCell.hidden = true;
  hint.hidden = true;
  reveal.hidden = true;
  q('[data-hint-text]').textContent = '';
  const credit = progress.lastCredit;
  const points = pointsLabel(credit) + (credit === 1 ? ' Übepunkt' : ' Übepunkte');
  const result = activeGrid.quotient;
  showFeedback(task.revealed ? 'Die Dezimalzahl ist ' + result + '. Dafür gibt es 0 Übepunkte.'
    : 'Richtig! Die Dezimalzahl ist ' + result + '. Dafür gibt es ' + points + '.', task.revealed ? 'revealed' : 'correct');
}

function finish() {
  const {numerator, denominator, errors, helps, revealed} = state.current;
  state.history.push({numerator, denominator, errors, helps, revealed, day: dayOf()});
  state.current = null;
  progress = summarize(state.history);
  save();
  renderTask();
  renderProgress();
  focusNext();
}

function setDraft(value) {
  const task = state.current;
  if (!task || controls.disabled) return;
  if (value) task.draft[task.cursor] = value.slice(0, 1);
  else delete task.draft[task.cursor];
  renderActiveCell(task);
  save(true);
  focusNext();
}

function advance(task, cursor) {
  const group = activeGrid.cells[task.cursor].group;
  for (let index = task.cursor; index < cursor; index++) delete task.draft[index];
  task.wrong = null;
  task.cursor = cursor;
  const next = activeGrid.cells[task.cursor];
  if (!next) {
    finish();
    return;
  }
  if (group !== next.group) task.helpGroup = null;
  save();
  renderActiveCell(task);
  focusNext();
}

function checkCell() {
  const task = state.current;
  if (!task || controls.disabled) return;
  const cell = activeGrid.cells[task.cursor];
  const answer = task.draft[task.cursor];
  if (!answer) {
    showFeedback(cell.kind === 'comma' ? 'Trage zuerst ein Komma ein.' : 'Trage zuerst eine Ziffer ein.', 'error');
    focusNext();
    return;
  }
  if (!/^[\d,]$/.test(answer)) {
    showFeedback(cell.kind === 'comma' ? 'Tippe ein Komma.' : 'Tippe eine Ziffer.', 'error');
    focusNext();
    return;
  }
  if (answer !== cell.value) {
    if (task.wrong !== answer) task.errors += 1;
    task.wrong = answer;
    save();
    renderActiveCell(task);
    focusNext();
    return;
  }
  advance(task, task.cursor + 1);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (controls.disabled) return;
  if (state.current) {
    checkCell();
    return;
  }
  state.current = newTask(state.history);
  save();
  renderTask();
  focusNext();
});

paper.addEventListener('input', event => {
  if (event.target === editCell && !event.isComposing) setDraft(editCell.value);
});

paper.addEventListener('keydown', event => {
  if (event.target !== editCell || event.key !== 'Enter' || event.isComposing) return;
  event.preventDefault();
  checkCell();
});

paper.addEventListener('focusin', event => {
  if (event.target === editCell && editCell.value) editCell.select();
});

keypad.addEventListener('pointerdown', event => {
  if (document.activeElement === editCell && event.target.closest('button')) event.preventDefault();
});

keypad.addEventListener('click', event => {
  const button = event.target.closest('button[data-key]');
  if (!button || controls.disabled || !state?.current) return;
  setDraft(button.dataset.key === 'clear' ? '' : button.dataset.key);
});
check.addEventListener('click', checkCell);

hint.addEventListener('click', () => {
  if (controls.disabled || !state.current) return;
  const task = state.current;
  const cell = activeGrid.cells[task.cursor];
  if (task.helpGroup === cell.group) return;
  task.helpGroup = cell.group;
  task.helps += 1;
  save();
  renderActiveCell(task);
  focusNext();
});

reveal.addEventListener('click', () => {
  const task = state.current;
  if (controls.disabled || !task) return;
  const {cells} = activeGrid;
  const {kind, group} = cells[task.cursor];
  let end = task.cursor + 1;
  while (cells[end]?.kind === kind && cells[end].group === group) end += 1;
  task.revealed = true;
  advance(task, end);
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
