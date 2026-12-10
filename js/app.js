'use strict';

/* ---------- Speicher ---------- */
const STORE_KEY = 'strikes.v1';
const clone = o => JSON.parse(JSON.stringify(o));

function mergeSettings(saved) {
  const s = Object.assign(clone(DEFAULT_SETTINGS), saved || {});
  s.exercises = Object.assign(clone(DEFAULT_SETTINGS.exercises), (saved && saved.exercises) || {});
  s.mini = Object.assign(clone(DEFAULT_SETTINGS.mini), (saved && saved.mini) || {});
  return s;
}

function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { raw = null; }
  return {
    settings: mergeSettings(raw && raw.settings),
    days: (raw && raw.days) || {},
    xp: (raw && raw.xp) || 0,
    badges: (raw && raw.badges) || {},
  };
}
let state = load();
const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(state));

/* ---------- Datum ---------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => keyOf(new Date());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/* ---------- Streak-Logik ---------- */
function dayStatus(key) {
  const d = state.days[key];
  if (!d) return 'none';
  if ((d.passes || 0) >= state.settings.passesPerDay) return 'full';
  if (d.mini) return 'mini';
  if ((d.passes || 0) > 0) return 'part';
  return 'none';
}
const counts = key => ['full', 'mini'].includes(dayStatus(key));

function currentStreak() {
  let d = new Date();
  if (!counts(keyOf(d))) d = addDays(d, -1);
  let n = 0;
  while (counts(keyOf(d))) { n++; d = addDays(d, -1); }
  return n;
}

function stats() {
  const keys = Object.keys(state.days).sort();
  let best = 0, run = 0, prev = null, completeDays = 0, miniDays = 0, totalPasses = 0, comeback = false, hadStreak = false;
  for (const k of keys) {
    const d = state.days[k];
    totalPasses += (d.passes || 0) + (d.mini ? 1 : 0);
    const st = dayStatus(k);
    if (st === 'full') completeDays++;
    if (st === 'mini') miniDays++;
    if (st === 'full' || st === 'mini') {
      const gap = prev ? Math.round((new Date(k) - new Date(prev)) / 864e5) : 1;
      if (gap === 1) run++; else { if (hadStreak && gap >= 3) comeback = true; run = 1; }
      hadStreak = true;
      prev = k;
      best = Math.max(best, run);
    }
  }
  return { best, current: currentStreak(), completeDays, miniDays, totalPasses, comeback };
}

function levelInfo(xp) {
  // Jedes Level braucht etwas mehr XP: 200, 300, 400 ...
  let lvl = 1, need = 200, floor = 0;
  while (xp >= floor + need) { floor += need; lvl++; need += 100; }
  return { lvl, name: LEVEL_NAMES[Math.min(lvl - 1, LEVEL_NAMES.length - 1)], into: xp - floor, need };
}

