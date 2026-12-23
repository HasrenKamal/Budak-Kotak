// Core: save data, language, difficulty, sound. Loaded first; everything hangs off BK.
window.BK = {};
{
  const KEY = 'budak-kotak-v1';
  const fresh = () => ({
    lang: 'bm', mode: 1, big: false, sfx: true, music: true, started: false,
    coins: 20, stars: {}, fish: {}, boxes: [], batik: {}, shirt: null,
    owned: ['box-kraft', 'hat-none', 'ride-bike', 'pet-none'],
    wear: { box: 'box-kraft', hat: 'hat-none', ride: 'ride-bike', pet: 'pet-none' },
    best: {}, met: false, festival: false,
  });
  let old = null;
  try { old = JSON.parse(localStorage.getItem(KEY)); } catch {}
  BK.save = Object.assign(fresh(), old || {});
  BK.persist = () => { try { localStorage.setItem(KEY, JSON.stringify(BK.save)); } catch {} };
  BK.reset = () => {
    const { lang, big, sfx, music } = BK.save;
    BK.save = Object.assign(fresh(), { lang, big, sfx, music });
    BK.persist();
  };

  // L('Melayu','English') or L(['Melayu','English']) -> the current language
  BK.L = (a, b) => { const p = Array.isArray(a) ? a : [a, b]; return BK.save.lang === 'en' ? p[1] : p[0]; };
  // pick(easy, normal, hard) -> value for the chosen difficulty
  BK.pick = (a, b, c) => [a, b, c][BK.save.mode];
  BK.rnd = (a, b) => a + Math.random() * (b - a);
  BK.int = (a, b) => Math.floor(BK.rnd(a, b + 1));
  BK.any = a => a[Math.floor(Math.random() * a.length)];
  BK.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  BK.GAMES = ['fish', 'rider', 'stall', 'batik', 'raga', 'congkak', 'race'];
  BK.starTotal = () => BK.GAMES.reduce((n, g) => n + (BK.save.stars[g] || 0), 0);
  // Pay out a finished activity. Keeps the best star result.
  BK.reward = (game, stars, coins) => {
    BK.save.stars[game] = Math.max(BK.save.stars[game] || 0, stars);
    BK.save.coins += coins;
    BK.persist();
    BK.hud && BK.hud();
  };

  // ---- Sound: everything is synthesised, so there are no audio files ----
  let ac, master, musicGain;
  BK.audioStart = () => {
    if (ac) { ac.resume(); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = BK.save.music ? .22 : 0; musicGain.connect(master);
      setInterval(tick, 260);
    } catch { ac = null; }
  };
  const note = (f, when, len, type, vol, out) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + .012);
    g.gain.exponentialRampToValueAtTime(.001, when + len);
    o.connect(g); g.connect(out); o.start(when); o.stop(when + len + .02);
  };
  const SFX = {
    tap: [[520, 0, .07]], coin: [[880, 0, .1], [1320, .07, .2]], good: [[660, 0, .12], [990, .1, .2]],
    bad: [[220, 0, .16], [170, .12, .22]], jump: [[330, 0, .08], [500, .05, .1]], drop: [[760, 0, .06]],
    kick: [[180, 0, .1], [420, .02, .07]], bite: [[990, 0, .08], [990, .12, .08], [1200, .24, .14]],
    win: [[523, 0, .16], [659, .12, .16], [784, .24, .16], [1047, .36, .5]], bell: [[1500, 0, .3], [1500, .14, .4]],
    count: [[440, 0, .15]], go: [[880, 0, .4]], boom: [[90, 0, .5], [60, .05, .6]],
  };
  BK.sfx = name => {
    if (!ac || !BK.save.sfx) return;
    for (const [f, d, l] of SFX[name]) note(f, ac.currentTime + d, l, 'triangle', .35, master);
  };
  // Background tune: a slow pentatonic walk over a two-note drone
  const scale = [262, 294, 330, 392, 440, 523, 587, 659];
  let step = 0, at = 3;
  function tick() {
    if (!BK.save.music || document.hidden || ac.state !== 'running') return;
    const t = ac.currentTime + .05;
    if (step % 8 === 0) note(step % 32 < 16 ? 131 : 98, t, 1.9, 'sine', .5, musicGain);
    if ([0, 3, 4, 6].includes(step % 8) && Math.random() < .8) {
      at = BK.clamp(at + BK.int(-2, 2), 0, 7);
      note(scale[at], t, .9, 'sine', .42, musicGain);
      note(scale[at] * 2.01, t, .35, 'sine', .1, musicGain);
    }
    step++;
  }
  BK.setMusic = on => { BK.save.music = on; if (musicGain) musicGain.gain.value = on ? .22 : 0; BK.persist(); };

  // Read text aloud, for pre-readers and tired eyes. Only offered if the device has a voice.
  const voice = () => {
    const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
    const want = BK.save.lang === 'en' ? ['en'] : ['ms', 'id'];
    for (const w of want) { const v = vs.find(v => v.lang.toLowerCase().startsWith(w)); if (v) return v; }
  };
  BK.canSpeak = () => !!voice();
  BK.speak = text => {
    const v = voice(); if (!v) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .9;
    speechSynthesis.speak(u);
  };
}
