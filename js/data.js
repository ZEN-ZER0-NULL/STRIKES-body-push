// Übungskatalog und Standardeinstellungen.
// Auswahlkriterien und Quellen: docs/evidenz.md
'use strict';

const EXERCISES = [
  {
    id: 'kniebeuge',
    name: 'Kniebeuge mit Halt',
    text: 'Hände locker am Ergometer oder an der Wand, Füße hüftbreit. Hüfte nach hinten schieben, Knie leicht beugen, Rücken bleibt gerade, dann wieder aufrichten.',
    mode: 'reps', reps: 10, sides: false, figure: 'squat', defaultOn: true,
    evidence: 'otago',
  },
  {
    id: 'wadenheben',
    name: 'Wadenheben mit Halt',
    text: 'Aufrecht stehen, Hände am Halt. Langsam auf die Zehenspitzen kommen und kontrolliert wieder absenken.',
    mode: 'reps', reps: 12, sides: false, figure: 'calf', defaultOn: true,
    evidence: 'otago',
  },
  {
    id: 'seitheben',
    name: 'Bein seitlich abspreizen',
    text: 'Aufrecht stehen, eine Hand am Halt. Das äußere Bein gestreckt seitlich anheben, Oberkörper bleibt aufrecht, dann langsam zurück.',
    mode: 'reps', reps: 10, sides: true, figure: 'abduct', defaultOn: true,
    switchText: 'Umdrehen und mit der anderen Hand festhalten. Jetzt das rechte Bein.',
    evidence: 'otago',
  },
  {
    id: 'beinbeuger',
    name: 'Ferse zum Gesäß',
    text: 'Aufrecht stehen, Hände am Halt. Ein Knie beugen und die Ferse nach hinten oben führen, Oberschenkel bleibt senkrecht, dann absenken.',
    mode: 'reps', reps: 10, sides: true, figure: 'curl', defaultOn: true,
    switchText: 'Jetzt das rechte Bein.',
    evidence: 'otago',
  },
  {
    id: 'zehenheben',
    name: 'Zehen anheben',
    text: 'Aufrecht stehen, Hände am Halt. Die Fußspitzen anheben, Fersen bleiben am Boden, dann absenken.',
    mode: 'reps', reps: 12, sides: false, figure: 'toe', defaultOn: false,
    evidence: 'otago',
  },
  {
    id: 'wandsitz',
    name: 'Wandsitz (kurz)',
    text: 'Rücken flach an die Wand, Füße einen Schritt vor der Wand. Leicht in die Knie rutschen, nur so tief, wie es angenehm bleibt, und die Position halten.',
    mode: 'time', seconds: 30, sides: false, figure: 'wallsit', defaultOn: true,
    evidence: 'isometric',
  },
  {
    id: 'wandliegestuetz',
    name: 'Liegestütz an der Wand',
    text: 'Hände schulterbreit auf Brusthöhe an die Wand, Körper bildet eine gerade Linie. Ellbogen beugen, Brust zur Wand, dann zurückdrücken.',
    mode: 'reps', reps: 10, sides: false, figure: 'wallpush', defaultOn: false,
    evidence: 'pushup',
  },
  // Optionaler Kugelhantel-Block (block: 'kb'). Nur aktiv, wenn kbMode eingeschaltet ist.
  {
    id: 'kb_kreuzheben',
    name: 'Kreuzheben mit Kugelhantel',
    text: 'Kugelhantel mit beiden Händen vor den Oberschenkeln halten, Knie leicht gebeugt. Mit geradem Rücken die Hüfte nach hinten schieben, bis die Hantel etwa auf Kniehöhe ist, dann durch Strecken der Hüfte aufrichten.',
    mode: 'reps', reps: 8, sides: false, figure: 'kbhinge', defaultOn: true, block: 'kb',
    evidence: 'kb',
  },
  {
    id: 'kb_rudern',
    name: 'Rudern einarmig mit Abstützung',
    text: 'Eine Hand an Ergometer oder Wand, Oberkörper mit geradem Rücken nach vorn neigen. Die Kugelhantel mit dem anderen Arm zur Hüfte ziehen, Schultern bleiben waagerecht, dann langsam absenken.',
    mode: 'reps', reps: 8, sides: true, figure: 'kbrow', defaultOn: true, block: 'kb',
    switchText: 'Hand am Halt wechseln. Jetzt der rechte Arm.',
    sideWord: 'Arm',
    evidence: 'kb',
  },
  {
    id: 'kb_goblet',
    name: 'Goblet Squat',
    text: 'Kugelhantel mit beiden Händen vor der Brust halten, Füße etwas breiter als hüftbreit. Mit aufrechtem Oberkörper in die Hocke gehen, nur so tief, wie der Rücken gerade bleibt, dann aufrichten.',
    mode: 'reps', reps: 8, sides: false, figure: 'kbgoblet', defaultOn: false, block: 'kb',
    evidence: 'kb',
  },
];

const DEFAULT_SETTINGS = {
  passesPerDay: 2,
  ergoMinutes: 7,
  secPerRep: 3,
  restSeconds: 15,
  switchSeconds: 5,
  breathSeconds: 60,
  breathIn: 4,
  breathOut: 6,
  kbMode: false,
  kbWeight: 12,
  sound: true,
  voice: true,
  exercises: Object.fromEntries(EXERCISES.map(e => [e.id, {
    on: e.defaultOn,
    reps: e.reps || 0,
    seconds: e.seconds || 0,
  }])),
  mini: {
    ergoMinutes: 3,
    exercises: ['kniebeuge', 'wadenheben'],
    breathSeconds: 60,
  },
};

const BADGES = [
  { id: 'first', icon: '🌱', name: 'Erster Schritt', desc: 'Ersten Durchgang abgeschlossen', test: s => s.totalPasses >= 1 },
  { id: 'day1', icon: '✅', name: 'Tag geschafft', desc: 'Ersten vollständigen Tag erreicht', test: s => s.completeDays >= 1 },
  { id: 'mini', icon: '🪫', name: 'Trotzdem gemacht', desc: 'Einen Mini-Tag absolviert', test: s => s.miniDays >= 1 },
  { id: 's3', icon: '🔥', name: '3 Tage am Stück', desc: 'Streak von 3 Tagen', test: s => s.best >= 3 },
  { id: 's7', icon: '📅', name: 'Eine Woche', desc: 'Streak von 7 Tagen', test: s => s.best >= 7 },
  { id: 's14', icon: '💪', name: 'Zwei Wochen', desc: 'Streak von 14 Tagen', test: s => s.best >= 14 },
  { id: 's30', icon: '🏅', name: 'Ein Monat', desc: 'Streak von 30 Tagen', test: s => s.best >= 30 },
  { id: 's100', icon: '🏆', name: 'Hundert', desc: 'Streak von 100 Tagen', test: s => s.best >= 100 },
  { id: 'p25', icon: '⚡', name: '25 Durchgänge', desc: '25 Durchgänge insgesamt', test: s => s.totalPasses >= 25 },
  { id: 'p100', icon: '🌟', name: '100 Durchgänge', desc: '100 Durchgänge insgesamt', test: s => s.totalPasses >= 100 },
  { id: 'comeback', icon: '🔁', name: 'Comeback', desc: 'Nach einer Pause wieder angefangen', test: s => s.comeback },
];

const XP = { pass: 50, mini: 30, dayBonus: 20 };
const LEVEL_NAMES = ['Starter', 'Dranbleiber', 'Routinier', 'Gewohnheitstier', 'Ausdauernd', 'Unerschütterlich', 'Legende'];