/* ---------- Ablauf zusammenstellen ---------- */
function buildSteps(mini) {
  const s = state.settings;
  const steps = [];
  const ergo = mini ? s.mini.ergoMinutes : s.ergoMinutes;
  if (ergo > 0) steps.push({ type: 'ergo', title: 'Ergometer', text: 'Locker treten, ruhiges Tempo. Du solltest dich dabei noch gut unterhalten können.', dur: Math.round(ergo * 60), figure: 'ergo', kicker: 'Aufwärmen' });
  const allowed = e => e && (e.block !== 'kb' || s.kbMode);
  const ids = mini ? s.mini.exercises.filter(id => allowed(EXERCISES.find(e => e.id === id))) : EXERCISES.filter(e => allowed(e) && s.exercises[e.id] && s.exercises[e.id].on).map(e => e.id);
  ids.forEach(id => {
    const ex = EXERCISES.find(e => e.id === id);
    const cfg = s.exercises[id] || {};
    const dur = ex.mode === 'reps' ? (cfg.reps || ex.reps) * s.secPerRep : (cfg.seconds || ex.seconds);
    const kg = ex.block === 'kb' ? ` · ${s.kbWeight} kg` : '';
    const amount = (ex.mode === 'reps' ? `${cfg.reps || ex.reps} Wiederholungen${ex.sides ? ' pro Seite' : ''}` : `${cfg.seconds || ex.seconds} Sekunden halten`) + kg;
    if (s.restSeconds > 0) steps.push({ type: 'rest', title: 'Kurze Pause', next: ex, dur: s.restSeconds, kicker: 'Gleich' });
    const base = { type: 'ex', ex, title: ex.name, text: ex.text, dur, figure: ex.figure, amount, reps: ex.mode === 'reps' ? (cfg.reps || ex.reps) : 0, kicker: ex.block === 'kb' ? 'Kugelhantel' : 'Kraftblock' };
    if (ex.sides) {
      steps.push(Object.assign({}, base, { side: 'L' }));
      steps.push({ type: 'switch', title: 'Seitenwechsel', ex, dur: s.switchSeconds, kicker: ex.name });
      steps.push(Object.assign({}, base, { side: 'R' }));
    } else steps.push(base);
  });
  const breath = mini ? s.mini.breathSeconds : s.breathSeconds;
  if (breath > 0) steps.push({ type: 'breath', title: 'Runterfahren', text: `Bequem hinstellen oder hinsetzen. Langsam einatmen (${s.breathIn} s) und länger ausatmen (${s.breathOut} s). Dem Kreis folgen.`, dur: breath, kicker: 'Abschluss' });
  return steps;
}

/* ---------- Ansichten ---------- */
const $ = id => document.getElementById(id);
let currentView = 'home';
function show(view) {
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  document.body.classList.toggle('in-session', view === 'session');
  currentView = view;
  if (view === 'home') renderHome();
  if (view === 'calendar') renderCalendar();
  if (view === 'badges') renderBadges();
  if (view === 'settings') renderSettings();
  window.scrollTo(0, 0);
}
document.querySelectorAll('.tabbar button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

function renderLevelChip() {
  const li = levelInfo(state.xp);
  $('levelChip').innerHTML = `<span>Lv ${li.lvl}</span><small>${state.xp} XP</small>`;
}

function renderHome() {
  const st = stats();
  const tk = todayKey();
  const d = state.days[tk] || {};
  const status = dayStatus(tk);
  const P = state.settings.passesPerDay;
  const flame = st.current > 0 ? '🔥' : '🌙';
  let msg;
  if (status === 'full' || status === 'mini') msg = 'Heute erledigt. Streak gesichert.';
  else if (st.current > 0) msg = 'Heute noch offen. Ein Mini-Durchgang reicht, um die Streak zu halten.';
  else msg = 'Heute ist ein guter Tag für Tag 1.';
  $('streakBanner').innerHTML = `
    <div class="streak-num"><span class="flame" aria-hidden="true">${flame}</span><b>${st.current}</b><span>${st.current === 1 ? 'Tag' : 'Tage'} Streak</span></div>
    <p>${msg}</p>
    <p class="muted small">Bester Lauf: ${st.best} ${st.best === 1 ? 'Tag' : 'Tage'}</p>`;
  $('streakBanner').classList.toggle('done', status === 'full' || status === 'mini');

  const dots = Array.from({ length: P }, (_, i) => `<span class="pass ${i < (d.passes || 0) ? 'on' : ''}">${i + 1}</span>`).join('');
  $('todayProgress').innerHTML = `<div class="passes">${dots}</div><p>${Math.min(d.passes || 0, P)} von ${P} Durchgängen${d.mini ? ' · Mini erledigt' : ''}</p>`;
  $('btnStart').textContent = (d.passes || 0) >= P ? 'Zusätzlicher Durchgang' : `Durchgang ${Math.min((d.passes || 0) + 1, P)} starten`;
  const mini = buildSteps(true), full = buildSteps(false);
  const mins = arr => Math.round(arr.reduce((a, s) => a + s.dur, 0) / 60);
  $('miniHint').textContent = `Mini-Modus: ca. ${mins(mini)} Min. statt ${mins(full)} Min. Zählt für die Streak, wird im Kalender gelb markiert.`;

  $('routineList').innerHTML = full.filter(s => s.type !== 'rest' && s.type !== 'switch' && !(s.side === 'R'))
    .map(s => `<li><div class="mini-fig">${s.figure ? Figures.still(s.figure, s.type === 'ex' ? 0.5 : 0.1) : '<div class="breath-mini"></div>'}</div><div><b>${s.title}</b><br><span class="muted">${s.type === 'ex' ? s.amount : fmt(s.dur)}</span></div></li>`).join('');

  const li = levelInfo(state.xp);
  $('xpBox').innerHTML = `<div class="lvl-row"><b>Level ${li.lvl}: ${li.name}</b><span class="muted">${li.into} / ${li.need} XP</span></div>
    <div class="progress"><div id="xpBar"></div></div>
    <p class="muted small">Pro Durchgang ${XP.pass} XP, Mini ${XP.mini} XP, vollständiger Tag +${XP.dayBonus} XP. Kein Punktabzug bei Pausen.</p>`;
  $('xpBar').style.width = `${Math.round(li.into / li.need * 100)}%`;
  renderLevelChip();
}

const fmt = sec => { sec = Math.max(0, Math.ceil(sec)); return `${Math.floor(sec / 60)}:${pad(sec % 60)}`; };

/* ---------- Session-Player ---------- */
let ses = null;
let wakeLock = null;

async function requestWake() { try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* optional */ } }
function releaseWake() { try { wakeLock && wakeLock.release(); } catch (e) { /* optional */ } wakeLock = null; }

