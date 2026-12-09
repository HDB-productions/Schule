// Aufgabe aus einer Rate und zwei verschiedenen Mengen erzeugen.
// Die Zahl hinter dem Skalierungsfaktor gibt die Dezimalstellen an.
const ratioTaskDefinitions = [
  {
    id: 'supermarkt', title: 'Äpfel im Supermarkt', units: ['kg', '€'], labels: ['Masse der Äpfel', 'Preis'],
    target: [known => "Masse der Äpfel für " + known, known => "Preis für " + known + " Äpfel"],
    quantity: [1, 1], rate: [19, 39, 2], counts: [5, 35],
    given: (a, b) => 'Mia bezahlt für ' + a + ' Äpfel ' + b + '. Der Kilopreis bleibt gleich.',
    ask: [
      b => 'Wie viele Kilogramm Äpfel bekommt Mia für ' + b + '?',
      a => 'Wie viel bezahlt Mia für ' + a + ' Äpfel?'
    ]
  },
  {
    id: 'benzin', title: 'Benzinverbrauch', units: ['km', 'l'], labels: ['Fahrstrecke', 'Benzinmenge'],
    target: [known => "Fahrstrecke mit " + known + " Benzin", known => "Benzinmenge für " + known],
    quantity: [10, 0], rate: [5, 9, 1], counts: [4, 45],
    given: (a, b) => 'Ein Auto braucht für ' + a + ' insgesamt ' + b + ' Benzin. Der Verbrauch pro Kilometer bleibt gleich.',
    ask: [
      b => 'Wie weit kommt das Auto mit ' + b + ' Benzin?',
      a => 'Wie viel Benzin braucht es für ' + a + '?'
    ]
  },
  {
    id: 'rezept', title: 'Pfannkuchen backen', units: ['Pfannkuchen', 'g'], labels: ['Anzahl', 'Mehlmenge'],
    target: [known => "Anzahl der Pfannkuchen aus " + known + " Mehl", known => "Mehlmenge für " + known],
    quantity: [1, 0], rate: [32, 54, 0], counts: [4, 20],
    given: (a, b) => 'Paul braucht für ' + a + ' genau ' + b + ' Mehl. Er möchte dasselbe Rezept verwenden.',
    ask: [
      b => 'Wie viele Pfannkuchen kann Paul mit ' + b + ' Mehl backen?',
      a => 'Wie viel Mehl braucht Paul für ' + a + '?'
    ]
  },
  {
    id: 'wechselkurs', title: 'Beim Geldwechsel', units: ['€', 'CHF'], labels: ['Eurobetrag', 'Frankenbetrag'],
    target: [known => "Eurobetrag für " + known, known => "Frankenbetrag für " + known],
    quantity: [1, 0], rate: [90, 99, 2], counts: [20, 140],
    given: (a, b) => 'In dieser Aufgabe gilt ein fester Wechselkurs ohne Gebühren. Für ' + a + ' bekommt man ' + b + '.',
    ask: [
      b => 'Wie viel Euro sind ' + b + '?',
      a => 'Wie viele Schweizer Franken bekommt man für ' + a + '?'
    ]
  },
  {
    id: 'radfahren', title: 'Mit dem Fahrrad unterwegs', units: ['min', 'km'], labels: ['Fahrzeit', 'Fahrstrecke'],
    target: [known => "Fahrzeit für " + known, known => "Fahrstrecke in " + known],
    quantity: [5, 0], rate: [12, 21, 1], counts: [3, 18],
    given: (a, b) => 'Lena fährt mit gleichbleibendem Tempo. In ' + a + ' legt sie ' + b + ' zurück.',
    ask: [
      b => 'Wie lange braucht Lena für ' + b + '?',
      a => 'Wie weit fährt sie in ' + a + '?'
    ]
  },
  {
    id: 'lohn', title: 'Taschengeld aufbessern', units: ['h', '€'], labels: ['Arbeitszeit', 'Lohn'],
    target: [known => "Arbeitszeit für " + known + " Lohn", known => "Lohn für " + known + " Gartenarbeit"],
    quantity: [5, 1], rate: [500, 801, 2], counts: [3, 20],
    given: (a, b) => 'Ben bekommt für ' + a + ' Gartenarbeit ' + b + '. Der Stundenlohn bleibt gleich.',
    ask: [
      b => 'Wie lange muss Ben arbeiten, um ' + b + ' zu verdienen?',
      a => 'Wie viel verdient Ben für ' + a + ' Gartenarbeit?'
    ]
  },
  {
    id: 'karte', title: 'Auf der Landkarte', units: ['cm', 'km'], labels: ['Kartenstrecke', 'Wirkliche Strecke'],
    target: [known => "Kartenstrecke für " + known + " Luftlinie", known => "Wirkliche Strecke bei " + known + " auf der Karte"],
    quantity: [5, 1], rate: [5, 25, 1], counts: [2, 24],
    given: (a, b) => 'Auf einer Landkarte entsprechen ' + a + ' genau ' + b + ' Luftlinie.',
    ask: [
      b => 'Wie lang ist eine Strecke von ' + b + ' Luftlinie auf der Karte?',
      a => 'Zwei Orte liegen auf der Karte ' + a + ' auseinander. Wie weit sind sie in Wirklichkeit voneinander entfernt?'
    ]
  },
  {
    id: 'wasser', title: 'Ein Becken füllen', units: ['min', 'l'], labels: ['Zeit', 'Wassermenge'],
    target: [known => "Füllzeit für " + known + " Wasser", known => "Wassermenge nach " + known],
    quantity: [1, 0], rate: [8, 17, 0], counts: [3, 32],
    given: (a, b) => 'Aus einem Schlauch fließen in ' + a + ' genau ' + b + ' Wasser. Der Durchfluss bleibt gleich.',
    ask: [
      b => 'Wie lange dauert es, bis ' + b + ' Wasser im anfangs leeren Becken sind?',
      a => 'Wie viel Wasser fließt in ' + a + ' aus dem Schlauch?'
    ]
  },
  {
    id: 'kopien', title: 'Im Copyshop', units: ['Kopien', '€'], labels: ['Anzahl', 'Preis'],
    target: [known => "Anzahl der Kopien für " + known, known => "Preis für " + known],
    quantity: [1, 0], rate: [8, 18, 2], counts: [12, 100],
    given: (a, b) => 'Im Copyshop kosten ' + a + ' insgesamt ' + b + '. Der Preis pro Kopie bleibt gleich.',
    ask: [
      b => 'Wie viele Kopien kann man für ' + b + ' machen lassen?',
      a => 'Wie viel bezahlt man für ' + a + '?'
    ]
  },
  {
    id: 'freizeitpark', title: 'Karussell im Freizeitpark', units: ['min', 'Umdrehungen'], labels: ['Fahrzeit', 'Anzahl der Umdrehungen'],
    target: [known => "Fahrzeit für " + known, known => "Anzahl der Umdrehungen in " + known],
    quantity: [1, 0], rate: [2, 5, 0], counts: [2, 8],
    given: (a, b) => 'Ein Karussell dreht sich gleichmäßig. In ' + a + ' macht es ' + b + '.',
    ask: [
      b => 'Wie lange braucht das Karussell für ' + b + '?',
      a => 'Wie viele Umdrehungen schafft das Karussell in ' + a + '?'
    ]
  },
  {
    id: 'drucker', title: 'Seiten aus dem Drucker', units: ['min', 'Seiten'], labels: ['Druckzeit', 'Seitenzahl'],
    target: [known => "Druckzeit für " + known, known => "Seitenzahl nach " + known],
    quantity: [1, 0], rate: [8, 24, 0], counts: [2, 12],
    given: (a, b) => 'Ein Drucker schafft in ' + a + ' genau ' + b + '. Er druckt durchgehend mit gleichem Tempo.',
    ask: [b => 'Wie lange braucht er für ' + b + '?', a => 'Wie viele Seiten druckt er in ' + a + '?']
  },
  {
    id: 'stoff', title: 'Stoff für ein Nähprojekt', units: ['m', '€'], labels: ['Stofflänge', 'Preis'],
    target: [known => "Stofflänge für " + known, known => "Preis für " + known + " Stoff"],
    quantity: [25, 2], rate: [175, 425, 2], counts: [2, 20],
    given: (a, b) => 'Im Stoffladen kosten ' + a + ' Stoff ' + b + '. Der Meterpreis bleibt gleich.',
    ask: [b => 'Wie viel Meter Stoff bekommt man für ' + b + '?', a => 'Wie viel bezahlt man für ' + a + ' Stoff?']
  },
  {
    id: 'farbe', title: 'Eine Wand streichen', units: ['m²', 'l'], labels: ['Wandfläche', 'Farbmenge'],
    target: [known => "Wandfläche für " + known + " Farbe", known => "Farbmenge für " + known],
    quantity: [1, 0], rate: [12, 20, 2], counts: [5, 40],
    given: (a, b) => 'Für ' + a + ' Wandfläche braucht man ' + b + ' Farbe. Die Farbe wird überall gleich dick aufgetragen.',
    ask: [b => 'Für wie viel Quadratmeter reichen ' + b + ' Farbe?', a => 'Wie viel Farbe braucht man für ' + a + '?']
  },
  {
    id: 'saft', title: 'Saftschorle mischen', units: ['l', 'ml'], labels: ['Fertige Schorle', 'Saftmenge'],
    target: [known => "Schorlemenge aus " + known + " Saft", known => "Saftmenge für " + known + " Schorle"],
    quantity: [5, 1], rate: [100, 200, 0], counts: [2, 12],
    given: (a, b) => 'Für ' + a + ' fertige Schorle braucht Noor ' + b + ' Saft. Das Mischungsverhältnis bleibt gleich.',
    ask: [b => 'Wie viel Schorle kann Noor mit ' + b + ' Saft mischen?', a => 'Wie viel Saft braucht Noor für ' + a + ' Schorle?']
  },
  {
    id: 'pakete', title: 'Gleiche Pakete', units: ['Pakete', 'kg'], labels: ['Anzahl', 'Gesamtmasse'],
    target: [known => "Anzahl der Pakete mit insgesamt " + known, known => "Gesamtmasse von " + known],
    quantity: [1, 0], rate: [125, 375, 2], counts: [2, 20],
    given: (a, b) => 'Alle Pakete einer Lieferung haben dieselbe Masse. ' + a + ' wiegen zusammen ' + b + '.',
    ask: [b => 'Wie viele Pakete wiegen zusammen ' + b + '?', a => 'Wie viel wiegen ' + a + ' zusammen?']
  },
  {
    id: 'tickets', title: 'Kinokarten für eine Gruppe', units: ['Karten', '€'], labels: ['Anzahl', 'Preis'],
    target: [known => "Anzahl der Kinokarten für " + known, known => "Preis für " + known],
    quantity: [1, 0], rate: [750, 1250, 2], counts: [2, 16],
    given: (a, b) => 'An der Kinokasse kosten ' + a + ' zusammen ' + b + '. Jede Karte hat denselben Preis.',
    ask: [b => 'Wie viele Kinokarten bekommt man für ' + b + '?', a => 'Wie viel kosten ' + a + '?']
  },
  {
    id: 'seil', title: 'Seil auf der Rolle', units: ['m', 'g'], labels: ['Seillänge', 'Seilmasse'],
    target: [known => "Seillänge bei " + known + " Seilmasse", known => "Masse von " + known + " Seil"],
    quantity: [5, 1], rate: [18, 42, 0], counts: [2, 30],
    given: (a, b) => 'Ein Seil ist überall gleich dick. Ein Stück von ' + a + ' wiegt ' + b + '.',
    ask: [b => 'Wie lang ist ein Stück von ' + b + '?', a => 'Wie viel wiegt ein ' + a + ' langes Stück?']
  },
  {
    id: 'honig', title: 'Honig abfüllen', units: ['Gläser', 'kg'], labels: ['Anzahl', 'Honigmasse'],
    target: [known => "Anzahl der Gläser für " + known + " Honig", known => "Honigmasse für " + known],
    quantity: [1, 0], rate: [25, 50, 2], counts: [2, 24],
    given: (a, b) => 'In alle Gläser füllt die Imkerin dieselbe Menge Honig. ' + a + ' enthalten zusammen ' + b + ' Honig.',
    ask: [b => 'Wie viele Gläser kann sie mit ' + b + ' Honig füllen?', a => 'Wie viel Honig braucht sie für ' + a + '?']
  },
  {
    id: 'zug', title: 'Zugfahrt mit konstantem Tempo', units: ['min', 'km'], labels: ['Fahrzeit', 'Strecke'],
    target: [known => "Fahrzeit für " + known, known => "Fahrstrecke in " + known],
    quantity: [1, 0], rate: [12, 25, 1], counts: [5, 60],
    given: (a, b) => 'Ein Zug fährt auf einer Strecke ohne Halt und mit gleichbleibendem Tempo. In ' + a + ' fährt er ' + b + '.',
    ask: [b => 'Wie lange braucht der Zug für ' + b + '?', a => 'Wie weit fährt der Zug in ' + a + '?']
  },
  {
    id: 'schwimmen', title: 'Im Schwimmbad', units: ['min', 'm'], labels: ['Schwimmzeit', 'Schwimmstrecke'],
    target: [known => "Schwimmzeit für " + known, known => "Schwimmstrecke in " + known],
    quantity: [1, 0], rate: [25, 40, 0], counts: [2, 20],
    given: (a, b) => 'Sam schwimmt in ' + a + ' genau ' + b + ' und hält das Tempo bis zum Ende des Trainings.',
    ask: [b => 'Wie lange braucht Sam für ' + b + '?', a => 'Wie weit schwimmt Sam in ' + a + '?']
  },
  {
    id: 'futter', title: 'Futter für die Kaninchen', units: ['Tage', 'g'], labels: ['Zeitraum', 'Futtermenge'],
    target: [known => "Zeitraum für " + known + " Futter", known => "Futtermenge für " + known],
    quantity: [1, 0], rate: [80, 160, 0], counts: [2, 18],
    given: (a, b) => 'Die Kaninchengruppe bekommt jeden Tag gleich viel Futter. Für ' + a + ' braucht sie insgesamt ' + b + '.',
    ask: [b => 'Für wie viele Tage reicht ein Vorrat von ' + b + '?', a => 'Wie viel Futter braucht die Gruppe für ' + a + '?']
  },
  {
    id: 'saatgut', title: 'Rasen aussäen', units: ['m²', 'g'], labels: ['Rasenfläche', 'Saatgutmenge'],
    target: [known => "Rasenfläche für " + known + " Saatgut", known => "Saatgutmenge für " + known],
    quantity: [1, 0], rate: [20, 35, 0], counts: [5, 45],
    given: (a, b) => 'Rasensaat wird überall gleich dicht ausgestreut. Für ' + a + ' werden ' + b + ' gebraucht.',
    ask: [b => 'Für wie viel Quadratmeter reichen ' + b + ' Saatgut?', a => 'Wie viel Saatgut braucht man für ' + a + '?']
  },
  {
    id: 'fotos', title: 'Fotoabzüge bestellen', units: ['Fotos', '€'], labels: ['Anzahl', 'Preis'],
    target: [known => "Anzahl der Fotos für " + known, known => "Preis von " + known],
    quantity: [1, 0], rate: [12, 29, 2], counts: [10, 80],
    given: (a, b) => 'Jeder Fotoabzug kostet gleich viel und die Abholung ist kostenlos. ' + a + ' kosten ' + b + '.',
    ask: [b => 'Wie viele Fotos kann man für ' + b + ' bestellen?', a => 'Wie viel kosten ' + a + '?']
  },
  {
    id: 'foerderband', title: 'Kisten auf dem Förderband', units: ['min', 'Kisten'], labels: ['Laufzeit', 'Anzahl'],
    target: [known => "Laufzeit für " + known, known => "Anzahl der Kisten in " + known],
    quantity: [1, 0], rate: [6, 15, 0], counts: [2, 15],
    given: (a, b) => 'Auf einem Förderband bewegen sich die Kisten in gleichmäßigen Abständen. In ' + a + ' fährt es ' + b + ' weiter.',
    ask: [b => 'Wie lange braucht das Band für ' + b + '?', a => 'Wie viele Kisten transportiert das Band in ' + a + '?']
  },
  {
    id: 'modellbau', title: 'Ein maßstabsgetreues Modell', units: ['cm', 'm'], labels: ['Länge am Modell', 'Länge in Wirklichkeit'],
    target: [known => "Länge am Modell für " + known + " in Wirklichkeit", known => "Länge in Wirklichkeit für " + known + " am Modell"],
    quantity: [5, 1], rate: [15, 40, 2], counts: [2, 30],
    given: (a, b) => 'Ein Modell bildet alle Längen im gleichen Maßstab ab. ' + a + ' am Modell entsprechen ' + b + ' in Wirklichkeit.',
    ask: [b => 'Wie lang ist am Modell eine Strecke, die in Wirklichkeit ' + b + ' lang ist?', a => 'Welcher Länge entsprechen ' + a + ' am Modell in Wirklichkeit?']
  },
  {
    id: 'brennholz', title: 'Brennholz kaufen', units: ['kg', '€'], labels: ['Holzmasse', 'Preis'],
    target: [known => "Holzmasse für " + known, known => "Preis für " + known + " Brennholz"],
    quantity: [1, 0], rate: [35, 65, 2], counts: [5, 40],
    given: (a, b) => 'Ein Händler verkauft Brennholz zu einem festen Kilopreis. Für ' + a + ' kassiert er ' + b + '.',
    ask: [b => 'Wie viel Brennholz bekommt man für ' + b + '?', a => 'Wie viel kosten ' + a + ' Brennholz?']
  }
];
const ratioContextIds = ratioTaskDefinitions.map(definition => definition.id);
const unitAlternatives = {
  kg: ['g', 1000, 0, 4], g: ['kg', 0.001, 500, Infinity],
  l: ['ml', 1000, 0, 10], ml: ['l', 0.001, 500, Infinity],
  h: ['min', 60, 0, 6], min: ['s', 60, 0, 10],
  km: ['m', 1000, 0, 15], m: ['cm', 100, 0, 15]
};
const randomDraw = new Uint32Array(1);

