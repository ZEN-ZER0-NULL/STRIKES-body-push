// Strichfiguren als SVG. Jede Figur zeigt genau die Bewegung aus der Anleitung.
// Koordinaten: viewBox 0 0 200 200, Boden bei y = 185, Blickrichtung nach rechts.
'use strict';

const Figures = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const L = { shin: 40, thigh: 42, torso: 50, neck: 15, head: 10, upper: 31, fore: 30, foot: 15 };
  const GROUND = 185;
  const rad = d => d * Math.PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const add = (p, len, angFromVertical, dirX = 1, dirY = -1) =>
    ({ x: p.x + dirX * len * Math.sin(rad(angFromVertical)), y: p.y + dirY * len * Math.cos(rad(angFromVertical)) });

  // Zwei-Segment-IK: Mittelgelenk zwischen a und Ziel b. bend = +1/-1 wählt die Seite.
  function ik(a, b, l1, l2, bend) {
    let dx = b.x - a.x, dy = b.y - a.y;
    let d = Math.hypot(dx, dy);
    const max = l1 + l2 - 0.01;
    if (d > max) { b = { x: a.x + dx / d * max, y: a.y + dy / d * max }; dx = b.x - a.x; dy = b.y - a.y; d = max; }
    const cos = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
    const ang = Math.atan2(dy, dx) + bend * Math.acos(Math.max(-1, Math.min(1, cos)));
    return { mid: { x: a.x + l1 * Math.cos(ang), y: a.y + l1 * Math.sin(ang) }, end: b };
  }

  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const line = (p, q, cls) => `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" class="${cls}"/>`;
  const poly = (pts, cls) => `<polyline points="${pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}" class="${cls}"/>`;
  const circle = (c, r, cls) => `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${r}" class="${cls}"/>`;

  // Seitenansicht. pose: { ankle, lift, shin, thigh, torso, leg2: {thigh, knee}, hand, arms:'grip'|'down', toeUp }
  function sideBody(pose) {
    const ankle = pose.ankle || { x: 92, y: GROUND - 7 - (pose.lift || 0) };
    const knee = add(ankle, L.shin, pose.shin);
    const hip = add(knee, L.thigh, pose.thigh, -1);
    const shoulder = add(hip, L.torso, pose.torso);
    const headC = add(shoulder, L.neck, pose.torso);
    // Fuß: Ferse hinter dem Knöchel, Spitze vorn
    const heel = { x: ankle.x - 5, y: ankle.y + 7 };
    const toe = pose.lift ? { x: ankle.x + 14, y: GROUND } : { x: ankle.x + 15, y: GROUND - (pose.toeUp || 0) };
    const heelG = pose.lift ? { x: ankle.x - 4, y: ankle.y + 6 } : { x: ankle.x - 5, y: GROUND };
    let s = '';
    // zweites (hinteres oder bewegtes) Bein
    if (pose.leg2) {
      const k2 = add(hip, L.thigh, pose.leg2.thigh, 1, 1);
      const a2 = add(k2, L.shin, pose.leg2.thigh - pose.leg2.knee, 1, 1);
      const footDir = rad(pose.leg2.thigh - pose.leg2.knee + 90);
      const t2 = { x: a2.x + L.foot * Math.sin(footDir), y: a2.y + L.foot * Math.cos(footDir) };
      s += poly([hip, k2, a2, t2], 'limb active');
    } else {
      s += poly([hip, knee, ankle], 'limb back');
    }
    s += poly([heelG, toe], 'limb' + (pose.leg2 ? '' : ' back'));
    s += poly([hip, knee, ankle], 'limb');
    s += poly([heelG, toe], 'limb');
    s += line(hip, shoulder, 'limb torso');
    s += circle(headC, L.head, 'head');
    // Arme
    if (pose.noArms) {
      // Arme zeichnet der Aufrufer
    } else if (pose.hand) {
      const a = ik(shoulder, pose.hand, L.upper, L.fore, pose.elbowBend || 1);
      s += poly([shoulder, a.mid, a.end], 'limb arm');
    } else {
      const hand = { x: (hip.x + knee.x) / 2 + 6, y: (hip.y + knee.y) / 2 - 4 };
      const a = ik(shoulder, hand, L.upper, L.fore, -1);
      s += poly([shoulder, a.mid, a.end], 'limb arm');
    }
    return { svg: s, hip, shoulder, knee, ankle };
  }

  const groundLine = `<line x1="10" y1="${GROUND}" x2="190" y2="${GROUND}" class="ground"/>`;
  const bar = (x = 126) => `<rect x="${x}" y="88" width="6" height="${GROUND - 88}" rx="3" class="prop"/>`;
  const wall = x => `<rect x="${x}" y="25" width="8" height="${GROUND - 25}" class="prop wallp"/>`;
  // Kugelhantel: Griff an der Hand, Kugel darunter
  const bellAt = (h, below = true) => below
    ? `<path d="M${(h.x - 6).toFixed(1)} ${(h.y + 4).toFixed(1)} a6 6 0 0 1 12 0" class="kb-handle"/><circle cx="${h.x.toFixed(1)}" cy="${(h.y + 13).toFixed(1)}" r="9" class="kb"/>`
    : `<circle cx="${h.x.toFixed(1)}" cy="${(h.y + 4).toFixed(1)}" r="9" class="kb"/>`;
  const ease = t => (1 - Math.cos(2 * Math.PI * t)) / 2; // 0 → 1 → 0 pro Wiederholung

  const renderers = {
    squat(t) {
      const k = ease(t);
      const b = sideBody({ shin: lerp(0, 16, k), thigh: lerp(0, 36, k), torso: lerp(2, 22, k), hand: { x: 127, y: lerp(96, 104, k) } });
      return groundLine + bar() + b.svg;
    },
    calf(t) {
      const k = ease(t);
      const b = sideBody({ lift: lerp(0, 11, k), shin: 0, thigh: 0, torso: 2, hand: { x: 127, y: lerp(96, 86, k) } });
      return groundLine + bar() + b.svg;
    },
    toe(t) {
      const k = ease(t);
      const b = sideBody({ toeUp: lerp(0, 10, k), shin: lerp(0, -3, k), thigh: lerp(0, -3, k), torso: 2, hand: { x: 127, y: 96 } });
      return groundLine + bar() + b.svg;
    },
    curl(t, side) {
      const k = ease(t);
      const b = sideBody({ shin: 0, thigh: 0, torso: 2, hand: { x: 127, y: 96 }, leg2: { thigh: 4, knee: lerp(4, 95, k) } });
      return groundLine + bar() + b.svg + sideLabel(side);
    },
    wallsit(t) {
      // Rücken an der Wand links, statische Haltung
      const ankle = { x: 104, y: GROUND - 7 };
      const b = sideBody({ ankle, shin: 6, thigh: 58, torso: 0 });
      const wx = b.hip.x - 12;
      return groundLine + wall(wx) + b.svg;
    },
    wallpush(t) {
      const k = ease(t);
      const lean = lerp(20, 31, k);
      const ankle = { x: 62, y: GROUND - 7 };
      const wallX = 160;
      const b = sideBody({ ankle, shin: lean, thigh: -lean, torso: lean, hand: { x: wallX - 2, y: 88 }, elbowBend: 1 });
      return groundLine + wall(wallX) + b.svg;
    },
    kbhinge(t) {
      const k = ease(t);
      const b = sideBody({ shin: lerp(2, 10, k), thigh: lerp(4, 38, k), torso: lerp(2, 62, k), noArms: true });
      const hand = { x: b.shoulder.x + 1, y: b.shoulder.y + L.upper + L.fore - 1 };
      return groundLine + `<line x1="${b.shoulder.x.toFixed(1)}" y1="${b.shoulder.y.toFixed(1)}" x2="${hand.x.toFixed(1)}" y2="${hand.y.toFixed(1)}" class="limb arm"/>` + bellAt(hand) + b.svg;
    },
    kbrow(t, side) {
      const k = ease(t);
      const b = sideBody({ shin: 8, thigh: 25, torso: 50, hand: { x: 151, y: 100 } });
      const hang = { x: b.shoulder.x, y: b.shoulder.y + L.upper + L.fore - 2 };
      const pulled = { x: b.hip.x + 22, y: b.hip.y + 2 };
      const target = { x: lerp(hang.x, pulled.x, k), y: lerp(hang.y, pulled.y, k) };
      const a = ik(b.shoulder, target, L.upper, L.fore, 1);
      return groundLine + bar(150) + b.svg + poly([b.shoulder, a.mid, a.end], 'limb active') + bellAt(a.end) + sideLabel(side, 'Arm');
    },
    kbgoblet(t) {
      const k = ease(t);
      const b = sideBody({ shin: lerp(0, 28, k), thigh: lerp(0, 72, k), torso: lerp(4, 22, k), noArms: true });
      const h = { x: b.shoulder.x + 14, y: b.shoulder.y + 18 };
      const a = ik(b.shoulder, h, L.upper, L.fore, 1);
      return groundLine + b.svg + poly([b.shoulder, a.mid, a.end], 'limb arm') + bellAt({ x: h.x + 4, y: h.y }, false);
    },
    abduct(t, side) {
      const k = ease(t);
      return frontBody(lerp(0, 24, k), side);
    },
    ergo(t) {
      // sitzende Figur auf dem Ergometer, Pedale drehen
      const crank = { x: 112, y: 155 }, r = 14;
      const a = 2 * Math.PI * t;
      const p1 = { x: crank.x + r * Math.cos(a), y: crank.y + r * Math.sin(a) };
      const p2 = { x: crank.x - r * Math.cos(a), y: crank.y - r * Math.sin(a) };
      const hip = { x: 72, y: 110 };
      const shoulder = add(hip, L.torso, 18);
      const headC = add(shoulder, L.neck, 18);
      const l1 = ik(hip, p2, L.thigh, L.shin + 4, -1);
      const l2 = ik(hip, p1, L.thigh, L.shin + 4, -1);
      const handle = { x: 128, y: 82 };
      const arm = ik(shoulder, handle, L.upper, L.fore, 1);
      let s = groundLine;
      s += `<path d="M60 ${GROUND} L72 116 M64 112 h18 M112 155 L120 90 M114 86 h18 M95 ${GROUND} L112 155 L140 ${GROUND}" class="prop-line"/>`;
      s += circle(crank, r, 'prop-line');
      s += poly([hip, l1.mid, l1.end], 'limb back');
      s += line(hip, shoulder, 'limb torso');
      s += poly([hip, l2.mid, l2.end], 'limb');
      s += poly([shoulder, arm.mid, arm.end], 'limb arm');
      s += circle(headC, L.head, 'head');
      return s;
    },
  };

  function sideLabel(side, word = 'Bein') {
    if (!side) return '';
    const adj = side === 'L' ? 'link' : 'recht';
    return `<text x="12" y="16" class="fig-label">${word === 'Arm' ? adj + 'er Arm' : adj + 'es Bein'}</text>`;
  }

  // Frontansicht für seitliches Abspreizen. side 'L' = linkes Bein der Person bewegt sich, Halt an ihrer rechten Seite.
  function frontBody(abd, side) {
    const cx = 100;
    const hipY = 112, shY = 62;
    const hipL = { x: cx - 9, y: hipY }, hipR = { x: cx + 9, y: hipY };
    const legLen = GROUND - 2 - hipY;
    // Grundzeichnung: bewegtes Bein links im Bild (= rechtes Bein der Person, da Blick zum Betrachter), Halt rechts im Bild
    const moving = { x: hipL.x - legLen * Math.sin(rad(abd)), y: hipY + legLen * Math.cos(rad(abd)) };
    const standing = { x: hipR.x + 2, y: GROUND - 2 };
    const movingKnee = { x: (hipL.x + moving.x) / 2, y: (hipL.y + moving.y) / 2 };
    const shL = { x: cx - 18, y: shY }, shR = { x: cx + 18, y: shY };
    const handR = { x: 150, y: 108 };
    const armR = ik(shR, handR, L.upper, L.fore, 1);
    const handL = { x: shL.x - 12, y: shY + 54 };
    const armL = ik(shL, handL, L.upper, L.fore, -1);
    let s = groundLine + bar(150);
    s += line(hipL, hipR, 'limb');
    s += poly([hipR, { x: hipR.x + 1, y: (hipY + GROUND) / 2 }, standing], 'limb');
    s += line({ x: standing.x, y: GROUND }, { x: standing.x + 8, y: GROUND }, 'limb');
    s += poly([hipL, movingKnee, moving], 'limb active');
    s += `<line x1="${cx}" y1="${hipY}" x2="${cx}" y2="${shY}" class="limb torso"/>`;
    s += line(shL, shR, 'limb');
    s += poly([shR, armR.mid, armR.end], 'limb arm');
    s += poly([shL, armL.mid, armL.end], 'limb arm');
    s += circle({ x: cx, y: shY - 17 }, L.head, 'head');
    const label = side ? `<text x="12" y="16" class="fig-label">${side === 'L' ? 'linkes Bein' : 'rechtes Bein'}</text>` : '';
    // Für das linke Bein spiegeln (bewegtes Bein dann rechts im Bild)
    return side !== 'R' ? `<g transform="translate(200,0) scale(-1,1)">${s}</g>${label}` : s + label;
  }

  // Animationssteuerung: hängt eine Figur an ein Element und animiert sie.
  function mount(container, figure, opts = {}) {
    const svg = el('svg', { viewBox: '0 0 200 200', class: 'figure', role: 'img', 'aria-label': opts.label || 'Animation der Übung' });
    container.replaceChildren(svg);
    let raf = 0, start = performance.now(), running = true, side = opts.side || null;
    const period = (opts.period || 3) * 1000;
    const draw = now => {
      const t = ((now - start) % period) / period;
      svg.innerHTML = renderers[figure](figure === 'wallsit' ? 0 : t, side);
      if (running && !opts.static) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return {
      stop() { running = false; cancelAnimationFrame(raf); },
      setSide(s) { side = s; },
      restart() { start = performance.now(); },
    };
  }

  function still(figure, t = 0.5, side = null) {
    return `<svg viewBox="0 0 200 200" class="figure" aria-hidden="true">${renderers[figure](t, side)}</svg>`;
  }

  return { mount, still };
})();