function startSession(mini) {
  Sound.unlock();
  const steps = buildSteps(mini);
  if (!steps.length) { alertMsg('Keine Übungen aktiv. Bitte in den Optionen etwas aktivieren.'); return; }
  ses = { mini, steps, i: -1, remaining: 0, paused: false, last: 0, anim: null, tick: 0 };
  show('session');
  requestWake();
  nextStep();
  ses.last = performance.now();
  ses.tick = setInterval(tick, 200);
}

function announce(text) {
  if (state.settings.voice) Sound.say(text);
}

function nextStep() {
  if (!ses) return;
  ses.i++;
  if (ses.i >= ses.steps.length) return finishSession();
  const st = ses.steps[ses.i];
  ses.remaining = st.dur;
  ses.paused = false;
  $('btnPause').textContent = 'Pause';
  renderStep(st);
  if (state.settings.sound) Sound.beep(st.type === 'switch' ? 660 : 880, 0.15, st.type === 'switch' ? 2 : 1);
  if (st.type === 'ex') announce(st.side ? `${st.title}, ${st.side === 'L' ? 'links' : 'rechts'}` : st.title);
  else if (st.type === 'switch') announce('Seitenwechsel');
  else if (st.type === 'rest') announce(`Pause. Gleich: ${st.next.name}`);
  else if (st.type === 'breath') announce('Abschluss. Langsam atmen.');
  else if (st.type === 'ergo') announce('Ergometer, locker treten');
}