function ratioTaskRandomInteger(min, max) {
  const span = max - min + 1;
  const limit = 2 ** 32 - (2 ** 32 % span);
  do { globalThis.crypto.getRandomValues(randomDraw); } while (randomDraw[0] >= limit);
  return min + randomDraw[0] % span;
}

function taskDecimal(integer, places) {
  if (!places) return String(integer);
  const digits = String(integer).padStart(places + 1, '0');
  return (digits.slice(0, -places) + '.' + digits.slice(-places)).replace(/0+$/, '').replace(/\.$/, '');
}

function taskQuantity(value, unit, alternateUnits) {
  const alternate = alternateUnits && unitAlternatives[unit];
  if (alternate) {
    const [label, multiplier, from, to] = alternate;
    if (Number(value) >= from && Number(value) <= to && ratioTaskRandomInteger(1, 10) <= 3) {
      return convertQuantity(value, label, multiplier);
    }
  }
  const amount = unit === '€' || unit === 'CHF' ? Number(value).toFixed(2) : value;
  return amount.replace('.', ',') + ' ' + unit;
}

function convertQuantity(value, label, multiplier) {
  const [whole, fraction = ''] = value.split('.');
  const digits = Number(whole + fraction);
  const converted = multiplier < 1 ? taskDecimal(digits, fraction.length + 3) :
    taskDecimal(digits * multiplier, fraction.length);
  return converted.replace('.', ',') + ' ' + label;
}

