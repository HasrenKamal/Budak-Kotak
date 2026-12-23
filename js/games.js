// The activities that open in a panel: fishing, fruit stall, batik, keep-up and congkak.
{
  const L = BK.L, h = BK.h, $c = (w, hh, at = {}) => h('canvas', { width: w, height: hh, 'data-play': 1, tabindex: 0, 'data-focus': 1, ...at });
  // Runs fn(dt,t) every frame until the canvas leaves the page
  const loop = (c, fn) => { let last = performance.now(), t = 0; const f = now => { if (!c.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt; fn(dt, t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const rr = (g, x, y, w, hh, r) => { g.beginPath(); g.roundRect(x, y, w, hh, r); };

  // ================= FISHING =================
  BK.drawFish = (g, f, k = 1, wag = 0) => {
    g.save(); g.scale(k, k); const n = f.len * .5, c = f.c, b = f.b;
    const eye = (x, y, r = 4) => { if (f.dark) return; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#16202a'; g.beginPath(); g.arc(x + 1, y, r * .55, 0, 7); g.fill(); };
    g.fillStyle = c;
    if (f.k === 'squid') {
      g.beginPath(); g.ellipse(-4, 0, n * .7, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-n * .85, 0); g.lineTo(-n * .35, -20); g.lineTo(-n * .35, 20); g.fill();
      g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round'; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(n * .5, i * 4); g.quadraticCurveTo(n * .8, i * 9 + wag * 6, n * 1.15, i * 6 - wag * 5); g.stroke(); } eye(n * .45, -3, 5);
    } else if (f.k === 'ray') {
      g.beginPath(); g.moveTo(n * .7, 0); g.quadraticCurveTo(n * .3, -12, -4, -30 - wag * 5); g.quadraticCurveTo(-10, -8, -n * .5, 0); g.quadraticCurveTo(-10, 8, -4, 30 + wag * 5); g.quadraticCurveTo(n * .3, 12, n * .7, 0); g.fill();
      g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(-n * .4, 0); g.quadraticCurveTo(-n * .9, wag * 8, -n * 1.3, -wag * 6); g.stroke(); eye(n * .4, -6, 3.5); eye(n * .4, 6, 3.5);
    } else {
      const H = f.k === 'puff' ? n * .72 : n * .36;
      g.beginPath(); g.moveTo(-n * .7, 0); g.lineTo(-n * 1.15, -H * .8 + wag * 5); g.lineTo(-n * .98, 0); g.lineTo(-n * 1.15, H * .8 + wag * 5); g.fill();
      if (f.k === 'sail') { g.fillStyle = f.dark ? c : '#3f6fd0'; g.beginPath(); g.moveTo(n * .35, -H * .6); g.quadraticCurveTo(n * .1, -H * 2.7, -n * .55, -H * 1.5); g.lineTo(-n * .5, -H * .4); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(n * .75, -3); g.lineTo(n * 1.4, 1); g.lineTo(n * .75, 5); g.fill(); }
      else { g.beginPath(); g.moveTo(n * .2, -H * .7); g.lineTo(-n * .15, -H * 1.45); g.lineTo(-n * .45, -H * .5); g.fill(); }
      g.beginPath(); g.ellipse(0, 0, n * .85, H, 0, 0, 7); g.fill();
      g.save(); g.clip(); g.fillStyle = b; g.beginPath(); g.ellipse(n * .1, H * .85, n * .9, H * .8, 0, 0, 7); g.fill(); if (!f.dark) { g.fillStyle = '#00000022'; for (let i = -3; i < 3; i++) g.fillRect(i * n * .2, -H, n * .06, H * .9); } g.restore();
      if (f.k === 'puff') { g.strokeStyle = c; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i * .393; g.beginPath(); g.moveTo(Math.cos(a) * n * .8, Math.sin(a) * H * .95); g.lineTo(Math.cos(a) * n, Math.sin(a) * H * 1.2); g.stroke(); } }
      if (!f.dark) { g.strokeStyle = '#00000040'; g.lineWidth = 2; g.beginPath(); g.arc(n * .3, 0, H * .7, -1, 1); g.stroke(); } eye(n * .58, -H * .22);
    }
    g.restore();
  };

  const fishStars = () => { const n = Object.keys(BK.save.fish).length; return n >= 8 ? 3 : n >= 4 ? 2 : n ? 1 : 0; };
  const fishing = () => {
    const c = $c(720, 420), g = c.getContext('2d'), msg = h('p.msg', { 'aria-live': 'polite' }), more = h('div.row');
    let st = 'idle', timer = 0, fish, bar = .5, vel = 0, fy = .5, ft = .5, prog = 0, down = false, size = BK.pick(.42, .28, .2), shown = 0;
    const bub = Array.from({ length: 16 }, () => [Math.random() * 720, Math.random() * 420, BK.rnd(2, 6)]);
    const swim = Array.from({ length: 5 }, (_, i) => ({ f: BK.FISH[i], x: Math.random() * 720, y: 130 + i * 52, v: BK.rnd(20, 50) * (i % 2 ? 1 : -1) }));
    const say = (a, b) => msg.textContent = L(a, b);
    const cast = () => { st = 'wait'; timer = BK.rnd(1.2, 3); more.replaceChildren(); say('Tunggu ikan makan umpan…', 'Wait for a bite…'); BK.sfx('drop'); c.focus(); };
    const hook = () => {
      const total = BK.FISH.reduce((n, f) => n + f.w, 0); let r = Math.random() * total; fish = BK.FISH.find(f => (r -= f.w) <= 0) || BK.FISH[0];
      st = 'reel'; prog = .35; bar = fy = ft = .5; vel = 0; BK.sfx('good'); say('Tekan dan lepas untuk ikut ikan!', 'Press and release to stay with the fish!');
    };
    const act = d => { down = d; if (!d) return; if (st === 'idle') cast(); else if (st === 'bite') hook(); };
    const got = () => {
      st = 'got'; const n = BK.save.fish[fish.id] || 0; BK.save.fish[fish.id] = n + 1; BK.reward('fish', fishStars(), fish.rm); BK.sfx('win'); shown = 0;
      msg.textContent = `${n ? '' : L('Spesies baharu! ', 'New species! ')}${L(fish.n)}, +${fish.rm}. ${L(fish.f)}`;
      const s = BK.sayBtn(`${L(fish.n)}. ${L(fish.f)}`); more.replaceChildren(BK.btn(L('Baling lagi', 'Cast again'), cast, 'main'), ...(s ? [s] : []));
    };
    const lost = () => { st = 'idle'; BK.sfx('bad'); say('Terlepas! Ketik air untuk cuba lagi.', 'It got away! Tap the water to try again.'); };
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.focus(); act(true); }); const up = () => act(false); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    say('Ketik air untuk membaling joran.', 'Tap the water to cast your line.');
    BK.open([c, msg, more], { title: L('Memancing di jeti', 'Fishing at the jetty'), cls: 'play', sticky: true, action: act, onClose: q => { removeEventListener('pointerup', up); removeEventListener('pointercancel', up); !q && BK.checkGoal(); } });
    loop(c, (dt, t) => {
      if (st === 'wait' && (timer -= dt) < 0) { st = 'bite'; timer = BK.pick(99, 1.6, .85); BK.sfx('bite'); say('Ikan makan! Ketik sekarang!', 'A bite! Tap now!'); }
      else if (st === 'bite' && (timer -= dt) < 0) lost();
      else if (st === 'reel') {
        const sp = fish.sp * BK.pick(.45, .8, 1.15);
        if (Math.abs(ft - fy) < .03 || Math.random() < dt * .5) ft = BK.rnd(.08, .92); fy += BK.clamp(ft - fy, -sp * dt * .55, sp * dt * .55);
        vel += (down ? -2.3 : 1.9) * dt; vel *= 1 - dt * 1.4; bar += vel * dt; if (bar < size / 2) { bar = size / 2; vel = 0; } if (bar > 1 - size / 2) { bar = 1 - size / 2; vel *= -.3; }
        const on = Math.abs(fy - bar) < size / 2; prog += (on ? BK.pick(.34, .27, .22) : -BK.pick(.03, .14, .2)) * dt; if (BK.save.mode === 0) prog = Math.max(prog, .1);
        if (prog >= 1) got(); else if (prog <= 0) lost();
      }
      const s = g.createLinearGradient(0, 0, 0, 420); s.addColorStop(0, '#5fd0d2'); s.addColorStop(.3, '#1f9bb2'); s.addColorStop(1, '#0a4a68'); g.fillStyle = s; g.fillRect(0, 0, 720, 420);
      g.fillStyle = '#ffffff16'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(90 + i * 150, 0); g.lineTo(150 + i * 150, 0); g.lineTo(60 + i * 150 + Math.sin(t * .5 + i) * 20, 420); g.lineTo(-40 + i * 150, 420); g.fill(); }
      g.fillStyle = '#d9bb7d'; g.beginPath(); g.moveTo(0, 420); for (let x = 0; x <= 720; x += 40) g.lineTo(x, 388 + Math.sin(x * .016) * 10); g.lineTo(720, 420); g.fill();
      for (const [x, col, a] of [[70, '#e8604a', 1], [630, '#f29a3a', .8], [560, '#d65c96', .6]]) { g.strokeStyle = col; g.lineWidth = 11 * a; g.lineCap = 'round'; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(x, 402); g.quadraticCurveTo(x + i * 10, 360, x + i * 20 * a + Math.sin(t + i) * 3, 340 - Math.abs(i) * -10); g.stroke(); } }
      for (const w of swim) { w.x += w.v * dt; if (w.x > 780) w.x = -60; if (w.x < -60) w.x = 780; g.save(); g.globalAlpha = .4; g.translate(w.x, w.y + Math.sin(t + w.y) * 8); g.scale(Math.sign(w.v), 1); BK.drawFish(g, w.f, .7, Math.sin(t * 8)); g.restore(); }
      g.strokeStyle = '#ffffff80'; g.lineWidth = 2; for (const b of bub) { b[1] -= b[2] * 9 * dt; if (b[1] < 0) { b[1] = 420; b[0] = Math.random() * 720; } g.beginPath(); g.arc(b[0] + Math.sin(t + b[1] * .03) * 4, b[1], b[2], 0, 7); g.stroke(); }
      if (st === 'wait' || st === 'bite') { const y = st === 'bite' ? 230 + Math.sin(t * 30) * 9 : 215 + Math.sin(t * 2) * 6; g.strokeStyle = '#fff'; g.lineWidth = 2.500; g.beginPath(); g.moveTo(360, 0); g.lineTo(360, y); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(351, y, 9, 0, 3.5); g.stroke(); if (st === 'bite') { g.save(); g.translate(395, y + 14); g.scale(-1, 1); BK.drawFish(g, { ...BK.FISH[0], c: '#083a52', b: '#083a52', dark: 1 }, 1.100, Math.sin(t * 20)); g.restore(); g.fillStyle = '#fff'; g.font = '800 90px Grandstander,sans-serif'; g.textAlign = 'center'; g.fillText('!', 450, y - 20); } }
      if (st === 'reel') {
        const X = 300, W = 120, Y = 20, H = 380; g.fillStyle = '#04263680'; rr(g, X, Y, W, H, 26); g.fill();
        const on = Math.abs(fy - bar) < size / 2; g.fillStyle = on ? '#8fe05a' : '#f7d35c'; g.globalAlpha = .85; rr(g, X + 8, Y + bar * H - size * H / 2 + 4, W - 16, size * H - 8, 20); g.fill(); g.globalAlpha = 1;
        g.save(); g.translate(X + W / 2, Y + 24 + fy * (H - 48)); BK.drawFish(g, { ...fish, c: '#0b2b3a', b: '#0b2b3a', dark: 1 }, 62 / fish.len, Math.sin(t * 14)); g.restore();
        g.fillStyle = '#04263680'; rr(g, X + W + 16, Y, 24, H, 12); g.fill(); g.fillStyle = '#d8263d'; const p = H * BK.clamp(prog, .04, 1); rr(g, X + W + 16, Y + H - p, 24, p, 12); g.fill();
      }
      if (st === 'got') { shown = Math.min(1, shown + dt * 3); g.fillStyle = '#ffffff30'; g.beginPath(); g.arc(360, 200, 165 * shown, 0, 7); g.fill(); g.save(); g.translate(360, 200); BK.drawFish(g, fish, 270 / fish.len * shown, Math.sin(t * 6)); g.restore(); }
    });
  };
  BK.play_fish = () => BK.intro(L('Memancing', 'Fishing'), [L('Ketik air untuk membaling joran.', 'Tap the water to cast.'), L('Bila ikan makan, ketik cepat.', 'When a fish bites, tap quickly.'), L('Tekan untuk naik, lepas untuk turun. Kekalkan ikan dalam kotak hijau.', 'Press to rise, release to sink. Keep the fish inside the green box.')], fishing);

  // ================= FRUIT STALL: adding up and giving change =================
  const FR = [
    { n: ['pisang', 'banana'], rm: [100, 200, 180], s: '<path d="M10 14c2 22 20 34 42 26 3-1 3-5 0-6C36 34 24 26 18 12c-2-3-8-2-8 2z" fill="#f5c722"/><path d="M12 9l5-1 2 6-7 1z" fill="#6b4526"/>' },
    { n: ['tembikai', 'watermelon'], rm: [300, 400, 450], s: '<path d="M4 22h56a28 28 0 0 1-56 0z" fill="#2f8f3c"/><path d="M9 22h46a23 23 0 0 1-46 0z" fill="#fff"/><path d="M12 22h40a20 20 0 0 1-40 0z" fill="#e8442f"/><g fill="#2a1a12"><circle cx="24" cy="29" r="2"/><circle cx="33" cy="34" r="2"/><circle cx="41" cy="28" r="2"/></g>' },
    { n: ['manggis', 'mangosteen'], rm: [200, 300, 270], s: '<circle cx="32" cy="36" r="21" fill="#6b2f63"/><path d="M32 22c-8 0-15-3-15-7 6-3 11-2 15 1 4-3 9-4 15-1 0 4-7 7-15 7z" fill="#58a032"/><path d="M30 8h4v10h-4z" fill="#6b4526"/><path d="M20 32a14 14 0 0 1 7-9" stroke="#a968a0" stroke-width="4" fill="none" stroke-linecap="round"/>' },
    { n: ['betik', 'papaya'], rm: [200, 500, 390], s: '<path d="M32 5c9 8 20 20 17 36-2 11-10 17-17 17s-15-6-17-17C12 25 23 13 32 5z" fill="#f0882d"/><path d="M32 22c5 5 8 10 7 18-1 5-4 8-7 8s-6-3-7-8c-1-8 2-13 7-18z" fill="#c55a16"/><g fill="#2a1a12"><circle cx="30" cy="34" r="2.500"/><circle cx="35" cy="39" r="2.500"/><circle cx="30" cy="43" r="2.500"/></g>' },
    { n: ['rambutan', 'rambutan'], rm: [100, 300, 220], s: '<g stroke="#58a032" stroke-width="3" stroke-linecap="round">' + Array.from({ length: 16 }, (_, i) => `<path d="M${32 + Math.cos(i * .393) * 18} ${34 + Math.sin(i * .393) * 18}L${32 + Math.cos(i * .393 + .2) * 27} ${34 + Math.sin(i * .393 + .2) * 27}"/>`).join('') + '</g><circle cx="32" cy="34" r="20" fill="#d8263d"/><circle cx="25" cy="27" r="5" fill="#f07a72"/>' },
  ];
  const rm = v => 'RM' + (v % 100 ? (v / 100).toFixed(2) : v / 100);
  const stall = () => {
    const N = 5, m = BK.save.mode; let q = 0, right = 0; const t0 = Date.now(), who = [['Kak Yah', '#e79db4'], ['Uncle Raju', '#f3cf6a'], ['Mei Ling', '#7fc4c9'], ['Pak Mat', '#a8cf8e'], ['Cikgu Aina', '#c9a0d4']];
    const next = () => {
      if (q === N) { const s = right >= 5 ? 3 : right >= 3 ? 2 : 1, quick = m === 2 && Date.now() - t0 < 90000 ? 15 : 0; return BK.result('stall', s, 6 + right * BK.pick(3, 5, 8) + quick, L(`${right} daripada ${N} pelanggan betul pada kali pertama.`, `${right} of ${N} customers right first time.`), stall); }
      const kinds = [...FR].sort(() => Math.random() - .5).slice(0, m === 0 ? BK.int(1, 2) : m === 1 ? 2 : 3).map(f => ({ f, k: BK.int(1, m === 0 ? 2 : 3) }));
      const total = kinds.reduce((s, o) => s + o.f.rm[m] * o.k, 0), pays = [500, 1000, 2000, 5000].find(v => v > total && Math.random() < .8) || (total < 5000 ? 5000 : 10000), change = pays - total; let first = true;
      const msg = h('p.msg', { 'aria-live': 'polite' });
      const ask = m === 0 ? L('Berapa jumlahnya?', 'How much altogether?') : L(`Bayar ${rm(pays)}. Berapa bakinya?`, `Pays ${rm(pays)}. How much change?`);
      const ok = () => { if (first) right++; q++; BK.sfx('coin'); msg.className = 'msg ok'; msg.textContent = m === 0 ? L(`Betul! ${rm(total)}. Terima kasih!`, `Correct! ${rm(total)}. Thank you!`) : L(`Betul! ${rm(pays)} − ${rm(total)} = ${rm(change)}`, `Correct! ${rm(pays)} − ${rm(total)} = ${rm(change)}`); work.inert = true; setTimeout(() => msg.isConnected && next(), 1500); };
      const no = v => { first = false; BK.sfx('bad'); msg.className = 'msg'; msg.textContent = m === 0 ? L('Belum tepat. Cuba kira satu-satu.', 'Not quite. Try counting them one by one.') : v < change ? L('Masih kurang.', 'Not enough yet.') : L('Terlebih!', 'Too much!'); };
      const work = h('div.work');
      if (m === 0) {
        const o = new Set([total]); while (o.size < 3) o.add(Math.max(100, total + BK.any([-300, -200, -100, 100, 200, 300])));
        work.append(h('div.choices', {}, [...o].sort((a, b) => a - b).map(v => BK.btn(rm(v), () => v === total ? ok() : no(v)))));
      } else {
        let sum = 0, stack = []; const tray = h('output.tray'); const show = () => { tray.replaceChildren(h('b', {}, rm(sum)), ...stack.map(v => h(v >= 100 ? 'i.note' : 'i.sen', { 'data-v': v }, v >= 100 ? v / 100 : v))); };
        const cash = (m === 1 ? [100, 500, 1000, 2000] : [10, 20, 50, 100, 500, 1000, 2000]);
        work.append(tray, h('div.cash', {}, cash.map(v => h(v >= 100 ? 'button.note' : 'button.sen', { type: 'button', 'data-v': v, onclick: () => { sum += v; stack.push(v); BK.sfx('drop'); show(); } }, v >= 100 ? 'RM' + v / 100 : v + ' sen'))),
          h('div.row', {}, BK.btn(L('Undur', 'Undo'), () => { if (stack.length) { sum -= stack.pop(); show(); } }), BK.btn(L('Beri baki', 'Give change'), () => sum === change ? ok() : no(sum), 'main'))); show();
      }
      const w = who[q];
      BK.open([h('div.stallbar', {}, h('i.face', { style: `--c:${w[1]}` }), h('p', {}, h('strong', {}, w[0]), ' ', L('mahu:', 'would like:')), h('small', {}, `${q + 1}/${N}`)),
        h('div.basket', {}, kinds.map(o => h('figure', {}, h('div', { html: `<svg viewBox="0 0 64 62">${o.f.s}</svg>`.repeat(o.k) }), h('figcaption', {}, `${o.k} ${L(o.f.n)} × ${rm(o.f.rm[m])}`)))),
        m === 1 && h('p.sum', {}, L('Jumlah: ', 'Total: ') + rm(total)), h('h3.ask', {}, ask), work, msg], { title: L('Gerai Kira Duit', 'Fruit Stall'), cls: 'play', sticky: true });
    };
    next();
  };
  BK.play_stall = () => BK.intro(L('Gerai Kira Duit', 'Fruit Stall'), BK.save.mode === 0 ? [L('Lihat buah yang pelanggan mahu.', 'Look at the fruit the customer wants.'), L('Kira harganya dan pilih jawapan.', 'Add up the price and pick the answer.')] : [L('Pelanggan akan membayar lebih.', 'The customer pays with a bigger note.'), L('Ketik wang untuk memberi baki yang tepat.', 'Tap notes and coins to give the exact change.')], stall);

  // ================= BATIK: tap to colour, wear it on your shirt =================
  const pt = (cx, cy, a, r) => [(cx + Math.cos(a) * r).toFixed(1), (cy + Math.sin(a) * r).toFixed(1)].join(' ');
  const petal = (cx, cy, a, l, w) => `M${cx} ${cy}Q${pt(cx, cy, a - w, l * .85)} ${pt(cx, cy, a, l)}Q${pt(cx, cy, a + w, l * .85)} ${cx} ${cy}Z`;
  const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const R = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // Every region: [path, group]. Regions in a group are coloured together when "match" is on.
  const DESIGNS = [
    { n: ['Bunga raya', 'Hibiscus'], r: [['M0 0H200V200H0Z', 0], ...[[0, 0, .785], [200, 0, 2.356], [200, 200, 3.927], [0, 200, 5.498]].flatMap(([x, y, a]) => [[petal(x, y, a - .5, 72, .5), 1], [petal(x, y, a + .5, 72, .5), 1], [petal(x, y, a, 58, .42), 2]]), [dot(100, 100, 84), 3], ...R(5, i => [petal(100, 100, i * 1.257 - .94, 80, .4), 4]), ...R(5, i => [petal(100, 100, i * 1.257 - 1.571, 82, .85), 5]), ...R(5, i => [petal(100, 100, i * 1.257 - 1.571, 50, .5), 6]), [dot(100, 100, 13), 7]] },
    { n: ['Wau bulan', 'Moon kite'], r: [['M0 0H200V200H0Z', 0], ...[[22, 24], [178, 24], [22, 176], [178, 176]].flatMap(([x, y]) => [...R(6, i => [petal(x, y, i * 1.047, 19, .6), 1]), [dot(x, y, 6), 2]]), ['M10 92Q50 38 100 62Q150 38 190 92Q140 82 100 104Q60 82 10 92Z', 3], [petal(96, 80, 3.2, 62, .2), 4], [petal(104, 80, -.06, 62, .2), 4], ['M40 128Q100 214 160 128Q166 194 100 197Q34 194 40 128Z', 5], [dot(70, 175, 8), 6], [dot(100, 185, 8), 6], [dot(130, 175, 8), 6], ['M100 34Q118 100 107 170H93Q82 100 100 34Z', 7], [dot(100, 34, 13), 2], ['M100 88L112 108L100 128L88 108Z', 4]] },
    { n: ['Pucuk rebung', 'Bamboo shoots'], r: [['M0 0H200V200H0Z', 0], ['M0 0H200V12H0Z', 1], ['M0 188H200V200H0Z', 1], ...R(5, i => [`M${i * 40} 12h40l-20 62Z`, 2]), ...R(5, i => [`M${i * 40 + 10} 12h20l-10 36Z`, 3]), ...R(5, i => [`M${i * 40} 188h40l-20-62Z`, 2]), ...R(5, i => [`M${i * 40 + 10} 188h20l-10-36Z`, 3]), ...R(5, i => [`M${i * 40 + 20} 78l16 22l-16 22l-16-22Z`, 4]), ...R(5, i => [dot(i * 40 + 20, 100, 7), 5]), ...R(4, i => [dot(i * 40 + 40, 78, 8), 6]), ...R(4, i => [dot(i * 40 + 40, 122, 8), 6])] },
  ];
  BK.batikDraw = (g, d, fill, size) => { g.save(); g.scale(size / 200, size / 200); g.lineJoin = 'round'; DESIGNS[d].r.forEach(([p], i) => { const q = new Path2D(p); g.fillStyle = fill[i] || '#fffaf0'; g.fill(q); g.strokeStyle = '#3b2417'; g.lineWidth = 1.800; g.stroke(q); g.strokeStyle = '#fff2d0'; g.lineWidth = .7; g.stroke(q); }); g.restore(); };
  BK.batikCanvas = (s, size) => { const c = document.createElement('canvas'); c.width = c.height = size; BK.batikDraw(c.getContext('2d'), s.d, s.fill, size); return c; };
  const DYES = [['#d8263d', 'Merah', 'Red'], ['#f2711c', 'Jingga', 'Orange'], ['#f7c531', 'Kuning', 'Yellow'], ['#3f9b46', 'Hijau', 'Green'], ['#0f8f8b', 'Firus', 'Teal'], ['#1c5fae', 'Biru', 'Blue'], ['#6d2f86', 'Ungu', 'Purple'], ['#ee7fae', 'Merah jambu', 'Pink'], ['#7b4a21', 'Perang', 'Brown'], ['#1f2a30', 'Hitam', 'Black']];
  const paint = d => {
    const reg = DESIGNS[d].r, c = $c(640, 640, { 'aria-label': L(DESIGNS[d].n) }), g = c.getContext('2d'), msg = h('p.msg'); let fill = [...(BK.save.batik[d] || [])], dye = 0, match = true, hist = [];
    const left = () => reg.filter((_, i) => !fill[i]).length, draw = () => { BK.batikDraw(g, d, fill, 640); const n = left(); done.disabled = n > reg.length * .3; msg.textContent = n ? L(`${n} bahagian belum diwarna`, `${n} parts not coloured yet`) : L('Cantik! Batik siap untuk dipakai.', 'Beautiful! Your batik is ready to wear.'); };
    const pots = h('div.dyes', { role: 'radiogroup' }, DYES.map(([v, a, b], i) => h('button', { type: 'button', role: 'radio', 'aria-label': L(a, b), 'aria-checked': i === dye, style: `--c:${v}`, onclick: e => { dye = i; [...pots.children].forEach((x, j) => x.setAttribute('aria-checked', j === i)); BK.sfx('tap'); } })));
    const mt = h('button.switch', { type: 'button', role: 'switch', 'aria-checked': true, onclick: () => { match = !match; mt.setAttribute('aria-checked', match); } }, L('Warna sepadan', 'Match petals'), h('i'));
    const done = BK.btn(L('Pakai batik ini', 'Wear this batik'), () => {
      BK.save.batik[d] = fill; BK.save.shirt = { d, fill }; BK.player.redress(); const n = Object.values(BK.save.batik).filter(Boolean).length;
      BK.result('batik', Math.min(3, n), 25, L('Baju batik baharu! Siapkan ketiga-tiga corak untuk tiga bintang.', 'A new batik shirt! Finish all three patterns for three stars.'), BK.play_batik);
    }, 'main');
    c.addEventListener('pointerdown', e => {
      const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 200, y = (e.clientY - b.top) / b.height * 200; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let i = reg.length - 1; while (i > 0 && !g.isPointInPath(new Path2D(reg[i][0]), x, y)) i--; g.restore();
      hist.push([...fill]); reg.forEach((r, j) => { if (j === i || (match && r[1] === reg[i][1])) fill[j] = DYES[dye][0]; }); BK.sfx('drop'); draw();
    });
    BK.open([h('div.batik', {}, c, h('div', {}, pots, mt, h('div.row', {}, BK.btn(L('Undur', 'Undo'), () => { if (hist.length) { fill = hist.pop(); draw(); } }), BK.btn(L('Kosongkan', 'Clear'), () => { hist.push([...fill]); fill = []; draw(); })), msg, done))], { title: L(DESIGNS[d].n), cls: 'wide', sticky: true, onClose: q => !q && BK.checkGoal() }); draw();
  };
  BK.play_batik = () => BK.open([h('p', {}, L('Pilih corak. Ketik setiap bahagian untuk mewarna, kemudian pakai sebagai baju.', 'Pick a pattern. Tap each part to colour it, then wear it as your shirt.')), h('div.patterns', {}, DESIGNS.map((D, d) => { const c = h('canvas', { width: 300, height: 300 }); BK.batikDraw(c.getContext('2d'), d, BK.save.batik[d] || D.r.map((r, i) => ['#0f8f8b', '#f7c531', '#ee7fae', '#0b5d5e', '#3f9b46', '#d8263d', '#f7c531', '#f2711c'][(r[1] + d * 3) % 8]), 300); return h('button', { type: 'button', onclick: () => paint(d) }, c, h('strong', {}, L(D.n))); }))], { title: L('Rumah Batik', 'Batik House'), cls: 'wide' });

  // ================= SEPAK RAGA: one-button keep-up =================
  const raga = () => {
    const c = $c(720, 440), g = c.getContext('2d'), msg = h('p.msg', { 'aria-live': 'polite' }); let score = 0, lives = BK.pick(5, 3, 3), y = 90, v = 0, on = false, kick = 0, flash = 0, word = '', spin = 0, x = 400;
    const FOOT = 318, zone = BK.pick(74, 48, 34), G = () => BK.pick(430, 620, 760) + Math.min(score, 40) * BK.pick(4, 11, 16);
    const end = () => { on = false; const s = score >= 25 ? 3 : score >= 12 ? 2 : 1, best = Math.max(BK.save.best.raga || 0, score); BK.save.best.raga = best; setTimeout(() => c.isConnected && BK.result('raga', s, 4 + score, L(`${score} timang. Rekod: ${best}.`, `${score} kicks. Best: ${best}.`), raga), 700); };
    const hit = d => {
      if (!d || lives < 1) return; if (!on) { on = true; y = 90; v = 0; msg.textContent = L('Ketik bila bola masuk bulatan!', 'Tap when the ball is in the ring!'); return; }
      kick = 1; const e = Math.abs(y - FOOT); if (v > -40 && e < zone) { const top = e < zone * .35; score += top ? 2 : 1; v = -Math.sqrt(2 * G() * BK.rnd(150, 245)); word = top ? L('Tepat!', 'Perfect!') : L('Bagus', 'Good'); flash = 1; BK.sfx('kick'); }
    };
    c.addEventListener('pointerdown', e => { e.preventDefault(); c.focus(); hit(true); }); msg.textContent = L('Ketik untuk mula.', 'Tap to begin.');
    BK.open([c, msg], { title: L('Sepak Raga', 'Keep-up'), cls: 'play', sticky: true, action: hit });
    loop(c, (dt, t) => {
      if (on) { v += G() * dt; y += v * dt; spin += dt * 5; if (y > 372) { lives--; BK.sfx('bad'); word = L('Alamak!', 'Oh no!'); flash = 1; y = 90; v = 0; if (lives < 1) end(); } }
      kick = Math.max(0, kick - dt * 4); flash = Math.max(0, flash - dt * 1.500);
      const s = g.createLinearGradient(0, 0, 0, 330); s.addColorStop(0, '#2f9bdc'); s.addColorStop(1, '#c5ecf2'); g.fillStyle = s; g.fillRect(0, 0, 720, 440);
      g.fillStyle = '#6fa98a'; g.beginPath(); g.moveTo(0, 330); g.quadraticCurveTo(140, 190, 300, 300); g.quadraticCurveTo(480, 170, 720, 300); g.lineTo(720, 440); g.lineTo(0, 440); g.fill();
      for (const [px, k] of [[70, 1], [650, 1.200]]) { g.strokeStyle = '#7d5a39'; g.lineWidth = 11 * k; g.beginPath(); g.moveTo(px, 350); g.quadraticCurveTo(px + 6, 250, px + 18, 350 - 190 * k); g.stroke(); g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = Math.PI + i * .523; g.strokeStyle = i % 2 ? '#3b8433' : '#4c9a3a'; g.lineWidth = 13 * k; g.beginPath(); g.moveTo(px + 18, 350 - 190 * k); g.quadraticCurveTo(px + 18 + Math.cos(a) * 42, 350 - 190 * k + Math.sin(a) * 42, px + 18 + Math.cos(a) * 76, 350 - 190 * k + Math.sin(a) * 44 + 28); g.stroke(); } }
      g.fillStyle = '#79b64c'; g.fillRect(0, 340, 720, 100); g.fillStyle = '#8fcb55'; for (let i = 0; i < 6; i++) g.fillRect(i * 130, 340, 65, 100); g.fillStyle = '#00000025'; g.beginPath(); g.ellipse(330, 392, 80, 13, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 392, 24 - (392 - y) * .03, 6, 0, 0, 7); g.fill();
      // kid, side-on
      const bob = Math.sin(t * 4) * 2; g.save(); g.translate(318, 262 + bob);
      g.fillStyle = '#24476b'; g.fillRect(-24, 62, 20, 60 - bob); g.fillStyle = '#2b2f38'; g.fillRect(-26, 120 - bob, 30, 11);
      g.save(); g.translate(14, 64); g.rotate(-kick * 1.150 - .25); g.fillStyle = '#24476b'; g.fillRect(-10, 0, 20, 52); g.fillStyle = '#2b2f38'; g.fillRect(-11, 50, 34, 12); g.restore();
      g.drawImage(shirt, -32, 8, 62, 60); g.fillStyle = '#c98a5c'; g.save(); g.translate(-24, 16); g.rotate(.7 + kick * .5); g.fillRect(-7, 0, 14, 44); g.restore(); g.save(); g.translate(24, 16); g.rotate(-.8 - kick * .5); g.fillRect(-7, 0, 14, 44); g.restore();
      const kraft = BK.item(BK.save.wear.box).c; g.fillStyle = kraft; g.fillRect(-46, -74, 92, 82); g.fillStyle = '#00000020'; g.fillRect(-46, -74, 18, 82); g.fillStyle = '#f3dfb4'; g.fillRect(-8, -74, 20, 18); g.fillStyle = kraft; g.beginPath(); g.moveTo(-46, -74); g.lineTo(-68, -88); g.lineTo(-20, -74); g.moveTo(46, -74); g.lineTo(70, -88); g.lineTo(20, -74); g.fill();
      const ey = BK.clamp((y - 200) * .02, -5, 5); g.fillStyle = '#2a1a12'; for (const ex of [-6, 28]) { g.beginPath(); g.ellipse(ex, -36 + ey, 7, 10, 0, 0, 7); g.fill(); } g.strokeStyle = '#2a1a12'; g.lineWidth = 4; g.beginPath(); g.arc(11, -20, 11, .3, 2.800); g.stroke(); g.restore();
      // ring and ball
      const near = Math.abs(y - FOOT) < zone && v > -40 && on; g.strokeStyle = near ? '#fff' : '#ffffff90'; g.lineWidth = near ? 8 : 5; g.setLineDash(near ? [] : [12, 9]); g.beginPath(); g.arc(x, FOOT, zone, 0, 7); g.stroke(); g.setLineDash([]);
      g.save(); g.translate(x, y); g.rotate(spin); g.fillStyle = '#e8b04a'; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); g.clip(); g.strokeStyle = '#8d5c1f'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.rotate(1.047); for (const o of [-6, 2]) { g.beginPath(); g.arc(0, o - 30, 34, 0, 7); g.stroke(); } } g.restore();
      g.fillStyle = '#12343f'; g.font = '800 64px Grandstander,sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(score, 26, 74); g.fillStyle = '#d8263d'; for (let i = 0; i < lives; i++) { const hx = 690 - i * 34; g.beginPath(); g.moveTo(hx, 54); g.bezierCurveTo(hx - 28, 34, hx - 12, 14, hx, 30); g.bezierCurveTo(hx + 12, 14, hx + 28, 34, hx, 54); g.fill(); }
      if (flash > 0) { g.globalAlpha = Math.min(1, flash * 1.500); g.fillStyle = '#12343f'; g.font = '800 46px Grandstander,sans-serif'; g.textAlign = 'center'; g.fillText(word, 545, 210 - (1 - flash) * 24); g.globalAlpha = 1; }
    });
    const shirt = document.createElement('canvas'); shirt.width = shirt.height = 128; const sg = shirt.getContext('2d'); if (BK.save.shirt) BK.batikDraw(sg, BK.save.shirt.d, BK.save.shirt.fill, 128); else { sg.fillStyle = '#d8263d'; sg.fillRect(0, 0, 128, 128); }
  };
  BK.play_raga = () => BK.intro(L('Sepak Raga', 'Keep-up'), [L('Bola rotan akan jatuh.', 'The rattan ball falls towards your foot.'), L('Ketik bila bola masuk bulatan.', 'Tap when it is inside the ring.'), L('Tepat di tengah dapat dua mata.', 'Dead centre scores two.')], raga);

  // ================= CONGKAK: against Atuk, or two people on one device =================
  // Board: 0..n-1 south houses, n south store, n+1..2n north houses, 2n+1 north store.
  const sow = (b0, n, from, who) => {
    const b = [...b0], mine = who ? 2 * n + 1 : n, skip = who ? n : 2 * n + 1, L_ = b.length, path = []; let i = from, hand = b[i]; b[i] = 0; path.push([[...b], i, hand]);
    for (let guard = 0; guard < 900; guard++) {
      do i = (i + 1) % L_; while (i === skip); b[i]++; hand--; path.push([[...b], i, hand]); if (hand) continue;
      if (i === mine) return { b, path, again: true };
      if (b[i] > 1) { hand = b[i]; b[i] = 0; path.push([[...b], i, hand]); continue; }
      const own = who ? i > n : i < n; if (own) { const o = 2 * n - i; if (b[o]) { const got = b[o] + 1; b[o] = 0; b[i] = 0; b[mine] += got; path.push([[...b], mine, 0]); return { b, path, got }; } } return { b, path };
    }
    return { b, path };
  };
  const moves = (b, n, who) => R(n, i => who ? n + 1 + i : i).filter(i => b[i]);
  BK._congkak = { sow, moves };
  const congkak = two => {
    const n = BK.pick(5, 7, 7), k = BK.pick(4, 5, 7); let b = R(2 * n + 2, i => i === n || i === 2 * n + 1 ? 0 : k), turn = 0, busy = false, sel = null;
    const who = [two ? L('Pemain 1', 'Player 1') : L('Awak', 'You'), two ? L('Pemain 2', 'Player 2') : 'Atuk'], msg = h('p.msg', { 'aria-live': 'polite' }), board = h('div.congkak', { style: `--n:${n}` });
    const seeds = c => h('span.seeds', {}, R(Math.min(c, 14), i => { const a = i * 2.4, r = 6.500 * Math.sqrt(i) + (i ? 2 : 0); return h('i', { style: `left:calc(50% + ${Math.cos(a) * r * 1.150}%);top:calc(50% + ${Math.sin(a) * r * 1.150}%)` }); }));
    const cell = (i, cls) => { const can = !busy && b[i] && (turn ? i > n && i < 2 * n + 1 : i < n) && (two || !turn); return h(cls ? 'div.' + cls : 'button', { type: cls ? null : 'button', class: (cls || '') + (sel === i ? ' now' : '') + (can ? ' can' : ''), disabled: cls || can ? null : '', 'aria-label': `${b[i]}`, onclick: cls ? () => {} : () => play(i) }, seeds(b[i]), h('b', {}, b[i])); };
    const draw = () => board.replaceChildren(cell(2 * n + 1, 'store'), h('div.houses', {}, R(n, i => cell(2 * n - i)), R(n, i => cell(i))), cell(n, 'store'));
    const say = () => msg.textContent = turn && !two ? L('Atuk sedang berfikir…', 'Atuk is thinking…') : L(`Giliran ${who[turn]}: pilih satu kampung yang menyala.`, `${who[turn]}: pick one of the glowing houses.`);
    const next = again => {
      if (!moves(b, n, turn).length) { if (!moves(b, n, 1 - turn).length) return over(); turn = 1 - turn; again = false; }
      busy = turn && !two; draw(); say(); if (again) msg.textContent = L('Masuk rumah sendiri. Jalan lagi! ', 'Landed in the store. Go again! ') + msg.textContent;
      if (busy) setTimeout(() => board.isConnected && play(think(), true), 900);
    };
    const think = () => { const o = moves(b, n, 1); if (Math.random() < BK.pick(.8, .3, 0)) return BK.any(o); const val = (b, d) => Math.max(...moves(b, n, 1).map(i => { const r = sow(b, n, i, 1); return r.b[2 * n + 1] - r.b[n] + (r.again && d && moves(r.b, n, 1).length ? 2 : 0); })); let top = -1e9, best = o[0]; for (const i of o) { const r = sow(b, n, i, 1); let v = r.b[2 * n + 1] - r.b[n]; if (r.again && moves(r.b, n, 1).length) v = val(r.b, 1) + 1; else if (BK.save.mode === 2) v -= Math.max(0, ...moves(r.b, n, 0).map(j => sow(r.b, n, j, 0).b[n] - r.b[n])) * .7; if (v > top) { top = v; best = i; } } return best; };
    const play = async (i, ai) => {
      if (busy && !ai) return; busy = true; const r = sow(b, n, i, turn), wait = Math.max(45, Math.min(210, 4200 / r.path.length));
      for (const [s, at] of r.path) { b = s; sel = at; draw(); BK.sfx('drop'); await new Promise(f => setTimeout(f, wait)); if (!board.isConnected) return; }
      sel = null; b = r.b; if (r.got) BK.toast(L(`Tembak! ${r.got} guli`, `Capture! ${r.got} marbles`)); if (!r.again) turn = 1 - turn; busy = false; next(r.again);
    };
    const over = () => {
      const [a, z] = [b[n], b[2 * n + 1]]; busy = true; draw(); const s = two ? 2 : a > z ? (BK.save.mode === 2 || a - z >= 10 ? 3 : 2) : 1;
      BK.result('congkak', s, two ? 15 : a > z ? BK.pick(15, 25, 45) : 8, `${who[0]} ${a}, ${who[1]} ${z}. ` + (a === z ? L('Seri!', "It's a draw!") : L(`${who[a > z ? 0 : 1]} menang!`, `${who[a > z ? 0 : 1]} won!`)), () => congkak(two));
    };
    BK.open([h('p.name', {}, who[1]), board, h('p.name', {}, who[0]), msg], { title: 'Congkak', cls: 'wide', sticky: true }); next();
  };
  BK.play_congkak = () => { BK.intro('Congkak', [L('Pilih satu kampung. Guli ditabur satu demi satu.', 'Pick a house. Its marbles are sown one by one.'), L('Habis di rumah sendiri? Jalan lagi. Habis di lubang berisi? Kutip dan sambung.', 'End in your store? Go again. End in a filled house? Scoop it up and keep going.'), L('Habis di lubang kosong sendiri? Tembak guli di depannya.', "End in your own empty house? Capture the marbles opposite."), L('Paling banyak guli, menang!', 'Most marbles wins!')], () => congkak(false)); const r = BK.$('.panel .row'); r.replaceChildren(BK.btn(L('2 orang', '2 players'), () => congkak(true)), BK.btn(L('Lawan Atuk', 'Play Atuk'), () => congkak(false), 'main')); };
}