function renderStep(st) {
  const total = ses.steps.length;
  $('sesStepNo').textContent = `Schritt ${ses.i + 1} von ${total}${ses.mini ? ' · Mini' : ''}`;
  $('sesProgress').style.width = `${Math.round(ses.i / total * 100)}%`;
  $('sesKicker').textContent = st.kicker || '';
  $('sesTitle').textContent = st.type === 'ex' && st.side ? `${st.title} – ${st.side === 'L' ? 'links' : 'rechts'}` : st.title;
  if (ses.anim) { ses.anim.stop(); ses.anim = null; }
  const fig = $('sesFigure');
  fig.className = 'fig-wrap';
  if (st.type === 'breath') {
    fig.innerHTML = `<div class="breath"><div class="breath-circle" id="breathCircle"></div><span id="breathLabel">Einatmen</span></div>`;
    void $('breathCircle').offsetWidth; // Startzustand rendern, damit das erste Einatmen animiert
    $('sesText').textContent = st.text;
    $('sesSub').textContent = '';
  } else if (st.type === 'rest') {
    ses.anim = Figures.mount(fig, st.next.figure, { period: state.settings.secPerRep, side: st.next.sides ? 'L' : null, label: st.next.name });
    fig.classList.add('preview');
    $('sesText').innerHTML = `<b>Nächste Übung: ${st.next.name}</b><br>${st.next.text}`;
    $('sesSub').textContent = 'Kurz lockern, gleich geht es weiter.';
  } else if (st.type === 'switch') {
    ses.anim = Figures.mount(fig, st.ex.figure, { period: state.settings.secPerRep, side: 'R', static: true, label: st.ex.name });
    fig.classList.add('preview');
    $('sesText').innerHTML = `<b>Seitenwechsel:</b> ${st.ex.switchText || 'Jetzt die rechte Seite.'}`;
    $('sesSub').textContent = '';
  } else {
    ses.anim = Figures.mount(fig, st.figure, { period: st.type === 'ergo' ? 1.2 : state.settings.secPerRep, side: st.side || null, label: st.title });
    $('sesText').textContent = st.text;
    $('sesSub').textContent = st.type === 'ex' ? `${st.amount}${st.reps ? ' · aufhören, wenn noch 2–3 Wiederholungen gingen' : ''}` : '';
  }
  $('btnNext').textContent = ses.i === ses.steps.length - 1 ? 'Fertig' : 'Weiter';
  updateTimer(st);
}

function updateTimer(st) {
  const ring = $('ringFg');
  if (ring) ring.style.strokeDashoffset = String(100 * Math.max(0, ses.remaining) / st.dur);
  document.body.dataset.step = st.type;
  if (st.type === 'ex' && st.reps) {
    const done = Math.min(st.reps, Math.floor((st.dur - ses.remaining) / state.settings.secPerRep));
    $('sesTimer').innerHTML = `${fmt(ses.remaining)}<small>Wdh. ${Math.min(done + 1, st.reps)} / ${st.reps}</small>`;
  } else $('sesTimer').textContent = fmt(ses.remaining);
  if (st.type === 'breath') {
    const cyc = state.settings.breathIn + state.settings.breathOut;
    const t = (st.dur - ses.remaining) % cyc;
    const lab = $('breathLabel'), c = $('breathCircle');
    if (lab && c) {
      const inhale = t < state.settings.breathIn;
      lab.textContent = inhale ? 'Einatmen' : 'Ausatmen';
      c.classList.toggle('grow', inhale);
      c.style.transitionDuration = (inhale ? state.settings.breathIn : state.settings.breathOut) + 's';
    }
  }
}

function tick() {
  if (!ses) return;
  const now = performance.now();
  const dt = (now - ses.last) / 1000;
  ses.last = now;
  if (ses.paused) return;
  const st = ses.steps[ses.i];
  const before = ses.remaining;
  ses.remaining -= dt;
  if (state.settings.sound && st.type !== 'breath' && Math.ceil(before) !== Math.ceil(ses.remaining) && Math.ceil(ses.remaining) <= 3 && Math.ceil(ses.remaining) > 0 && st.dur > 8) Sound.beep(520, 0.07);
  if (ses.remaining <= 0) { nextStep(); return; }
  updateTimer(st);
}

function togglePause() {
  if (!ses) return;
  ses.paused = !ses.paused;
  $('btnPause').textContent = ses.paused ? 'Fortsetzen' : 'Pause';
  document.body.classList.toggle('paused', ses.paused);
}

function endSession() {
  if (!ses) return;
  clearInterval(ses.tick);
  if (ses.anim) ses.anim.stop();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  releaseWake();
  document.body.classList.remove('paused');
}

let abortArmed = 0;
function abortSession() {
  if (Date.now() - abortArmed > 3000) {
    abortArmed = Date.now();
    $('btnAbort').textContent = 'Wirklich abbrechen?';
    setTimeout(() => { $('btnAbort').textContent = 'Abbrechen'; }, 3000);
    return;
  }
  abortArmed = 0;
  $('btnAbort').textContent = 'Abbrechen';
  endSession();
  ses = null;
  show('home');
}