function generateRatioTask(id) {
  const { title, units, labels, quantity, rate, counts, given, ask, target } =
    ratioTaskDefinitions.find(definition => definition.id === id);
  const alternateUnits = ratioTaskRandomInteger(1, 10) <= 4;
  const [firstUnit, firstPlaces] = quantity;
  const [minimum, maximum, secondPlaces] = rate;
  let values;
  do {
    const first = ratioTaskRandomInteger(...counts);
    const second = ratioTaskRandomInteger(...counts);
    const secondUnit = ratioTaskRandomInteger(minimum, maximum);
    values = [
      taskDecimal(first * firstUnit, firstPlaces), taskDecimal(first * secondUnit, secondPlaces),
      taskDecimal(second * firstUnit, firstPlaces), taskDecimal(second * secondUnit, secondPlaces)
    ];
  } while (new Set(values).size !== 4);
  const unknown = ratioTaskRandomInteger(2, 3);
  const knownDimension = 3 - unknown;
  const show = (value, dimension) => taskQuantity(value, units[dimension], alternateUnits);
  const knownQuantity = show(values[knownDimension + 2], knownDimension);
  return {
    id, title, units, labels, values, unknown,
    lead: given(show(values[0], 0), show(values[1], 1)),
    question: ask[unknown - 2](knownQuantity),
    target: target[unknown - 2](knownQuantity)
  };
}

// Alte Lernstände enthalten noch keine gespeicherte Variablenbeschreibung.
function ratioTaskTarget(task) {
  if (typeof task.target === 'string' && task.target.trim()) return task.target;
  const definition = ratioTaskDefinitions.find(item => item.id === task.id);
  const knownDimension = 3 - task.unknown;
  const units = task.units || definition.units;
  const knownQuantity = taskQuantity(task.values[knownDimension + 2], units[knownDimension], false);
  return definition.target[task.unknown - 2](knownQuantity);
}

// Exakte Arithmetik für Dezimalzahlen und Brüche.
const variable = Symbol('x');

function rational(n, d = 1n) {
  if (d === 0n) return null;
  if (d < 0n) { n = -n; d = -d; }
  let a = n < 0n ? -n : n;
  let b = d;
  while (b !== 0n) [a, b] = [b, a % b];
  return { n: n / a, d: d / a };
}

function multiply(a, b) { return rational(a.n * b.n, a.d * b.d); }
function equalNumbers(a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; }

function withoutOuterParentheses(text) {
  let value = text.trim();
  while (value.startsWith('(') && value.endsWith(')')) {
    let depth = 0;
    let end = 0;
    for (; end < value.length; end++) {
      if (value[end] === '(') depth++;
      if (value[end] === ')') depth--;
      if (depth === 0) break;
    }
    if (end !== value.length - 1) break;
    value = value.slice(1, -1).trim();
  }
  return value;
}

function readDecimal(text) {
  let value = withoutOuterParentheses(text).replace(/[−–]/g, '-').replace(/[\u00a0\u202f]/g, ' ');
  if (/^[+-]?\d{1,3}(?:\.\d{3})+,\d+$/.test(value)) value = value.replaceAll('.', '');
  const match = /^([+-]?)(?:(\d{1,3}(?: \d{3})+|\d+)(?:[.,](\d*))?|[.,](\d+))$/.exec(value);
  if (!match) return null;
  const [, sign, whole = '0', decimals, leadingDecimals] = match;
  const fraction = decimals ?? leadingDecimals ?? '';
  return rational(BigInt(sign + whole.replaceAll(' ', '') + fraction), 10n ** BigInt(fraction.length));
}

