// The 3D game: player, camera, villagers, outdoor jobs, goals and the main loop.
{
  const T = THREE, L = BK.L, $ = BK.$, h = BK.h, clamp = BK.clamp;
  const canvas = $('#world'), touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio || 1, touch ? 1.6 : 2);
  R.setPixelRatio(ratio); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .3, 700);
  const fit = () => { const w = innerWidth, hh = innerHeight; R.setSize(w, hh, false); cam.aspect = w / hh; cam.fov = w < hh ? 66 : 55; cam.updateProjectionMatrix(); };
  addEventListener('resize', fit); fit();
  const world = BK.buildWorld(scene);

  // ---- Player ----
  const kid = BK.makeKid(); scene.add(kid.g); let bike, pet; const petPos = new T.Vector3();
  const pl = BK.player = {
    pos: new T.Vector3(-9, 0, 9), yaw: Math.PI, v: 0, vy: 0, ride: false, air: false, lock: false,
    redress() {
      kid.dress(); if (bike) scene.remove(bike); bike = BK.makeBike(BK.save.wear.ride); scene.add(bike);
      if (pet) scene.remove(pet); pet = BK.makePet(BK.save.wear.pet); scene.add(pet); petPos.copy(pl.pos).add(new T.Vector3(1.4, 0, 1));
    },
  };
  pl.redress();
  BK.teleport = (x, z, yaw) => { pl.pos.set(x, BK.groundY(x, z), z); pl.v = 0; if (yaw != null) pl.yaw = yaw; petPos.set(x + 1.2, 0, z + 1); view.yaw = pl.yaw + Math.PI; };

  // ---- Villagers ----
  const say = {
    atuk: [['Selamat datang ke Kampung Kotak! Setiap kedai ada kerja dan permainan. Kumpul bintang, nanti kita buat pesta di padang!', 'Welcome to Kampung Kotak! Every shop has a job or a game. Collect stars and we will throw a party on the field!'],
      ['Pisang emas dibawa belayar, masak sebiji di atas peti. Hutang emas boleh dibayar, hutang budi dibawa mati.', 'An old rhyme: a debt of gold can be repaid, but a debt of kindness stays with you for life.']],
  };
  const folk = [
    { n: 'Atuk Leman', x: 2, z: 10.4, y: Math.PI, o: { skin: '#b97a50', shirt: '#f1ece2', pants: '#7a1631', hair: '#dcdcdc', hat: 'hat-songkok', beard: 1 }, s: say.atuk },
    { n: 'Mak Som', x: -31.6, z: -6, y: 0, o: { skin: '#c98a5c', shirt: '#e2632b', tudung: '#f7c531', skirt: 1 }, s: [['Hantar elok-elok ya. Kuah jangan tumpah!', 'Carry it gently. Do not spill the gravy!']] },
    { n: 'Uncle Raju', x: -13.6, z: -6, y: 0, o: { skin: '#7a4a2c', shirt: '#1b7fc4', pants: '#e7e0d0' }, s: [['Kira betul-betul. Pelanggan gembira, kedai pun maju.', 'Count carefully. Happy customers keep a shop going.']] },
    { n: 'Kak Yah', x: 4.4, z: -6, y: 0, o: { skin: '#c98a5c', shirt: '#6d2f86', tudung: '#ee7fae', skirt: 1 }, s: [['Batik dilukis dengan lilin panas dan canting, kemudian diwarnakan.', 'Batik is drawn in hot wax with a canting tool, then coloured with dye.']] },
    { n: 'Mei Ling', x: 22.4, z: -6, y: 0, o: { skin: '#eec39a', shirt: '#0b7a6f', hair: '#1d1713' }, s: [['Kotak emas tu cantik, kan? Kumpul syiling dulu!', 'Nice golden box, right? Save up your coins!']] },
    { n: 'Pak Din', x: 80.5, z: -2.6, y: 0, o: { skin: '#a86a42', shirt: '#f3cf6a', pants: '#24476b', hat: 'hat-caping' }, s: [['Sungai dan laut bersih, ikan pun banyak. Jangan buang sampah!', 'Clean rivers and seas mean plenty of fish. Never litter!']] },
    { n: 'Cikgu Aina', x: -58, z: 36, y: 1.57, o: { skin: '#c98a5c', shirt: '#1c5fae', tudung: '#ffffff', skirt: 1 }, s: [['Ada 12 kotak tersembunyi. Setiap satu ada peribahasa.', 'There are 12 hidden boxes. Each one holds a proverb.']] },
    { n: 'Ravi', w: .1, o: { skin: '#7a4a2c', shirt: '#d8263d', size: .95 }, s: [['Tekan Lompat untuk lompat lebih tinggi daripada aku!', 'Press Jump and see if you can beat me!']] },
    { n: 'Siti', w: .45, o: { skin: '#c98a5c', shirt: '#3f9b46', tudung: '#d9f0e2', skirt: 1, size: .95 }, s: [['Aku nampak kotak berkilau di hujung jeti semalam.', 'I saw a shiny box at the end of the jetty yesterday.']] },
    { n: 'Ah Meng', w: .72, o: { skin: '#eec39a', shirt: '#f2711c', pants: '#2b2f38' }, s: [['Petang nanti langit jadi jingga. Cantik dari jeti!', 'The sky turns orange in the evening. Lovely from the jetty!']] },
  ].map(f => { const p = BK.makePerson(f.o); scene.add(p.g); if (f.w == null) { p.g.position.set(f.x, BK.groundY(f.x, f.z), f.z); p.g.rotation.y = f.y; } return { ...f, p, k: 0 }; });

  // Chickens that scatter
  const hens = [[-20, -22], [-22, -20], [16, 18], [34, 46], [-52, 48], [-24, 45]].map(([x, z]) => { const g = BK.makePet('pet-hen'); g.position.set(x, 0, z); g.scale.setScalar(.85); scene.add(g); return { g, a: Math.random() * 6, t: 0, v: 0 }; });

  // ---- Markers over places, hidden boxes, guide arrow ----
  const marks = BK.PLACES.map(p => {
    const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(.75, .75, .75), new T.MeshLambertMaterial({ color: p.c, emissive: p.c, emissiveIntensity: .35 })), r = new T.Mesh(new T.RingGeometry(1.35, 1.6, 32), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .8 }));
    r.rotation.x = -Math.PI / 2; r.position.y = .1; m.position.y = 3.1; m.rotation.set(.6, 0, .78); g.add(m, r); g.position.set(p.px, BK.groundY(p.px, p.pz), p.pz); scene.add(g); return { g, m };
  });
  const SPOTS = [[-36, -16.5], [84, 2.4], [-14, -66], [-66, 51], [-73, -24], [49, -26], [22, 30], [-40, 57], [-28, -31], [63, -58], [-86, 5], [61, 62]];
  const gifts = SPOTS.map(([x, z], i) => { const g = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.8, .7, .8), new T.MeshLambertMaterial({ color: '#cf9a5f', emissive: '#f3a52f', emissiveIntensity: .35 })), t = new T.Mesh(new T.BoxGeometry(.82, .72, .2), new T.MeshLambertMaterial({ color: '#d8263d' })); c.castShadow = true; g.add(c, t); g.position.set(x, BK.groundY(x, z) + .6, z); g.visible = !BK.save.boxes.includes(i); scene.add(g); return g; });
  const arrow = new T.Group(); { const m = new T.MeshBasicMaterial({ color: '#e5203a' }), c = new T.Mesh(new T.ConeGeometry(.34, .75, 4), m), s = new T.Mesh(new T.BoxGeometry(.2, .2, .6), m); c.rotation.x = Math.PI / 2; c.position.z = .5; s.position.z = -.1; arrow.add(c, s); arrow.scale.setScalar(.8); scene.add(arrow); }
  const beam = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 26, 20, 1, true), new T.MeshBasicMaterial({ color: '#ff4a5e', transparent: true, opacity: .28, side: T.DoubleSide, depthWrite: false })); beam.position.y = 13; beam.visible = false; scene.add(beam);

  // ---- Input ----
  const key = {}, stick = { x: 0, y: 0, id: null }, view = { yaw: 0, pitch: .3, dist: 8.5, idle: 9 };
  let title = true, near = null, job = null, party = 0;
  const free = () => !title && !BK.isOpen() && !pl.lock;
  const jump = () => { if (free() && !pl.air) { pl.vy = pl.ride ? 5.500 : 7.4; pl.air = true; BK.sfx('jump'); } };
  const toggleRide = () => { if (!free() || job?.keepRide) return; pl.ride = !pl.ride; BK.sfx(pl.ride ? 'bell' : 'tap'); $('#ride').setAttribute('aria-pressed', pl.ride); };
  const use = () => { if (free() && near) { BK.sfx('tap'); near.go(); } };
  addEventListener('keydown', e => {
    if (BK.panelKey(e) || title || e.target.closest?.('input')) return; const k = e.code; key[k] = true; if (e.repeat) return;
    if (k === 'Space') { e.preventDefault(); jump(); } if (k === 'KeyB') toggleRide(); if (k === 'KeyE' || (k === 'Enter' && e.target.tagName !== 'BUTTON')) use(); if (k === 'KeyM') BK.openMap(); if (k.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => { key[e.code] = false; if (BK.isOpen() && e.code === 'Space') BK.panelKey(e); }); addEventListener('blur', () => { for (const k in key) key[k] = false; });
  const bind = (id, fn) => $(id).addEventListener('click', () => { BK.audioStart(); fn(); $(id).blur(); });
  bind('#jump', jump); bind('#ride', toggleRide); bind('#use', use); bind('#mapbtn', () => free() && BK.openMap()); bind('#book', () => free() && BK.openBook()); bind('#gear', () => free() && BK.openSettings());
  bind('#goal', () => { const g = goal(); if (g.at) { BK.guide = g.at; BK.toast(L('Ikut anak panah merah.', 'Follow the red arrow.')); } }); bind('#quit', () => job?.stop?.());
  const pad = $('#stick'), nub = pad.firstElementChild;
  const move = e => { const b = pad.getBoundingClientRect(), r = b.width / 2; let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; nub.style.transform = `translate(${x * r * .6}px,${y * r * .6}px)`; };
  pad.addEventListener('pointerdown', e => { stick.id = e.pointerId; pad.setPointerCapture(e.pointerId); move(e); e.preventDefault(); }); pad.addEventListener('pointermove', e => e.pointerId === stick.id && move(e));
  for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, () => { stick.x = stick.y = 0; stick.id = null; nub.style.transform = ''; });
  let drag = null; canvas.addEventListener('pointerdown', e => { if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId || title) return; view.yaw -= (e.clientX - drag.x) * .006; view.pitch = clamp(view.pitch + (e.clientY - drag.y) * .004, .06, 1.1); drag.x = e.clientX; drag.y = e.clientY; view.idle = 0; });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, e => { if (drag?.id === e.pointerId) drag = null; });
  canvas.addEventListener('wheel', e => { view.dist = clamp(view.dist + e.deltaY * .008, 4.5, 16); e.preventDefault(); }, { passive: false });
  addEventListener('pointerdown', () => BK.audioStart(), { once: true });

  // ---- Goals ----
  const WANT = { fish: ['Tangkap ikan di jeti', 'Catch a fish at the jetty'], rider: ['Hantar makanan untuk Mak Som', 'Deliver food for Mak Som'], stall: ['Bantu Uncle Raju kira duit', 'Help Uncle Raju count money'], batik: ['Warnakan batik sendiri', 'Colour your own batik'], raga: ['Main sepak raga di padang', 'Play keep-up on the field'], congkak: ['Lawan Atuk main congkak', 'Play congkak with Atuk'], race: ['Sertai lumba basikal', 'Join the bike race'] };
  const ORDER = ['stall', 'rider', 'batik', 'raga', 'congkak', 'race', 'fish'];
  const goal = () => {
    const s = BK.save, at = id => { const p = BK.place(id); return { x: p.px, z: p.pz, id }; };
    if (!s.met) return { t: L('Jumpa Atuk di wakaf', 'Meet Atuk at the pavilion'), at: at('congkak') };
    const g = ORDER.find(g => !s.stars[g]); if (g) return { t: L(WANT[g]), at: at(g) };
    if (!s.festival) return { t: L('Pesta sudah siap! Pergi ke padang', 'The party is ready! Go to the field'), at: at('raga'), party: true };
    if (s.boxes.length < 12) return { t: L('Cari kotak tersembunyi', 'Find the hidden boxes') + ` ${s.boxes.length}/12` };
    if (BK.starTotal() < 21) return { t: L('Kumpul semua bintang', 'Collect every star') + ` ${BK.starTotal()}/21` };
    return { t: L('Awak juara Kampung Kotak!', 'You are the champion of Kampung Kotak!') };
  };
  BK.checkGoal = quiet => { const g = goal(); $('#goal span').textContent = g.t; if (!quiet) BK.guide = g.at || null; else if (!BK.guide && g.at) BK.guide = g.at; };

  // ---- Jobs that happen out in the village ----
  const jobBar = (text, bar) => { $('#job').hidden = !text; $('#goal').hidden = !!text; if (text) $('#job span').textContent = text; $('#job i').style.width = bar == null ? 0 : clamp(bar, 0, 1) * 100 + '%'; };
  const endJob = () => { job = null; jobBar(''); BK.guide = null; beam.visible = false; $('#count').textContent = ''; pl.lock = false; $('#ride').setAttribute('aria-pressed', pl.ride); BK.checkGoal(true); };
  const setRide = v => { pl.ride = v; $('#ride').setAttribute('aria-pressed', v); };

  const FOOD = [['nasi lemak', 'nasi lemak'], ['laksa', 'laksa'], ['mi goreng', 'fried noodles'], ['roti canai', 'roti canai'], ['cendol', 'cendol'], ['satay', 'satay']];
  const rider = () => {
    const stops = [...BK.HOUSES].sort(() => Math.random() - .5).slice(0, 3); let i = 0, neat = 100, tips = 0, late = 0, left, full, food, hurt = 0; setRide(true);
    const next = () => { const s = stops[i], d = Math.hypot(s.x - pl.pos.x, s.z - pl.pos.z); food = BK.any(FOOD); full = left = BK.save.mode === 0 ? Infinity : 9 + d / BK.pick(1, 5, 7); BK.guide = { x: s.x, z: s.z }; beam.visible = true; beam.position.set(s.x, 13, s.z); BK.toast(L(`Hantar ${food[0]} ke rumah nombor ${s.no}`, `Take ${food[1]} to house number ${s.no}`), 3600); };
    job = {
      stop: () => { endJob(); BK.toast(L('Kerja dibatalkan', 'Job cancelled')); },
      update(dt, hit) {
        hurt -= dt; if (hit && pl.v > 7 && hurt < 0) { neat = Math.max(20, neat - BK.pick(5, 12, 18)); hurt = 1; BK.sfx('bad'); BK.toast(L('Aduh! Kuah tumpah sikit.', 'Oops! Some gravy spilled.'), 1500); }
        if (left < Infinity) { const was = left; left -= dt; if (was > 0 && left <= 0) { late++; BK.toast(L('Dah lewat, tapi pelanggan masih tunggu.', 'Running late, but they are still waiting.')); } }
        const s = stops[i]; jobBar(`${i + 1}/3 · ${L(food)} → ${L('rumah', 'house')} ${s.no}` + (left < Infinity ? ` · ${Math.max(0, Math.ceil(left))}s` : ''), left < Infinity ? left / full : neat / 100);
        if (Math.hypot(s.x - pl.pos.x, s.z - pl.pos.z) < 2.6) {
          tips += Math.round(6 + neat / 12); BK.sfx('coin'); if (++i < 3) return next();
          endJob(); const st = neat >= 85 && !late ? 3 : neat >= 55 && late < 2 ? 2 : 1; BK.result('rider', st, tips, L(`Tiga hantaran siap. Makanan elok ${neat}%${late ? `, lewat ${late} kali` : ''}.`, `Three deliveries done. Food ${neat}% intact${late ? `, late ${late}×` : ''}.`), rider);
        }
      },
    }; next();
  };
  BK.play_rider = () => BK.intro(L('Penghantar makanan', 'Food delivery'), [L('Naik basikal dan ikut anak panah merah.', 'Ride your bike and follow the red arrow.'), L('Hantar ke tiga buah rumah.', 'Deliver to three houses.'), L('Jangan langgar! Nanti kuah tumpah.', 'Do not crash, or the gravy will spill.')], () => { BK.close(true); rider(); });

  const rivals = [['#f0a81c', 'Ravi', { skin: '#7a4a2c', shirt: '#f0a81c', size: 1 }], ['#1b7fc4', 'Mei', { skin: '#eec39a', shirt: '#1b7fc4', size: 1 }]].map(([c, n, o]) => { const g = new T.Group(), p = BK.makePerson(o), b = BK.makeBike('ride-bike', c); p.g.position.set(0, .3, -.28); g.add(p.g, b); g.visible = false; scene.add(g); return { g, p, b, n, s: 0 }; });
  const race = () => {
    const LAPS = BK.pick(1, 1, 2), N = 10; let gate = 1, time = 0, go = -3.2, last = 4; setRide(true); BK.teleport(-10, 37.8, Math.PI / 2); pl.lock = true;
    rivals.forEach((r, i) => { r.s = .002; r.g.visible = true; r.off = i ? -2.3 : 2.3; });
    const at = i => BK.loop(i / N), aim = () => { const p = at(gate); BK.guide = p; beam.visible = true; beam.position.set(p.x, 13, p.z); }; aim();
    const v = BK.pick([6.2, 7], [10.2, 11.2], [12.6, 13.6]), len = 299;
    job = {
      keepRide: true, stop: () => { rivals.forEach(r => r.g.visible = false); endJob(); },
      update(dt, hit, t) {
        if (go < 0) { go += dt; const c = Math.ceil(-go); if (c !== last) { last = c; $('#count').textContent = c > 0 ? Math.min(3, c) : L('Mula!', 'Go!'); BK.sfx(c > 0 ? 'count' : 'go'); } if (go >= 0) { pl.lock = false; setTimeout(() => $('#count').textContent = '', 700); } }
        else time += dt;
        rivals.forEach((r, i) => { if (go >= 0) r.s += v[i] * (1 + Math.sin(t * .7 + i * 2) * .08) * dt / len; const a = BK.loop(r.s, r.off), b = BK.loop(r.s + .004, r.off); r.g.position.set(a.x, .06, a.z); r.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); BK.pose(r.p, t + i, go >= 0 ? 1 : 0, true); if (go >= 0) r.b.wheels.forEach(w => w.rotation.x += v[i] * dt * 2.4); });
        const p = at(gate); if (Math.hypot(p.x - pl.pos.x, p.z - pl.pos.z) < 6.5) { gate++; BK.sfx('drop'); if (gate <= N * LAPS) aim(); }
        const prev = at(gate - 1), nx = at(gate), seg = Math.hypot(nx.x - prev.x, nx.z - prev.z), mine = (gate - 1 + clamp(1 - Math.hypot(nx.x - pl.pos.x, nx.z - pl.pos.z) / seg, 0, 1)) / N, place = 1 + rivals.filter(r => r.s > mine).length;
        jobBar(`${L('Tempat', 'Place')} ${place}/3 · ${time.toFixed(1)}s` + (LAPS > 1 ? ` · ${L('pusingan', 'lap')} ${Math.min(LAPS, Math.ceil(gate / N))}/${LAPS}` : ''), (gate - 1) / (N * LAPS));
        if (gate > N * LAPS) { const k = 'race' + BK.save.mode, best = BK.save.best[k] = Math.min(BK.save.best[k] || 1e9, time); rivals.forEach(r => r.g.visible = false); endJob(); pl.v = 0; BK.result('race', 4 - place, [40, 24, 12][place - 1] + BK.save.mode * 8, L(`Tempat ke-${place}. Masa ${time.toFixed(1)}s, terbaik ${best.toFixed(1)}s.`, `You came ${['first', 'second', 'third'][place - 1]}. Time ${time.toFixed(1)}s, best ${best.toFixed(1)}s.`), race); }
      },
    };
  };
  BK.play_race = () => BK.intro(L('Lumba basikal', 'Bike race'), [L('Kayuh ikut tiang cahaya merah.', 'Ride through the red light columns.'), L('Kekal di jalan raya dan potong Ravi dan Mei.', 'Stay on the road and overtake Ravi and Mei.')], () => { BK.close(true); race(); });
  BK.play_shop = BK.openShop;

  const talk = f => {
    const first = f.n === 'Atuk Leman' && !BK.save.met, line = L(f.s[f.n === 'Atuk Leman' && !first ? 1 : 0]); f.p.g.rotation.y = Math.atan2(pl.pos.x - f.p.g.position.x, pl.pos.z - f.p.g.position.z);
    BK.open([h('div.how', {}, h('p.line', {}, line), BK.sayBtn(line)), h('div.row', {}, f.n === 'Atuk Leman' && !first ? BK.btn('Congkak', BK.play_congkak) : null, BK.btn(first ? L('Jom!', "Let's go!") : L('Terima kasih', 'Thank you'), () => BK.close(), 'main'))], { title: f.n, cls: 'small', onClose: () => { if (first) { BK.save.met = true; BK.persist(); BK.checkGoal(); } } });
  };

  // ---- Party with fireworks ----
  const sparks = []; const boom = () => {
    const N = 90, g = new T.BufferGeometry(), p = new Float32Array(N * 3), v = []; const o = [pl.pos.x + BK.rnd(-26, 26), BK.rnd(17, 27), pl.pos.z - BK.rnd(18, 34)];
    for (let i = 0; i < N; i++) { p.set(o, i * 3); const a = Math.random() * 6.283, u = Math.random() * 2 - 1, r = BK.rnd(6, 9), q = Math.sqrt(1 - u * u); v.push([Math.cos(a) * q * r, u * r, Math.sin(a) * q * r]); }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: BK.any(['#ff5a6e', '#ffd84a', '#6fe3ff', '#b7ff7a', '#ff9df0']), size: 1.1, transparent: true, fog: false })); m.frustumCulled = false; scene.add(m); sparks.push({ m, v, t: 0 }); BK.sfx('boom');
  };
  const startParty = () => {
    party = 45; BK.tod = .9; BK.save.festival = true; BK.save.coins += 200; BK.persist(); BK.hud(); BK.sfx('win');
    folk.forEach((f, i) => { const a = i / folk.length * 6.28; f.party = { x: -28 + Math.cos(a) * 6, z: 19 + Math.sin(a) * 5, r: -a - Math.PI / 2 }; });
    BK.open([h('div.result', {}, BK.stars(3), h('p', {}, L('Seluruh kampung berkumpul untuk awak. Terima kasih kerana membantu semua orang!', 'The whole village has gathered for you. Thank you for helping everyone!')), h('p.pay', { html: BK.coin + '+200' })), h('div.row', {}, BK.btn(L('Tengok bunga api', 'Watch the fireworks'), () => BK.close(), 'main'))], { title: L('Pesta Kampung!', 'Village party!'), cls: 'small', onClose: () => { BK.checkGoal(); view.yaw = 0; view.pitch = .06; } });
  };

  // ---- Per-frame update ----
  const tmp = new T.Vector3(), look = new T.Vector3(-9, 1.6, 9); let hudT = 0, lastHit = false;
  const angle = (a, b, k) => { let d = (b - a + Math.PI) % (2 * Math.PI) - Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
  const movePlayer = (dt, t) => {
    let ix = 0, iy = 0;
    if (free()) { ix = (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0) + stick.x; iy = (key.KeyS || key.ArrowDown ? 1 : 0) - (key.KeyW || key.ArrowUp ? 1 : 0) + stick.y; }
    const l = Math.min(1, Math.hypot(ix, iy)), top = pl.ride ? BK.item(BK.save.wear.ride).v : key.ShiftLeft || key.ShiftRight || (stick.id != null && l > .85) ? 8 : 5.2;
    if (l > .08) { const a = Math.atan2(ix, iy) + view.yaw; pl.yaw = angle(pl.yaw, a, Math.min(1, dt * (pl.ride ? 4.2 : 12))); }
    pl.v += (l * top - pl.v) * Math.min(1, dt * (pl.ride ? 2.4 : 10)); if (pl.v < .05) pl.v = 0;
    pl.pos.x += Math.sin(pl.yaw) * pl.v * dt; pl.pos.z += Math.cos(pl.yaw) * pl.v * dt;
    const hit = BK.collide(pl.pos, pl.ride ? .75 : .55); if (hit && !lastHit && pl.ride) pl.v *= .45; 
    const gy = BK.groundY(pl.pos.x, pl.pos.z); if (pl.air) { pl.vy -= 19 * dt; pl.pos.y += pl.vy * dt; if (pl.pos.y <= gy) { pl.pos.y = gy; pl.air = false; } } else pl.pos.y += (gy - pl.pos.y) * Math.min(1, dt * 14);
    kid.g.position.copy(pl.pos); kid.g.rotation.y = pl.yaw; if (pl.ride) { kid.g.position.y += .34; kid.g.position.x -= Math.sin(pl.yaw) * .28; kid.g.position.z -= Math.cos(pl.yaw) * .28; }
    BK.pose(kid, t, clamp(pl.v / (pl.ride ? 9 : 6), 0, 1), pl.ride, pl.air);
    bike.visible = pl.ride; if (pl.ride) { bike.position.copy(pl.pos); bike.rotation.y = pl.yaw; bike.wheels.forEach(w => w.rotation.x += pl.v * dt * 2.4); }
    // pet trails behind
    const dx = pl.pos.x - petPos.x, dz = pl.pos.z - petPos.z, d = Math.hypot(dx, dz); if (d > 26) petPos.copy(pl.pos); if (d > 1.9) { const s = Math.min(d - 1.8, (d > 6 ? 17 : 7) * dt); petPos.x += dx / d * s; petPos.z += dz / d * s; pet.rotation.y = Math.atan2(dx, dz); pet.position.y = Math.abs(Math.sin(t * 13)) * .1; } pet.position.x = petPos.x; pet.position.z = petPos.z; pet.position.y += (BK.groundY(petPos.x, petPos.z) - pet.position.y) * .3;
    const res = hit && !lastHit; lastHit = hit; return res;
  };
  const moveCam = (dt, t) => {
    if (title) {
      const wide = cam.aspect > 1, a = calm ? .35 : .35 + Math.sin(t * .13) * .22, r = wide ? 6.4 : 8.5; pl.yaw = .15; const s = wide ? 2.5 : 0;
      cam.position.set(pl.pos.x + Math.sin(a) * r, 1.75, pl.pos.z + Math.cos(a) * r); look.set(pl.pos.x - Math.cos(a) * s, wide ? 1.75 : .4, pl.pos.z + Math.sin(a) * s); cam.lookAt(look); return;
    }
    view.idle += dt; if (view.idle > 1.2 && !drag && pl.v > 2) { view.yaw = angle(view.yaw, pl.yaw + Math.PI, Math.min(1, dt * (pl.ride ? 1.9 : .9) * (Math.cos(pl.yaw - view.yaw) > .55 && !pl.ride ? 0 : 1))); view.pitch += (.27 - view.pitch) * dt * .8; }
    const d0 = view.dist * (cam.aspect < 1 ? 1.15 : 1) + (pl.ride ? pl.v * .12 : 0); tmp.set(pl.pos.x, pl.pos.y + 1.7, pl.pos.z); look.lerp(tmp, Math.min(1, dt * 14)); let d = d0;
    // How far back the camera can go at this pitch before something is in the way
    const clear = pitch => {
      const cx = Math.sin(view.yaw) * Math.cos(pitch), cy = Math.sin(pitch), cz = Math.cos(view.yaw) * Math.cos(pitch);
      for (let i = 1; i <= 14; i++) { const q = d0 * i / 14, x = look.x + cx * q, y = look.y + cy * q, z = look.z + cz * q; if (BK.solids.some(s => y < s.h + .4 && s.h > 2 && x > s.x0 - .3 && x < s.x1 + .3 && z > s.z0 - .3 && z < s.z1 + .3)) return Math.max(2.2, d0 * (i - 1) / 14); }
      return d0;
    };
    // Prefer looking over an obstacle to zooming in on the player's head
    let lift = view.pitch; d = clear(lift); for (let q = lift + .15; d < d0 * .7 && q < 1.35; q += .15) { const c = clear(q); if (c > d) { d = c; lift = q; } }
    view.p = (view.p ?? lift) + (lift - (view.p ?? lift)) * Math.min(1, dt * (Math.abs(lift - view.pitch) < .01 && Math.abs(view.p - lift) < .12 ? 30 : 6));
    const cx = Math.sin(view.yaw) * Math.cos(view.p), cy = Math.sin(view.p), cz = Math.cos(view.yaw) * Math.cos(view.p);
    view.d = (view.d ?? d) + (d - (view.d ?? d)) * Math.min(1, dt * (d < view.d ? 14 : 4)); cam.position.set(look.x + cx * view.d, Math.max(.6, look.y + cy * view.d), look.z + cz * view.d); cam.lookAt(look);
  };
  const others = (dt, t) => {
    for (const f of folk) {
      if (party > 0 && f.party) { f.p.g.position.set(f.party.x, Math.abs(Math.sin(t * 6 + f.party.x)) * .5, f.party.z); f.p.g.rotation.y = f.party.r; BK.pose(f.p, t, 0, false, true); continue; }
      if (f.w != null) { const d = f.p.g.position.distanceTo(pl.pos), go = d > 3 ? 1 : 0; f.w += dt * 1.5 * go / 260; const a = BK.loop(f.w, -5.4), b = BK.loop(f.w + .004, -5.4); f.p.g.position.set(a.x, 0, a.z); f.p.g.rotation.y = go ? Math.atan2(b.x - a.x, b.z - a.z) : angle(f.p.g.rotation.y, Math.atan2(pl.pos.x - a.x, pl.pos.z - a.z), dt * 6); BK.pose(f.p, t * .75, go * .7); }
      else if (f.moved) { f.p.g.position.set(f.x, BK.groundY(f.x, f.z), f.z); f.moved = false; } else BK.pose(f.p, t * .5, .06);
    }
    for (const c of hens) { const dx = c.g.position.x - pl.pos.x, dz = c.g.position.z - pl.pos.z, d = Math.hypot(dx, dz); if (d < 3.5) { c.a = Math.atan2(dx, dz); c.v = 6; c.t = 1; } else if ((c.t -= dt) < 0) { c.t = BK.rnd(1, 4); c.v = Math.random() < .5 ? 0 : .9; c.a += BK.rnd(-1.5, 1.5); } c.g.position.x += Math.sin(c.a) * c.v * dt; c.g.position.z += Math.cos(c.a) * c.v * dt; if (BK.collide(c.g.position, .3)) c.a += 2; c.g.rotation.y = c.a; c.g.position.y = Math.abs(Math.sin(t * 15)) * c.v * .03; }
    marks.forEach((m, i) => { m.m.rotation.y = t * 1.2 + i; m.m.position.y = 3.1 + Math.sin(t * 2 + i) * .16; m.g.visible = !job; });
    gifts.forEach((g, i) => {
      if (!(g.visible = !BK.save.boxes.includes(i))) return; g.rotation.y = t * 1.4; g.children[0].position.y = g.children[1].position.y = Math.sin(t * 2.5 + i) * .13;
      if (!title && !BK.isOpen() && Math.hypot(g.position.x - pl.pos.x, g.position.z - pl.pos.z) < 1.8 && !job) { BK.save.boxes.push(i); BK.save.coins += 15; BK.persist(); BK.hud(); BK.checkGoal(true); BK.sfx('win'); const p = BK.PROVERBS[i]; BK.open([h('p.line', {}, p[0]), h('p', {}, L(p[1], p[2])), h('p.pay', { html: BK.coin + '+15' }), h('div.row', {}, BK.sayBtn(L(p[0] + ' ' + p[1], p[2])), BK.btn(L('Simpan', 'Keep it'), () => BK.close(), 'main'))], { title: L('Kotak peribahasa', 'Proverb box') + ` ${BK.save.boxes.length}/12`, cls: 'small' }); }
    });
    const G = BK.guide; arrow.visible = !!G && !title; if (G) { const dx = G.x - pl.pos.x, dz = G.z - pl.pos.z; arrow.position.set(pl.pos.x, pl.pos.y + (pl.ride ? 3.500 : 3.1) + Math.sin(t * 5) * .08, pl.pos.z); arrow.rotation.y = Math.atan2(dx, dz); if (Math.hypot(dx, dz) < 3.2 && !job) BK.guide = null; }
    if (party > 0) { party -= dt; if (!BK.isOpen() && Math.random() < dt * 1.5) boom(); if (party <= 0) folk.forEach(f => { if (f.party) { f.party = null; f.moved = true; } }); }
    for (let i = sparks.length; i--;) { const s = sparks[i], p = s.m.geometry.attributes.position; s.t += dt; s.v.forEach((v, j) => { v[1] -= 4 * dt; p.setXYZ(j, p.getX(j) + v[0] * dt, p.getY(j) + v[1] * dt, p.getZ(j) + v[2] * dt); }); p.needsUpdate = true; s.m.material.opacity = Math.max(0, 1 - s.t / 1.9); if (s.t > 1.9) { scene.remove(s.m); s.m.geometry.dispose(); s.m.material.dispose(); sparks.splice(i, 1); } }
  };
  const findNear = () => {
    let b = null, bd = 3.4; if (!job && free()) {
      if (goal().party && Math.hypot(pl.pos.x + 28, pl.pos.z - 14) < 6) b = { t: L('Mulakan pesta!', 'Start the party!'), go: startParty };
      else {
        for (const p of BK.PLACES) { const d = Math.hypot(p.px - pl.pos.x, p.pz - pl.pos.z); if (d < bd) { bd = d; b = { t: L(p.a), go: BK['play_' + p.id] }; } }
        for (const f of folk) { const d = f.p.g.position.distanceTo(pl.pos) + .4; if (!f.party && d < Math.min(bd, 2.8) || (f.n === 'Atuk Leman' && !BK.save.met && d < 5)) { bd = d; b = { t: L('Bual dengan ', 'Talk to ') + f.n, go: () => talk(f) }; } }
      }
    }
    near = b; const u = $('#use'); u.hidden = !b; if (b && u.lastElementChild.textContent !== b.t) u.lastElementChild.textContent = b.t;
  };
  const mini = $('#mini').getContext('2d');
  let last = performance.now(), t = 0, slow = 0, frame = 0;
  const step = (dt, draw = true) => {
    t += dt; frame++; const hit = movePlayer(dt, t); if (job && !BK.isOpen()) job.update(dt, hit, t); others(dt, t); moveCam(dt, t); world.update(dt, t, pl.pos);
    if ((hudT -= dt) < 0) { hudT = .1; findNear(); if (!title) BK.miniMap(mini, 240, pl.pos, pl.yaw, BK.guide); }
    if (draw && (!BK.isOpen() || frame % 4 === 0)) R.render(scene, cam);
  };
  const tick = now => {
    const raw = (now - last) / 1000; last = now; step(Math.min(.05, raw));
    // Drop resolution on slow devices so it stays smooth
    if (!BK.isOpen() && raw < .5) { slow = slow * .97 + raw * .03; if (t > 4 && slow > .034 && ratio > .7) { ratio *= .82; R.setPixelRatio(ratio); fit(); slow = .02; if (ratio < 1) R.shadowMap.enabled && (R.shadowMap.type = T.BasicShadowMap); } }
    requestAnimationFrame(tick);
  };

  // ---- Title screen ----
  BK.showTitle = () => { title = true; if (job?.stop) job.stop(); setRide(false); pl.pos.set(-9, 0, 9); pl.v = 0; document.body.classList.add('title'); $('#title').hidden = false; drawTitle(); };
  const drawTitle = () => { $('#modes').replaceChildren(BK.modes(() => { drawTitle(); $('#modes [aria-checked=true]').focus(); })); $('#play').textContent = BK.save.started ? L('Sambung main', 'Continue') : L('Main sekarang', 'Play now'); $('#lang').textContent = L('English', 'Bahasa Melayu'); };
  const begin = () => { BK.audioStart(); BK.sfx('go'); title = false; BK.save.started = true; BK.persist(); document.body.classList.remove('title'); $('#title').hidden = true; pl.yaw = Math.PI; view.yaw = 0; view.d = 6; BK.checkGoal(); };
  $('#play').addEventListener('click', begin); $('#lang').addEventListener('click', () => { BK.save.lang = BK.save.lang === 'en' ? 'bm' : 'en'; BK.persist(); BK.relabel(); drawTitle(); });
  for (const e of document.querySelectorAll('[data-icon]')) e.insertAdjacentHTML('afterbegin', BK.icon(e.dataset.icon));
  if (touch) document.body.classList.add('touch');
  BK._dev = { step, view, folk, get job() { return job; }, get near() { return near; }, get arrived() { return BK.guide; }, use, begin, R };

  BK.relabel(); BK.showTitle();
  document.fonts?.ready.then(() => requestAnimationFrame(tick));
  if ('serviceWorker' in navigator && location.protocol === 'https:' && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