function finishSession() {
  const mini = ses.mini;
  endSession();
  ses = null;
  const tk = todayKey();
  const before = dayStatus(tk);
  const d = state.days[tk] || { passes: 0, mini: false };
  if (mini) d.mini = true; else d.passes = (d.passes || 0) + 1;
  state.days[tk] = d;
  let gained = mini ? XP.mini : XP.pass;
  const after = dayStatus(tk);
  const dayNowComplete = (after === 'full' || after === 'mini') && !(before === 'full' || before === 'mini');
  if (after === 'full' && before !== 'full') gained += XP.dayBonus;
  const lvlBefore = levelInfo(state.xp).lvl;
  state.xp += gained;
  const lvlAfter = levelInfo(state.xp).lvl;
  const st = stats();
  const newBadges = BADGES.filter(b => !state.badges[b.id] && b.test(st));
  newBadges.forEach(b => { state.badges[b.id] = tk; });
  save();
  if (state.settings.sound) Sound.beep(988, 0.12, 3);

  $('doneTitle').textContent = mini ? 'Mini-Durchgang geschafft' : 'Durchgang geschafft';
  const P = state.settings.passesPerDay;
  let text;
  if (dayNowComplete) text = `Tag zählt für die Streak. Aktuelle Streak: ${st.current} ${st.current === 1 ? 'Tag' : 'Tage'}.`;
  else if (after === 'full' || after === 'mini') text = 'Zusätzlicher Durchgang gespeichert.';
  else text = `${d.passes} von ${P} Durchgängen heute. Noch ${P - d.passes} bis der Tag zählt.`;
  $('doneText').textContent = text;
  $('doneXp').innerHTML = `+${gained} XP${lvlAfter > lvlBefore ? `<br><b>Level ${lvlAfter} erreicht: ${levelInfo(state.xp).name}</b>` : ''}`;
  $('doneBadges').innerHTML = newBadges.map(b => `<div class="badge new"><span>${b.icon}</span><div><b>${b.name}</b><small>${b.desc}</small></div></div>`).join('');
  show('done');
  announce(dayNowComplete ? 'Geschafft. Der Tag zählt.' : 'Geschafft.');
}

$('btnStart').addEventListener('click', () => startSession(false));
$('btnMini').addEventListener('click', () => startSession(true));
$('btnNext').addEventListener('click', () => nextStep());
$('btnPause').addEventListener('click', togglePause);
$('btnAbort').addEventListener('click', abortSession);
$('btnDoneHome').addEventListener('click', () => show('home'));

/* ---------- Kalender ---------- */
let calMonth = new Date(); calMonth.setDate(1);
function renderCalendar() {
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  $('h-cal').textContent = `${MONTHS[m]} ${y}`;
  const first = new Date(y, m, 1);
  const offset = (first.getDay() + 6) % 7; // Montag zuerst
  const daysIn = new Date(y, m + 1, 0).getDate();
  const tk = todayKey();
  let html = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => `<div class="cal-wd">${d}</div>`).join('');
  for (let i = 0; i < offset; i++) html += '<div></div>';
  const labels = { full: 'vollständig', mini: 'Mini-Tag', part: 'teilweise', none: 'nichts erfasst' };
  for (let dnum = 1; dnum <= daysIn; dnum++) {
    const k = `${y}-${pad(m + 1)}-${pad(dnum)}`;
    const s = dayStatus(k);
    html += `<div class="cal-day ${s}${k === tk ? ' today' : ''}" aria-label="${dnum}. ${MONTHS[m]}: ${labels[s]}"><span>${dnum}</span></div>`;
  }
  $('calGrid').innerHTML = html;
  const st = stats();
  $('statsBox').innerHTML = `<h2>Statistik</h2><div class="stat-grid">
    <div><b>${st.current}</b><span>aktuelle Streak</span></div>
    <div><b>${st.best}</b><span>bester Lauf</span></div>
    <div><b>${st.completeDays}</b><span>volle Tage</span></div>
    <div><b>${st.miniDays}</b><span>Mini-Tage</span></div>
    <div><b>${st.totalPasses}</b><span>Durchgänge</span></div>
    <div><b>${state.xp}</b><span>XP gesamt</span></div></div>`;
}
$('calPrev').addEventListener('click', () => { calMonth.setMonth(calMonth.getMonth() - 1); renderCalendar(); });
$('calNext').addEventListener('click', () => { calMonth.setMonth(calMonth.getMonth() + 1); renderCalendar(); });