function readNumber(text) {
  const parts = withoutOuterParentheses(text).split(/[/:⁄÷]/u);
  if (parts.length === 1) return readDecimal(parts[0]);
  if (parts.length !== 2) return null;
  const [a, b] = parts.map(readDecimal);
  return a && b ? rational(a.n * b.d, a.d * b.n) : null;
}

function displayNumber(value) {
  const negative = value.n < 0n ? '−' : '';
  const magnitude = value.n < 0n ? -value.n : value.n;
  const whole = magnitude / value.d;
  let rest = magnitude % value.d;
  let decimals = '';
  while (rest && decimals.length < 10) {
    rest *= 10n;
    decimals += String(rest / value.d);
    rest %= value.d;
  }
  if (rest) return negative + magnitude + '/' + value.d;
  return negative + whole + (decimals ? ',' + decimals : '');
}

function readFactor(raw) {
  const value = withoutOuterParentheses(raw);
  return /^x$/i.test(value) ? variable : readNumber(value);
}

// Terme mit rationalen Koeffizienten und ganzzahligen x-Potenzen.
// Die gesuchten Größen sind positiv. Nenner wie 3x sind daher zulässig.
const one = rational(1n);
const maxPower = 12;
const termLimit = 160;
const coefficientLimit = 10n ** 256n;
const constant = value => value.n === 0n ? new Map() : new Map([[0, value]]);

function putTerm(result, power, value) {
  const prior = result.get(power);
  const sum = prior ? rational(prior.n * value.d + value.n * prior.d, prior.d * value.d) : value;
  if (sum.n >= coefficientLimit || sum.n <= -coefficientLimit || sum.d >= coefficientLimit) {
    throw Error('Die Zahlen in diesem Schritt sind zu groß. Wähle eine kleinere Umformung.');
  }
  if (sum.n === 0n) result.delete(power);
  else result.set(power, sum);
}

function addTerms(left, right) {
  const result = new Map(left);
  for (const [power, value] of right) putTerm(result, power, value);
  return result;
}

function negateTerm(terms) {
  return new Map([...terms].map(([power, value]) => [power, { n: -value.n, d: value.d }]));
}

function multiplyTerms(left, right) {
  const result = new Map();
  for (const [p, a] of left) {
    for (const [q, b] of right) {
      if (Math.abs(p + q) > maxPower) throw Error('Verwende x-Potenzen bis zur zwölften Potenz.');
      putTerm(result, p + q, multiply(a, b));
    }
  }
  return result;
}

function reciprocal(terms) {
  if (!terms.size) throw Error('Durch null darfst du nicht teilen.');
  if (terms.size !== 1) throw Error('Als Nenner ist eine Zahl oder ein Produkt wie 3 · x möglich.');
  const [[power, { n, d }]] = terms;
  return new Map([[-power, rational(d, n)]]);
}

function raiseTerm(terms, exponent) {
  if (!terms.size && exponent <= 0) throw Error('Diese Potenz von null ist nicht definiert.');
  let value = constant(one);
  const base = exponent < 0 ? reciprocal(terms) : terms;
  for (let i = 0; i < Math.abs(exponent); i++) value = multiplyTerms(value, base);
  return value;
}

function readTerm(raw) {
  const text = raw.toLowerCase().trim().replace(/[−–]/g, '-').replace(/[·⋅×]/g, '*')
    .replace(/[÷:⁄]/g, '/').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/\d{1,3}(?:\.\d{3})+,\d+/g, number => number.replaceAll('.', ''))
    .replace(/,/g, '.').replace(/\s/g, '');
  if (!text || raw.length > termLimit) throw Error('Gib einen Term mit bis zu 160 Zeichen ein.');
  const tokens = text.match(/\d+(?:\.\d*)?|\.\d+|[x()+*/^-]/g) || [];
  if (tokens.join('') !== text) throw Error('Verwende Zahlen, x, Rechenzeichen oder Klammern.');
  let i = 0;

  function atom() {
    const token = tokens[i++];
    if (token === '+') return atom();
    if (token === '-') return negateTerm(atom());
    let value;
    if (token === '(') {
      value = sum();
      if (tokens[i++] !== ')') throw Error('Prüfe die Klammern.');
    } else if (token === 'x') {
      value = new Map([[1, one]]);
    } else if (token && /^[\d.]/.test(token)) {
      value = constant(readDecimal(token));
    } else {
      throw Error('Hier fehlt eine Zahl, x oder eine Klammer.');
    }
    if (tokens[i] === '^') {
      i++;
      const negative = tokens[i] === '-';
      if (negative || tokens[i] === '+') i++;
      const exponent = tokens[i++];
      if (!/^\d+$/.test(exponent ?? '') || Number(exponent) > maxPower) {
        throw Error('Verwende ganzzahlige Exponenten von −12 bis 12.');
      }
      value = raiseTerm(value, Number(exponent) * (negative ? -1 : 1));
    }
    return value;
  }

  function product() {
    let value = atom();
    while (i < tokens.length) {
      const token = tokens[i];
      const implicit = token === 'x' || token === '(' || /^[\d.]/.test(token);
      if (!implicit && token !== '*' && token !== '/') break;
      if (!implicit) i++;
      const factor = atom();
      value = multiplyTerms(value, token === '/' ? reciprocal(factor) : factor);
    }
    return value;
  }

  function sum() {
    let value = product();
    while (tokens[i] === '+' || tokens[i] === '-') {
      const token = tokens[i++];
      const right = product();
      value = addTerms(value, token === '-' ? negateTerm(right) : right);
    }
    return value;
  }

  const value = sum();
  if (i !== tokens.length) throw Error('Prüfe die Reihenfolge der Zeichen und Klammern.');
  return value;
}

function sameTerms(left, right) {
  return left.size === right.size && [...left].every(([power, value]) => equalNumbers(value, right.get(power)));
}

function applyOperation(sides, operation) {
  const terms = sides.map(readTerm);
  if (operation === null) return terms;
  const raw = operation.trim().replace(/^\|\s*/, '');
  if (raw.toLowerCase() === 'seiten tauschen') return terms.reverse();
  if (raw.toLowerCase() === 'kehrwert') return terms.map(reciprocal);
  const op = raw[0];
  if (['+', '−', '–', '-'].includes(op)) {
    const summand = readTerm(raw);
    return terms.map(term => addTerms(term, summand));
  }
  const dividing = [':', '/', '÷', '⁄'].includes(op);
  if (dividing || ['·', '*', '×', '⋅'].includes(op)) {
    const factor = readTerm(raw.slice(1));
    if (factor.size !== 1) throw Error('Wähle zum Multiplizieren oder Teilen eine Zahl ungleich null oder ein Produkt wie 3 · x.');
    const scaling = dividing ? reciprocal(factor) : factor;
    return terms.map(term => multiplyTerms(term, scaling));
  }
  throw Error('Beginne die Umformung mit +, −, · oder :.');
}

function termText(value) {
  const parts = [...value].sort(([a], [b]) => b - a).map(([power, amount], index) => {
    const sign = amount.n < 0n ? '−' : index ? '+' : '';
    const n = amount.n < 0n ? -amount.n : amount.n;
    const d = amount.d;
    const exponent = Math.abs(power);
    const x = exponent === 1 ? 'x' : 'x^' + exponent;
    let term;
    if (power < 0) term = d === 1n ? n + '/' + x : n + '/(' + d + '·' + x + ')';
    else if (!power) term = displayNumber({ n, d });
    else term = n === d ? x : displayNumber({ n, d }) + '·' + x;
    return sign + term;
  });
  return parts.join(' ') || '0';
}

