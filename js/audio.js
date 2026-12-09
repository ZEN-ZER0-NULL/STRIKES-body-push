// Kurze Töne über Web Audio und Ansagen über die lokale Sprachausgabe des Geräts.
// Es werden nur lokal installierte Stimmen genutzt (localService), damit keine Daten das Gerät verlassen.
'use strict';

const Sound = (() => {
  let ctx = null;
  let voice = null;

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    pickVoice();
  }

  function beep(freq = 880, dur = 0.15, times = 1) {
    if (!ctx) return;
    for (let i = 0; i < times; i++) {
      const t0 = ctx.currentTime + i * (dur + 0.08);
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(ctx.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    }
  }

  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = speechSynthesis.getVoices().filter(v => v.localService);
    voice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith('de')) || null;
  }
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = pickVoice;

  function say(text) {
    if (!voice || !('speechSynthesis' in window)) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 1;
    speechSynthesis.speak(u);
    return true;
  }

  function hasVoice() { return !!voice; }

  return { unlock, beep, say, hasVoice };
})();