/* ---------- Erfolge ---------- */
function renderBadges() {
  const li = levelInfo(state.xp);
  $('badgeGrid').innerHTML = `<div class="badge level"><span>⭐</span><div><b>Level ${li.lvl}: ${li.name}</b><small>${li.into} / ${li.need} XP bis zum nächsten Level</small></div></div>` +
    BADGES.map(b => {
      const got = state.badges[b.id];
      return `<div class="badge ${got ? 'got' : 'locked'}"><span>${got ? b.icon : '🔒'}</span><div><b>${b.name}</b><small>${b.desc}${got ? ' · ' + got.split('-').reverse().join('.') : ''}</small></div></div>`;
    }).join('');
}

/* ---------- Einstellungen ---------- */
function numField(label, path, min, max, step = 1, unit = '') {
  const val = path.split('.').reduce((o, k) => o[k], state.settings);
  return `<label class="field"><span>${label}</span><span class="num"><button type="button" class="step" data-path="${path}" data-d="-${step}" data-min="${min}" data-max="${max}" aria-label="${label} verringern">−</button><input type="number" inputmode="numeric" data-path="${path}" min="${min}" max="${max}" step="${step}" value="${val}"><button type="button" class="step" data-path="${path}" data-d="${step}" data-min="${min}" data-max="${max}" aria-label="${label} erhöhen">+</button>${unit ? `<em>${unit}</em>` : ''}</span></label>`;
}
function toggleField(label, path) {
  const val = path.split('.').reduce((o, k) => o[k], state.settings);
  return `<label class="field toggle"><span>${label}</span><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}><i></i></label>`;
}

function renderSettings() {
  const s = state.settings;
  let h = '<h3>Tag</h3>';
  h += numField('Durchgänge pro Tag', 'passesPerDay', 1, 5);
  h += '<h3>Ergometer</h3>';
  h += numField('Dauer', 'ergoMinutes', 0, 30, 1, 'Min');
  h += '<h3>Kraftblock</h3>';
  h += numField('Tempo pro Wiederholung', 'secPerRep', 2, 6, 1, 's');
  h += numField('Pause zwischen Übungen', 'restSeconds', 0, 60, 5, 's');
  h += numField('Pause beim Seitenwechsel', 'switchSeconds', 3, 15, 1, 's');
  const exBlock = e => {
    h += `<div class="ex-set"><div class="ex-head"><div class="mini-fig">${Figures.still(e.figure, 0.5, e.sides ? 'L' : null)}</div>${toggleField(e.name, `exercises.${e.id}.on`)}</div>`;
    h += e.mode === 'reps' ? numField(`Wiederholungen${e.sides ? ' pro Seite' : ''}`, `exercises.${e.id}.reps`, 3, 30) : numField('Haltedauer', `exercises.${e.id}.seconds`, 10, 120, 5, 's');
    if (e.evidence === 'pushup') h += '<p class="hint">Optional: nur indirekte Evidenz (siehe docs/evidenz.md).</p>';
    h += '</div>';
  };
  EXERCISES.filter(e => e.block !== 'kb').forEach(exBlock);
  h += '<h3>Kugelhantel (optional)</h3>';
  h += toggleField('Kugelhantel-Block', 'kbMode');
  h += '<p class="hint">Mit Gewicht in den Händen gibt es weniger Halt. Nur einschalten, wenn freies Stehen sicher klappt. Die Belege sind schwächer als für den Grundblock (siehe docs/evidenz.md).</p>';
  h += numField('Gewicht', 'kbWeight', 2, 40, 2, 'kg');
  EXERCISES.filter(e => e.block === 'kb').forEach(exBlock);
  h += '<h3>Abschluss: Atmung</h3>';
  h += numField('Dauer', 'breathSeconds', 0, 300, 10, 's');
  h += numField('Einatmen', 'breathIn', 2, 8, 1, 's');
  h += numField('Ausatmen', 'breathOut', 2, 10, 1, 's');
  h += '<h3>Mini-Modus</h3>';
  h += numField('Ergometer', 'mini.ergoMinutes', 0, 15, 1, 'Min');
  h += numField('Atmung', 'mini.breathSeconds', 0, 180, 10, 's');
  h += '<div class="field col"><span>Übungen im Mini-Modus</span><div class="chips">' + EXERCISES.map(e => `<label class="chip"><input type="checkbox" data-mini="${e.id}" ${s.mini.exercises.includes(e.id) ? 'checked' : ''}><span>${e.name}</span></label>`).join('') + '</div></div>';
  h += '<h3>Signale</h3>';
  h += toggleField('Töne', 'sound');
  h += toggleField('Sprachansagen', 'voice');
  h += `<p class="hint">${Sound.hasVoice() ? 'Lokale deutsche Stimme gefunden.' : 'Es werden nur lokal installierte Stimmen genutzt. Ohne deutsche Gerätestimme gibt es nur Töne.'}</p>`;
  h += '<button type="button" class="btn ghost big" id="btnDefaults">Standardwerte wiederherstellen</button>';
  $('settingsForm').innerHTML = h;
  $('btnDefaults').addEventListener('click', () => { state.settings = clone(DEFAULT_SETTINGS); save(); renderSettings(); renderLevelChip(); });
}