function ratioFactorText(raw) {
  const value = readFactor(raw);
  return value === variable ? 'x' : displayNumber(value);
}

function initialSides(ratio) {
  const factors = ratio.map(ratioFactorText);
  return ['(' + factors[0] + ')/(' + factors[1] + ')', '(' + factors[2] + ')/(' + factors[3] + ')'];
}

function currentSides(state) {
  const row = state.steps.at(-1);
  return row ? [row.left, row.right] : initialSides(state.ratio);
}

function isolatedExpression([left, right]) {
  if (/^x$/i.test(withoutOuterParentheses(left))) return right;
  if (/^x$/i.test(withoutOuterParentheses(right))) return left;
  return '';
}

function calculationValue(expression) {
  if (!expression || /x/i.test(expression) || readDecimal(expression)) return null;
  return readTerm(expression).get(0) ?? rational(0n);
}

function ratioPhase(state) {
  if (!state.confirmed) return 'ratio';
  if (state.answer !== null) return 'done';
  if (state.pending) return state.pending.left === null ? 'left' : 'right';
  const expression = isolatedExpression(currentSides(state));
  if (calculationValue(expression)) return 'done';
  return readNumber(expression) ? 'answer' : 'operation';
}

function resultNumber(task) {
  return readNumber(task.values[task.unknown]);
}

function checkRatio(task, ratio) {
  if (ratio.some(value => !value.trim())) return 'Fülle noch die leeren Felder aus.';
  const terms = ratio.map(readFactor);
  if (terms.some(term => term === null)) return 'Schreibe in jedes Bruchfeld eine Zahl, einen Bruch oder x.';
  if (terms.filter(term => term === variable).length !== 1) return 'Setze x genau einmal ein.';
  if (terms.some(term => term !== variable && term.n === 0n)) return 'Alle drei Zahlen müssen ungleich null sein.';
  const [a, b, c, d] = terms.map(term => term === variable ? resultNumber(task) : term);
  return equalNumbers(multiply(a, d), multiply(b, c)) ? '' :
    'Mit dieser Gleichung erhältst du einen anderen Wert für x. Prüfe, welche Angaben zusammengehören und ob die Einheiten übereinstimmen.';
}

function suggestedOperation(state) {
  if (!state.steps.length) {
    const [, a, , b] = state.ratio.map(ratioFactorText);
    return '·((' + a + ')·(' + b + '))';
  }
  const [left, right] = currentSides(state).map(readTerm);
  const difference = addTerms(left, negateTerm(right));
  const low = Math.min(...difference.keys());
  const high = Math.max(...difference.keys());
  if (low < 0 && [...left.keys(), ...right.keys()].every(power => power >= low)) {
    return '·x' + (low === -1 ? '' : '^' + -low);
  }
  if (high > 1 || low < 0) {
    if (left.size && right.size) return '−(' + termText(right) + ')';
    if (low !== 0) return ':(x' + (low === 1 ? '' : '^' + low) + ')';
  }
  if (left.has(1) && right.has(1)) return '−(' + termText(new Map([[1, right.get(1)]])) + ')';
  const x = left.has(1) ? left : right;
  if (x.has(0)) return '−(' + displayNumber(x.get(0)) + ')';
  return x.has(1) && !equalNumbers(x.get(1), one) ? ':(' + displayNumber(x.get(1)) + ')' : null;
}

function newTask(remaining, previousId) {
  if (!remaining.length) {
    remaining.push(...ratioContextIds);
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = ratioTaskRandomInteger(0, i);
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }
    if (remaining[0] === previousId) {
      const other = ratioTaskRandomInteger(1, remaining.length - 1);
      [remaining[0], remaining[other]] = [remaining[other], remaining[0]];
    }
  }
  return generateRatioTask(remaining.shift());
}

function startTask(state) {
  Object.assign(state, {
    task: newTask(state.remaining, state.task?.id),
    ratio: ['', '', '', ''], confirmed: false, steps: [], pending: null,
    draft: '', answer: null, tainted: false, level: 0, carriedDraft: []
  });
}

function fresh() {
  const state = { remaining: [], completed: 0 };
  startTask(state);
  return state;
}

function shortText(value, maxLength) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function validRatioTask(task) {
  if (!ratioContextIds.includes(task?.id) || ![2, 3].includes(task.unknown) ||
      ![task.title, task.lead, task.question].every(value => shortText(value, 500)) ||
      (task.target !== undefined && !shortText(task.target, 220))) return false;
  if (![task.units, task.labels].every(pair => Array.isArray(pair) && pair.length === 2 &&
      pair.every(value => shortText(value, 80)))) return false;
  if (!Array.isArray(task.values) || task.values.length !== 4 || new Set(task.values).size !== 4 ||
      !task.values.every(value => shortText(value, 24) && /^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value))) return false;
  const [a, b, c, d] = task.values.map(readNumber);
  return [a, b, c, d].every(value => value.n > 0n) && equalNumbers(multiply(a, d), multiply(b, c));
}

function validRemaining(remaining, taskId) {
  return Array.isArray(remaining) && new Set(remaining).size === remaining.length &&
    remaining.every(id => ratioContextIds.includes(id) && id !== taskId);
}

function validate(state) {
  const task = state?.task;
  if (!validRatioTask(task) || !validRemaining(state.remaining, task.id)) return false;
  if (!Number.isSafeInteger(state.completed) || state.completed < 0 ||
      ![0, 1, 2].includes(state.level) || typeof state.tainted !== 'boolean' || typeof state.confirmed !== 'boolean' ||
      !Array.isArray(state.ratio) || state.ratio.length !== 4 ||
      state.ratio.some(value => typeof value !== 'string' || value.length > 48) ||
      typeof state.draft !== 'string' || state.draft.length > termLimit ||
      !Array.isArray(state.steps) || !Array.isArray(state.carriedDraft) ||
      state.carriedDraft.some(value => !shortText(value, 260))) return false;
  if (!state.confirmed) return !state.steps.length && state.pending === null && state.answer === null;
  if (checkRatio(task, state.ratio)) return false;

  try {
    let sides = initialSides(state.ratio);
    for (const step of state.steps) {
      if (![step.left, step.right].every(value => shortText(value, termLimit)) ||
          (step.operation !== null && !shortText(step.operation, termLimit))) return false;
      const expected = applyOperation(sides, step.operation);
      sides = [step.left, step.right];
      if (!sides.every((value, i) => sameTerms(readTerm(value), expected[i]))) return false;
    }
    if (state.answer !== null) {
      const expression = isolatedExpression(sides);
      return state.pending === null && state.completed > 0 && (readNumber(expression) || calculationValue(expression)) &&
        shortText(state.answer, termLimit) && equalNumbers(readNumber(state.answer), resultNumber(task));
    }
    if (state.pending === null) return true;
    const { operation, left } = state.pending;
    if (operation !== null && !shortText(operation, termLimit)) return false;
    const expected = applyOperation(sides, operation);
    return left === null || (shortText(left, termLimit) && sameTerms(readTerm(left), expected[0]));
  } catch {
    return false;
  }
}

// Migration der geführten Fassung. Der Aufruf erfolgt beim Laden ohne Schreibzugriff.
function guidedProduct(raw) {
  const value = withoutOuterParentheses(raw);
  const factors = value.split(/[·⋅×*]/u);
  if (factors.length === 2) {
    const parsed = factors.map(readFactor);
    return parsed.every(Boolean) ? parsed : null;
  }
  const implicit = /^(.+?)\s*x$/i.exec(value);
  const coefficient = implicit && readNumber(implicit[1]);
  return coefficient ? [coefficient, variable] : null;
}