function setPath(path, value) {
  const keys = path.split('.');
  let o = state.settings;
  keys.slice(0, -1).forEach(k => { o = o[k]; });
  o[keys[keys.length - 1]] = value;
  save();
}

$('settingsForm').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.mini) {
    const set = new Set(state.settings.mini.exercises);
    t.checked ? set.add(t.dataset.mini) : set.delete(t.dataset.mini);
    state.settings.mini.exercises = EXERCISES.map(x => x.id).filter(id => set.has(id));
    save(); return;
  }
  if (!t.dataset.path) return;
  if (t.type === 'checkbox') setPath(t.dataset.path, t.checked);
  else {
    const v = Math.min(+t.max, Math.max(+t.min, Math.round(+t.value || 0)));
    t.value = v; setPath(t.dataset.path, v);
  }
});
$('settingsForm').addEventListener('click', e => {
  const b = e.target.closest('.step');
  if (!b) return;
  const input = b.parentElement.querySelector('input');
  const v = Math.min(+b.dataset.max, Math.max(+b.dataset.min, (+input.value || 0) + (+b.dataset.d)));
  input.value = v; setPath(b.dataset.path, v);
});

/* ---------- Daten ---------- */
function alertMsg(t) { $('dataMsg').textContent = t; }
$('btnExport').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `strikes-sicherung-${todayKey()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  alertMsg('Sicherung erstellt.');
});
$('fileImport').addEventListener('change', async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (typeof data !== 'object' || !data.days) throw new Error('format');
    state = { settings: mergeSettings(data.settings), days: data.days, xp: +data.xp || 0, badges: data.badges || {} };
    save(); alertMsg('Sicherung importiert.'); renderLevelChip();
  } catch (err) { alertMsg('Datei konnte nicht gelesen werden.'); }
  e.target.value = '';
});
let resetArmed = 0;
$('btnReset').addEventListener('click', () => {
  if (Date.now() - resetArmed > 4000) { resetArmed = Date.now(); $('btnReset').textContent = 'Nochmal tippen zum Löschen'; setTimeout(() => { $('btnReset').textContent = 'Alle Daten löschen'; }, 4000); return; }
  localStorage.removeItem(STORE_KEY);
  state = load(); resetArmed = 0;
  $('btnReset').textContent = 'Alle Daten löschen';
  alertMsg('Alle Daten gelöscht.'); renderSettings(); renderLevelChip();
});

/* ---------- Start ---------- */
show('home');
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