function guideMatches(product, first, second) {
  const same = (a, b) => a === variable || b === variable ? a === b : equalNumbers(a, b);
  return (same(product[0], first) && same(product[1], second)) ||
    (same(product[1], first) && same(product[0], second));
}

function validateGuided(state) {
  const { task, remaining, completed, phase, work, errors, hints } = state;
  if (!validRatioTask(task) || !validRemaining(remaining, task.id) ||
      !Number.isSafeInteger(completed) || completed < 0 ||
      !Number.isInteger(phase) || phase < 0 || phase > 5 || (phase === 5 && completed === 0)) return false;
  const limits = [[48, 48, 48, 48], [140, 140], [160], [160], [160]];
  if (!Array.isArray(work) || work.length !== limits.length ||
      !work.every((row, i) => Array.isArray(row) && row.length === limits[i].length &&
        row.every((text, j) => typeof text === 'string' && text.length <= limits[i][j]))) return false;
  if (![errors, hints].every(list => Array.isArray(list) && list.length === limits.length &&
      list.every(count => Number.isSafeInteger(count) && count >= 0)) || hints.some(count => count > 2)) return false;
  if (phase === 0) return true;
  if (checkRatio(task, work[0])) return false;
  if (phase === 1) return true;

  const [a, b, c, d] = work[0].map(readFactor);
  const [left, right] = work[1].map(guidedProduct);
  if (!left || !right) return false;
  const sameOrder = guideMatches(left, a, d) && guideMatches(right, c, b);
  const swapped = guideMatches(right, a, d) && guideMatches(left, c, b);
  if (!sameOrder && !swapped) return false;
  const xLeft = left.includes(variable);
  const coefficient = (xLeft ? left : right).find(factor => factor !== variable);
  const product = multiply(...(xLeft ? right : left));
  return (phase < 3 || equalNumbers(readNumber(work[2][0]), product)) &&
    (phase < 4 || equalNumbers(readNumber(work[3][0]), coefficient)) &&
    (phase < 5 || equalNumbers(readNumber(work[4][0]), resultNumber(task)));
}

function migrateRatioSnapshot(snapshot) {
  const fail = () => { throw Error('Ungültiger älterer Verhältnis-Lernstand. Originalstand bleibt erhalten.'); };
  if (!snapshot || snapshot.widget !== widgetId || snapshot.version !== 1 ||
      !Array.isArray(snapshot.scores) || snapshot.scores.length !== 20 ||
      snapshot.scores.some(color => !['gray', 'green', 'yellow', 'red'].includes(color))) fail();
  try {
    if (!validateGuided(snapshot.data)) fail();
  } catch {
    fail();
  }
  const old = snapshot.data;
  const { phase, work } = old;
  const data = {
    task: old.task, remaining: [...old.remaining], completed: old.completed,
    ratio: [...work[0]], confirmed: phase > 0,
    steps: [], pending: null, draft: '', answer: null,
    tainted: old.errors.some(Boolean) || old.hints.some(Boolean),
    level: old.hints[Math.min(phase, 4)], carriedDraft: []
  };
  const labels = [['Kreuzprodukt links', 'Kreuzprodukt rechts'], ['Zahlenprodukt'], ['Divisor'], ['Lösung für x']];
  const consumed = work.map(row => row.map(() => false));

  if (phase >= 2) {
    const [, first, , second] = data.ratio.map(ratioFactorText);
    const operation = '·((' + first + ')·(' + second + '))';
    const [left, right] = work[1];
    const expected = applyOperation(initialSides(data.ratio), operation);
    if (sameTerms(readTerm(left), expected[0])) {
      data.steps.push({ operation, left, right });
    } else {
      data.steps.push({ operation, left: right, right: left }, { operation: 'Seiten tauschen', left, right });
    }
    consumed[1].fill(true);
    const xLeft = guidedProduct(left).includes(variable);
    const product = work[2][0];
    if (phase === 2) {
      data.pending = { operation: null, left: xLeft ? left : null };
      data.draft = product;
    } else {
      data.steps.push({ operation: null, left: xLeft ? left : product, right: xLeft ? product : right });
    }
    consumed[2][0] = true;

    const divisor = work[3][0];
    if (phase === 3 && divisor.trim() && divisor.length + 3 <= termLimit) {
      data.draft = ':(' + divisor + ')';
      consumed[3][0] = true;
    }
    if (phase >= 4) {
      const division = ':(' + ratioFactorText(divisor) + ')';
      const result = work[4][0];
      if (phase === 4) {
        data.pending = { operation: division, left: xLeft ? 'x' : null };
        data.draft = result;
      } else {
        data.steps.push({ operation: division, left: xLeft ? 'x' : result, right: xLeft ? result : 'x' });
        data.answer = result;
      }
      consumed[3][0] = true;
      consumed[4][0] = true;
    }
  }

  work.slice(1).forEach((row, i) => row.forEach((value, j) => {
    if (!consumed[i + 1][j] && value.trim()) data.carriedDraft.push(labels[i][j] + ': ' + value);
  }));
  if (!validate(data)) fail();
  return { widget: snapshot.widget, version: 2, data, scores: [...snapshot.scores] };
}

function mountRatioKeyboard(container, getTarget, onEdit) {
  const doc = container.ownerDocument;
  const keys = [
    ['7', '7'], ['8', '8'], ['9', '9'], ['+', '+'], ['−', '−'], ['x', 'x'], ['⌫', 'backspace'], ['Entf', 'delete'],
    ['4', '4'], ['5', '5'], ['6', '6'], ['·', '·'], [':', ':'], ['^', '^'], ['←', 'left'], ['→', 'right'],
    ['1', '1'], ['2', '2'], ['3', '3'], ['(', '('], [')', ')'], ['', ''], ['↤', 'home'], ['↦', 'end'],
    ['0', '0'], [',', ','], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']
  ];
  const names = {
    backspace: 'Zeichen vor dem Cursor löschen', delete: 'Zeichen nach dem Cursor löschen',
    left: 'Cursor nach links', right: 'Cursor nach rechts', home: 'Cursor zum Anfang', end: 'Cursor zum Ende',
    ',': 'Dezimalkomma', 'x': 'Variable x', '^': 'Potenzzeichen', '+': 'Plus', '−': 'Minus',
    '·': 'Mal', ':': 'Geteilt durch', '(': 'Klammer auf', ')': 'Klammer zu'
  };
  function action(key) {
    const input = getTarget();
    if (!input || input.disabled || input.readOnly || input.matches(':disabled') || !input.isConnected || input.selectionStart === null) return;
    // Pointer presses never move focus to a key, so all four fraction fields
    // retain their own selection until getTarget selects a different field.
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.focus({preventScroll: true});
    if (['left', 'right', 'home', 'end'].includes(key)) {
      const pos = key === 'home' ? 0 : key === 'end' ? input.value.length : key === 'left' ?
        start !== end ? start : Math.max(0, start - 1) : start !== end ? end : Math.min(input.value.length, end + 1);
      input.setSelectionRange(pos, pos);
      return;
    }
    let from = start, to = end, text = key;
    if (key === 'backspace' || key === 'delete') {
      text = '';
      if (from === to) {
        if (key === 'backspace') from = Math.max(0, from - 1);
        else to = Math.min(input.value.length, to + 1);
      }
    }
    const limit = input.maxLength;
    if (text && limit >= 0 && input.value.length - (to - from) + text.length > limit) return;
    const before = input.value;
    input.setRangeText(text, from, to, 'end');
    if (input.value !== before) onEdit(input);
  }
  const grid = doc.createElement('div');
  grid.className = 'ratio-key-grid';
  for (const [label, key] of keys) {
    const el = doc.createElement(key ? 'button' : 'span');
    if (key) {
      el.type = 'button';
      el.textContent = label;
      el.dataset.key = key;
      el.className = key.length > 1 ? 'nav' : ['x', '^'].includes(key) ? 'symbol' : /^\d$/.test(key) || key === ',' ? 'number' : 'op';
      el.setAttribute('aria-label', names[key] || label);
      el.addEventListener('pointerdown', event => { if (event.isPrimary !== false) event.preventDefault(); });
      el.addEventListener('click', event => { event.preventDefault(); action(key); });
    } else {
      el.className = 'key-spacer';
      el.setAttribute('aria-hidden', 'true');
    }
    grid.append(el);
  }
  container.replaceChildren(grid);
}

// Oberfläche und Edulo-Speicherung.
const form = q('[data-form]');
const controls = q('[data-controls]');
const ratioInputs = [...form.querySelectorAll('[data-ratio-entry]')];
const answerInput = q('[data-answer]');
const retry = q('[data-retry]');
const pointSlots = 20;
const dots = Array.from({ length: pointSlots }, () => document.createElement('span'));
q('[data-dots]').append(...dots);
for (const input of ratioInputs) {
  input.inputMode = 'none';
  input.autocomplete = 'off';
  input.autocapitalize = 'none';
  input.spellcheck = false;
  input.setAttribute('aria-describedby', 'ratio-prompt');
}

let state, scores, lastRatioInput = ratioInputs[0];
const bridge = createEduloBridge({
  root, widgetId, stateVersion: 2, scoreCount: pointSlots, fresh, validate,
  migrateSnapshot: migrateRatioSnapshot,
  onStatus: ({ text, error }) => {
    q('[data-storage]').textContent = text;
    retry.hidden = !error;
    retry.textContent = bridge.getStatus().ready ? 'Erneut speichern' : 'Erneut verbinden';
  }
});

function persist() {
  try { bridge.save(state, scores); } catch {} // Die Bridge zeigt den Speicherfehler an.
}

function feedback(message = '', error = false) {
  const status = q('[data-feedback]');
  status.hidden = !message;
  status.toggleAttribute('data-error', error);
  status.textContent = message;
}

function el(tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function showProgress() {
  q('[data-count]').textContent = state.completed + (state.completed === 1 ? ' Aufgabe gelöst' : ' Aufgaben gelöst');
  const points = scores.filter(color => color === 'green' || color === 'yellow').length;
  q('[data-progress]').textContent = points + ' von ' + scores.length + ' Edulo-Punkten';
  dots.forEach((dot, i) => { dot.dataset.color = scores[i]; });
}

function showHint(phase) {
  const { level, task, pending } = state;
  const help = q('[data-help]');
  help.textContent = level ? 'Mehr Hilfe' : 'Hinweis';
  help.disabled = level === 2;
  help.hidden = phase === 'done';
  q('[data-hint]').hidden = !level || phase === 'done';
  const table = q('[data-hint-table]');
  table.hidden = phase !== 'ratio' || level < 2;
  if (!level || phase === 'done') return;
  let message;
  if (phase === 'ratio') {
    message = level === 1 ? 'Ordne die Angaben zu zwei Wertepaaren. Vergleiche die Paare oder die Änderungen innerhalb beider Größen.' :
      'Die Angaben in einer Zeile gehören zusammen. Jede Spalte verwendet dieselbe Einheit.';
    if (level === 2) {
      [...table.querySelectorAll('th')].forEach((cell, i) => {
        cell.textContent = task.labels[i] + ' (' + task.units[i] + ')';
      });
      [...table.querySelectorAll('td')].forEach((cell, i) => {
        cell.textContent = i === task.unknown ? 'x' : displayNumber(readNumber(task.values[i]));
      });
    }
  } else if (phase === 'operation') {
    message = state.steps.length ? 'Überlege, welche Operation x auf einer Seite freistellt. Möglicherweise hilft es, erst die Terme zu vereinfachen.' :
      'Du kannst beide Seiten mit einem gemeinsamen Nenner multiplizieren. Auch einzelne Faktoren lassen sich nacheinander anwenden.';
    if (level === 2) {
      const suggestion = suggestedOperation(state);
      if (suggestion) {
        try {
          applyOperation(currentSides(state), suggestion);
          message = 'Eine mögliche Umformung ist ' + suggestion + '.';
        } catch { /* Die allgemeine Hilfe bleibt verfügbar. */ }
      }
    }
  } else if (phase === 'answer') {
    message = level === 1 ? 'Lies den Wert auf der Zahlenseite der letzten Zeile ab.' :
      'Die gesuchte Zahl ist ' + displayNumber(resultNumber(task)) + '.';
  } else {
    const side = phase === 'left' ? 0 : 1;
    message = pending.operation === null ? 'Schreibe denselben Term in einfacherer Form.' :
      'Wende ' + pending.operation.trim() + ' auf die ' + (side ? 'rechte' : 'linke') + ' Seite an.';
    if (level === 2) {
      const expected = applyOperation(currentSides(state), pending.operation);
      message = 'Ein möglicher Term für diese Seite ist ' + termText(expected[side]) + '.';
    }
  }
  q('[data-hint-text]').textContent = message;
}

function displayFraction(numerator, denominator) {
  const fraction = el('span', '', 'fraction confirmed-fraction');
  fraction.append(el('span', numerator.trim()), el('span', denominator.trim(), 'denominator'));
  return fraction;
}

function calculationRow(left, right, operation, active, isRatio = false) {
  const row = el('div', '', 'calc-row');
  if (active) row.setAttribute('data-active-row', '');
  const columns = ['left', 'equals', 'right', 'pipe', 'operation'];
  const values = [left, '=', right, operation || active === 'operation' ? '|' : '', operation];
  columns.forEach((name, i) => {
    const cell = el('span', '', 'calc-' + name);
    cell.dataset.column = name;
    if (name === active) {
      cell.classList.add('active-cell');
      cell.append(answerInput);
    } else if (isRatio && (i === 0 || i === 2)) {
      cell.append(displayFraction(...state.ratio.slice(i, i + 2)));
    } else cell.textContent = values[i]?.trim() ?? '';
    row.append(cell);
  });
  return row;
}

function renderSheet(phase) {
  const sheet = q('[data-sheet]');
  sheet.hidden = phase === 'ratio';
  if (!state.confirmed) {
    sheet.replaceChildren();
    return;
  }
  const lines = [{ left: '', right: '' }, ...state.steps];
  const rows = lines.map((row, i) => {
    const last = i === lines.length - 1;
    const operation = last ? state.pending?.operation : lines[i + 1].operation;
    return calculationRow(row.left, row.right, operation, last && phase === 'operation' ? phase : null, i === 0);
  });
  if (state.pending) rows.push(calculationRow(state.pending.left, '', null, phase));
  sheet.replaceChildren(...rows);
}

const prompts = {
  ratio: 'Setze drei Zahlen und einmal x ein. Verwende für dieselbe Größe jeweils dieselbe Einheit.',
  operation: 'Welche Operation möchtest du auf beiden Seiten ausführen?',
  answer: 'Trage den Wert von x in der angegebenen Einheit ein.'
};
const labels = {
  operation: 'Operation auf beiden Seiten',
  left: 'Linke Seite',
  right: 'Rechte Seite',
  answer: 'Wert von x'
};

function render() {
  const { task } = state;
  const phase = ratioPhase(state);
  const done = phase === 'done';
  const dimension = task.unknown - 2;
  const unit = task.units[dimension];
  q('[data-title]').textContent = task.title;
  q('[data-lead]').textContent = task.lead.replace(/(\d) (?=€|CHF\b)/g, '$1\u00a0');
  q('[data-question]').textContent = task.question.replace(/(\d) (?=€|CHF\b)/g, '$1\u00a0');
  const measure = /^(?:Anzahl|Seitenzahl)/.test(task.labels[dimension]) ? '' : ' in ' + (unit === 'Tage' ? 'Tagen' : unit);
  q('[data-target]').textContent = ratioTaskTarget(task) + measure;
  q('[data-step-title]').textContent = phase === 'ratio' ? 'Verhältnisgleichung aufstellen' :
    phase === 'answer' || done ? 'Antwort zur Sachaufgabe' : 'Gleichung umformen';
  const prompt = q('[data-prompt]');
  prompt.hidden = done;
  prompt.textContent = prompts[phase] ||
    (state.pending?.operation === null ? 'Vereinfache die ' : 'Berechne die ') +
    (phase === 'left' ? 'linke Seite.' : 'rechte Seite.');
  q('[data-ratio]').hidden = phase !== 'ratio';
  ratioInputs.forEach((input, i) => {
    input.value = state.ratio[i];
    input.disabled = phase !== 'ratio';
    input.removeAttribute('aria-invalid');
  });

  q('[data-input-home]').append(answerInput);
  answerInput.value = state.draft;
  answerInput.removeAttribute('aria-invalid');
  answerInput.setAttribute('aria-label', labels[phase] || 'Dein Term');
  answerInput.placeholder = phase === 'operation' ? '+, −, ·, :' : '';
  renderSheet(phase);

  const answerCell = q('[data-answer-cell]');
  q('[data-answer-line]').hidden = phase !== 'answer' && !done;
  if (phase === 'answer') answerCell.replaceChildren(answerInput);
  else if (done) answerCell.textContent = state.answer ?? displayNumber(calculationValue(isolatedExpression(currentSides(state))));
  else answerCell.textContent = '';
  q('[data-answer-unit]').textContent = unit;
  q('[data-carried]').hidden = !state.carriedDraft.length || done;
  q('[data-carried-list]').replaceChildren(...state.carriedDraft.map(text => el('li', text)));
  q('[data-keyboard]').hidden = done;
  q('[data-check]').hidden = done;
  q('[data-check]').textContent = phase === 'ratio' ? 'Gleichung prüfen' : phase === 'answer' ? 'Antwort prüfen' : 'Schritt prüfen';
  q('[data-simplify]').hidden = phase !== 'operation';
  q('[data-change]').hidden = !state.pending;
  q('[data-next]').hidden = !done;
  showHint(phase);
  showProgress();
}

function activeInput() {
  if (!state || controls.disabled) return null;
  const phase = ratioPhase(state);
  if (phase === 'ratio') return lastRatioInput;
  return phase === 'done' ? null : answerInput;
}

function updateDraft(input) {
  if (controls.disabled || !state) return;
  const index = ratioInputs.indexOf(input);
  if (index >= 0) {
    state.ratio[index] = input.value;
    ratioInputs.forEach(field => field.removeAttribute('aria-invalid'));
  } else {
    state.draft = input.value;
    input.removeAttribute('aria-invalid');
  }
  feedback();
  bridge.queueSave(state, scores);
}

function showCurrentInput() {
  const target = activeInput() || q('[data-next]');
  target.focus({ preventScroll: true });
  const rect = target.getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > window.innerHeight) target.scrollIntoView({ block: 'nearest' });
}

for (const input of ratioInputs) {
  input.addEventListener('focus', () => { lastRatioInput = input; });
  input.addEventListener('input', () => updateDraft(input));
}
answerInput.addEventListener('input', () => updateDraft(answerInput));
mountRatioKeyboard(q('[data-keyboard]'), activeInput, updateDraft);

function completeTask(value) {
  state.answer = value.trim();
  if (state.completed < scores.length) scores[state.completed] = state.tainted ? 'yellow' : 'green';
  state.completed++;
}

function checkAnswer(phase, value) {
  if (phase === 'ratio') {
    const problem = checkRatio(state.task, state.ratio);
    if (problem) throw Error(problem);
    state.confirmed = true;
  } else if (phase === 'operation') {
    applyOperation(currentSides(state), value);
    state.pending = { operation: value, left: null };
  } else if (phase === 'answer') {
    if (!equalNumbers(readNumber(value), resultNumber(state.task))) throw Error('Prüfe den Wert von x in der letzten Gleichung.');
    completeTask(value);
  } else {
    const pending = state.pending;
    const expected = applyOperation(currentSides(state), pending.operation);
    if (!sameTerms(readTerm(value), expected[phase === 'left' ? 0 : 1])) {
      throw Error(pending.operation === null ? 'Der neue Term muss denselben Wert wie der bisherige Term haben.' :
        'Diese Seite hat nach der Umformung noch einen anderen Wert.');
    }
    if (phase === 'left') pending.left = value;
    else {
      state.steps.push({ operation: pending.operation, left: pending.left, right: value });
      state.pending = null;
      const result = calculationValue(isolatedExpression([pending.left, value]));
      if (result) completeTask(displayNumber(result));
    }
  }
  state.draft = '';
  state.level = 0;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!state || controls.disabled) return;
  const phase = ratioPhase(state);
  if (phase === 'done') return;
  if (phase === 'ratio') state.ratio = ratioInputs.map(input => input.value);
  const missing = phase === 'ratio' ? state.ratio.some(value => !value.trim()) : !answerInput.value.trim();
  if (missing) {
    feedback(phase === 'ratio' ? 'Fülle noch die leeren Felder aus.' : 'Fülle das aktive Feld aus.', true);
    return;
  }
  try {
    checkAnswer(phase, answerInput.value);
  } catch (error) {
    state.tainted = true;
    activeInput()?.setAttribute('aria-invalid', 'true');
    feedback(error.message, true);
    persist();
    return;
  }
  persist();
  render();
  feedback(state.answer !== null ? 'Aufgabe richtig gelöst.' : '');
  showCurrentInput();
});

q('[data-help]').addEventListener('click', () => {
  if (!state || controls.disabled || state.level >= 2 || ratioPhase(state) === 'done') return;
  state.tainted = true;
  state.level++;
  persist();
  showHint(ratioPhase(state));
});

q('[data-simplify]').addEventListener('click', () => {
  if (controls.disabled || ratioPhase(state) !== 'operation') return;
  state.pending = { operation: null, left: null };
  state.draft = '';
  state.level = 0;
  feedback();
  persist();
  render();
  showCurrentInput();
});

q('[data-change]').addEventListener('click', () => {
  if (controls.disabled || !state?.pending) return;
  state.draft = state.pending.operation ?? '';
  state.pending = null;
  state.level = 0;
  feedback();
  persist();
  render();
  showCurrentInput();
});

q('[data-next]').addEventListener('click', () => {
  if (!state || controls.disabled || ratioPhase(state) !== 'done') return;
  // Ein gespeicherter Rechenausdruck kann beim Öffnen angezeigt werden, ohne Punkte zu schreiben.
  if (state.answer === null) completeTask(displayNumber(calculationValue(isolatedExpression(currentSides(state)))));
  lastRatioInput = ratioInputs[0];
  startTask(state);
  feedback();
  persist();
  render();
  showCurrentInput();
});

async function start() {
  controls.disabled = true;
  try {
    const loaded = await bridge.load();
    state = loaded.data;
    scores = loaded.scores;
    render();
    controls.hidden = false;
    controls.disabled = bridge.getStatus().mode === 'editor';
  } catch {} // Ein beschädigter oder fremder Stand bleibt erhalten.
}

retry.addEventListener('click', () => {
  if (state && bridge.getStatus().ready) persist();
  else start();
});
start();
