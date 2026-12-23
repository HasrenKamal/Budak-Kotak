// HTML helpers, panels, heads-up display, map, shop and album.
{
  const L = BK.L, $ = s => document.querySelector(s);
  BK.$ = $;
  // h('div.cls', {onclick}, 'text' | node | [nodes])
  BK.h = (tag, at = {}, ...kids) => {
    const [t, ...c] = tag.split('.'), e = document.createElement(t || 'div'); if (c.length) e.className = c.join(' ');
    for (const k in at) k.startsWith('on') ? e.addEventListener(k.slice(2), at[k]) : k === 'html' ? e.innerHTML = at[k] : at[k] != null && e.setAttribute(k, at[k]);
    e.append(...kids.flat().filter(k => k != null && k !== false)); return e;
  };
  const h = BK.h;
  const P = {
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15', book: 'M4 5a3 3 0 0 1 3-2h13v16H7a3 3 0 0 0-3 2zM4 5v16M9 8h7M9 12h5', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
    bike: 'M6 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM18 13a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM6 17l4-8h6l2 8M10 9l3 8h-7M9 6h3M16 9V6h3', jump: 'M12 20V5M5 11l7-7 7 7', x: 'M5 5l14 14M19 5L5 19', say: 'M4 9v6h4l6 5V4L8 9zM17 8a6 6 0 0 1 0 8M20 5a10 10 0 0 1 0 14',
    undo: 'M4 9h11a5 5 0 0 1 0 10H8M4 9l5-5M4 9l5 5', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', check: 'M4 13l5 5L20 6',
  };
  BK.icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const starPath = 'M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7L12 17.600l-6.400 3.600 1.600-7L1.800 9.400 9 8.600z';
  BK.stars = (n, of = 3) => { const s = h('span.stars', { role: 'img', 'aria-label': `${n}/${of}` }); s.innerHTML = Array.from({ length: of }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}" style="--i:${i}"><path d="${starPath}"/></svg>`).join(''); return s; };
  BK.coin = '<i class="coin"></i>';
  BK.btn = (text, fn, cls = '') => h('button.btn' + (cls && '.' + cls), { type: 'button', onclick: () => { BK.sfx('tap'); fn(); } }, text);
  BK.sayBtn = text => BK.canSpeak() ? h('button.say', { type: 'button', 'aria-label': L('Bacakan', 'Read aloud'), html: BK.icon('say'), onclick: () => BK.speak(text) }) : null;

  // ---- Panels. Only one is open at a time. ----
  let cur = null; const back = $('#back');
  BK.isOpen = () => !!cur;
  // opt: {title, cls, onClose, action(key) for Space/Enter, locked}
  BK.open = (body, opt = {}) => {
    BK.close(true);
    const p = h('section.panel' + (opt.cls ? '.' + opt.cls : ''), { role: 'dialog', 'aria-modal': 'true', 'aria-label': opt.title || 'Budak Kotak' },
      opt.title && h('header', {}, h('h2', {}, opt.title), !opt.locked && h('button.x', { type: 'button', 'aria-label': L('Tutup', 'Close'), html: BK.icon('x'), onclick: () => BK.close() })),
      h('div.body', {}, body));
    cur = { p, opt }; back.replaceChildren(p); back.hidden = false; document.body.classList.add('modal');
    (p.querySelector('[data-focus]') || p.querySelector('.btn') || p.querySelector('button'))?.focus({ preventScroll: true });
    return p;
  };
  BK.close = quiet => { if (!cur) return; const c = cur; cur = null; back.hidden = true; back.replaceChildren(); document.body.classList.remove('modal'); window.speechSynthesis?.cancel(); c.opt.onClose?.(quiet); };
  BK.panelKey = e => {
    if (!cur) return false;
    if (e.key === 'Escape' && !cur.opt.locked) { BK.close(); return true; }
    if (cur.opt.action && (e.code === 'Space' || e.code === 'Enter')) { if (e.target.closest?.('button') && !e.target.closest('[data-play]')) return true; if (e.type === 'keydown' ? !e.repeat : true) cur.opt.action(e.type === 'keydown'); e.preventDefault(); }
    return true;
  };
  back.addEventListener('pointerdown', e => { if (e.target === back && cur && !cur.opt.locked && !cur.opt.sticky) BK.close(); });

  BK.toast = (text, ms = 2600) => { const t = h('div.toast', {}, text); $('#toasts').append(t); while ($('#toasts').children.length > 2) $('#toasts').firstChild.remove(); setTimeout(() => t.remove(), ms); };

  // How-to-play card shown before each activity
  BK.intro = (title, steps, go, extra) => BK.open([
    h('div.how', {}, h('ol', {}, steps.map(s => h('li', {}, s))), BK.sayBtn(steps.join(' '))), extra,
    h('div.row', {}, BK.btn(L('Mula', 'Start'), go, 'main'))], { title, cls: 'small' });
  // Result card after each activity
  BK.result = (game, stars, coins, text, again) => {
    BK.reward(game, stars, coins); BK.sfx(stars > 1 ? 'win' : 'good');
    BK.open([h('div.result', {}, BK.stars(stars), h('p', {}, text), h('p.pay', { html: `${BK.coin}+${coins}` })),
      h('div.row', {}, BK.btn(L('Main lagi', 'Play again'), again), BK.btn(L('Selesai', 'Done'), () => BK.close(), 'main'))],
      { title: stars > 2 ? L('Hebat!', 'Brilliant!') : stars > 1 ? L('Bagus!', 'Well done!') : L('Syabas!', 'Good effort!'), cls: 'small', onClose: q => !q && BK.checkGoal?.() });
  };

  // ---- HUD ----
  BK.hud = () => {
    $('#coins b').textContent = BK.save.coins; $('#stars b').textContent = `${BK.starTotal()}/21`;
    $('#boxes b').textContent = `${BK.save.boxes.length}/12`;
  };
  BK.relabel = () => {
    document.documentElement.lang = BK.save.lang === 'en' ? 'en' : 'ms';
    document.documentElement.classList.toggle('big', BK.save.big);
    for (const e of document.querySelectorAll('[data-en]')) { e.dataset.bm ??= e.textContent; e.textContent = L(e.dataset.bm, e.dataset.en); }
    for (const e of document.querySelectorAll('[data-lab]')) { const p = e.dataset.lab.split('|'); e.setAttribute('aria-label', L(p)); e.title = L(p); }
    BK.hud(); BK.checkGoal?.(true);
  };

  // ---- Map ----
  const X0 = -92, X1 = 92, Z0 = -82, Z1 = 70;
  BK.drawMap = (g, w, hgt) => {
    const sx = w / (X1 - X0), X = x => (x - X0) * sx, Z = z => (z - Z0) * sx, R = (c, a, b, d, e) => { g.fillStyle = c; g.fillRect(X(a), Z(b), (d - a) * sx, (e - b) * sx); };
    R('#8cc55c', X0, Z0, X1, Z1); R('#f0d79c', 56, Z0, 72, Z1); R('#25a5b8', 70, Z0, X1, Z1);
    for (let i = 0; i < 4; i++) R('#b7d873', -48 + i * 24, -79, -27 + i * 24, -60);
    g.strokeStyle = '#5c6068'; g.lineWidth = 7 * sx; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 80; i++) { const p = BK.loop(i / 80); g.lineTo(X(p.x), Z(p.z)); } g.stroke();
    R('#5c6068', -52, -3, 60, 3); R('#a9713f', 60, -2, 85, 2); R('#6fae3c', -42, 9, -14, 29);
    for (const s of BK.solids) if (s.h >= 5) R('#b5532c', s.x0, s.z0, s.x1, s.z1); else if (s.h <= 1.5) { g.fillStyle = '#4c9a3a'; g.beginPath(); g.arc(X((s.x0 + s.x1) / 2), Z((s.z0 + s.z1) / 2), 1.9 * sx, 0, 7); g.fill(); }
    return { X, Z, k: sx };
  };
  let base;
  BK.miniMap = (g, size, pos, yaw, target) => {
    if (!base) { base = document.createElement('canvas'); base.width = 1104; base.height = 912; BK.drawMap(base.getContext('2d'), 1104, 912); }
    const z = size / 460, px = (pos.x - X0) * 6, pz = (pos.z - Z0) * 6;
    g.save(); g.fillStyle = '#25a5b8'; g.fillRect(0, 0, size, size); g.translate(size / 2, size / 2); g.scale(z, z); g.drawImage(base, -px, -pz);
    for (const p of BK.PLACES) { g.fillStyle = '#fff'; g.beginPath(); g.arc((p.px - X0) * 6 - px, (p.pz - Z0) * 6 - pz, 19, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc((p.px - X0) * 6 - px, (p.pz - Z0) * 6 - pz, 13, 0, 7); g.fill(); }
    if (target) { let tx = (target.x - X0) * 6 - px, tz = (target.z - Z0) * 6 - pz; const l = Math.hypot(tx, tz), m = 190; if (l > m) { tx *= m / l; tz *= m / l; } g.fillStyle = '#d8263d'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(tx, tz, 22, 0, 7); g.fill(); g.stroke(); }
    g.rotate(-yaw + Math.PI); g.fillStyle = '#fff'; g.strokeStyle = '#1f2a30'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -30); g.lineTo(21, 23); g.lineTo(0, 11); g.lineTo(-21, 23); g.closePath(); g.fill(); g.stroke(); g.restore();
  };
  BK.openMap = () => {
    const c = h('canvas', { width: 1104, height: 912 }), g = c.getContext('2d'), m = BK.drawMap(g, 1104, 912), me = BK.player.pos;
    BK.PLACES.forEach((p, i) => { const x = m.X(p.px), y = m.Z(p.pz) + (p.pz < 0 ? 12 : 0); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 31, 0, 7); g.fill(); g.fillStyle = p.c; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 34px Grandstander,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x, y + 2); });
    g.fillStyle = '#fff'; g.strokeStyle = '#1f2a30'; g.lineWidth = 6; g.beginPath(); g.rect(m.X(me.x) - 15, m.Z(me.z) - 15, 30, 30); g.fill(); g.stroke();
    BK.open([c, h('ul.places', {}, BK.PLACES.map((p, i) => h('li', {}, h('b.pin', { style: `background:${p.c}` }, i + 1), h('span', {}, h('strong', {}, L(p.n)), h('small', {}, L(p.a))),
      BK.GAMES.includes(p.id) ? BK.stars(BK.save.stars[p.id] || 0) : h('i'),
      BK.btn(L('Arah', 'Guide'), () => { BK.guide = { x: p.px, z: p.pz, id: p.id }; BK.close(); BK.toast(L('Ikut anak panah merah ke ', 'Follow the red arrow to ') + L(p.n)); }), BK.btn(L('Terus pergi', 'Go now'), () => { BK.close(); BK.teleport(p.px, p.pz + (p.pz < 0 ? 2.6 : 0)); }, 'main'))))], { title: L('Peta kampung', 'Village map'), cls: 'wide' });
  };

  // ---- Shop ----
  BK.openShop = () => {
    const T = [['box', 'Kotak', 'Box'], ['hat', 'Topi', 'Hat'], ['ride', 'Kenderaan', 'Ride'], ['pet', 'Teman', 'Pet']];
    const list = h('div.shop'); let tab = 'box';
    const tabs = h('div.tabs', { role: 'tablist' }), purse = h('p.pay');
    const draw = () => {
      purse.innerHTML = `${BK.coin}${BK.save.coins}`;
      tabs.replaceChildren(...T.map(([k, a, b]) => h('button', { type: 'button', role: 'tab', 'aria-selected': k === tab, onclick: () => { tab = k; draw(); } }, L(a, b))));
      list.replaceChildren(...BK.SHOP.filter(s => s.t === tab).map(s => {
        const own = BK.save.owned.includes(s.id), on = BK.save.wear[s.t] === s.id, poor = !own && BK.save.coins < s.rm;
        const b = BK.btn(on ? L('Dipakai', 'In use') : own ? L('Pakai', 'Use') : '', () => {
          if (!own) { BK.save.coins -= s.rm; BK.save.owned.push(s.id); BK.sfx('coin'); }
          BK.save.wear[s.t] = s.id; BK.persist(); BK.hud(); BK.player.redress(); draw();
        }, on ? '' : 'main');
        if (!own) b.innerHTML = BK.coin + s.rm; b.disabled = on || poor;
        return h('article', {}, h('img', { alt: '', src: BK.thumb(s) }), h('strong', {}, L(s.n)), b);
      }));
    };
    draw(); BK.open([h('div.shoptop', {}, tabs, purse), list], { title: L('Kedai Serbaneka', 'General Store'), cls: 'wide' });
  };

  // ---- Album ----
  BK.openBook = () => {
    const fish = BK.FISH.map(f => { const n = BK.save.fish[f.id] || 0, c = h('canvas', { width: 300, height: 150 }); const g = c.getContext('2d'); g.translate(150, 78); BK.drawFish(g, n ? f : { ...f, c: '#0b5a72', b: '#0b5a72', dark: 1 }, 1.7); return h('article' + (n ? '' : '.no'), {}, c, h('strong', {}, n ? `${L(f.n)} ×${n}` : '???'), n ? h('small', {}, L(f.f)) : null); });
    const prov = BK.PROVERBS.map((p, i) => BK.save.boxes.includes(i) ? h('li', {}, h('strong', {}, p[0]), h('small', {}, L(p[1], p[2])), BK.sayBtn(L(p[0] + ' ' + p[1], p[2]))) : h('li.no', {}, h('strong', {}, L('Kotak belum dijumpai', 'Box not found yet'))));
    BK.open([h('h3', {}, L('Hidupan laut', 'Sea life') + ` ${Object.keys(BK.save.fish).length}/10`), h('div.fishes', {}, fish), h('h3', {}, L('Peribahasa', 'Malay proverbs') + ` ${BK.save.boxes.length}/12`), h('ul.prov', {}, prov)], { title: L('Buku skrap', 'Scrapbook'), cls: 'wide' });
  };

  // ---- Settings ----
  BK.modes = pick => h('div.modes', { role: 'radiogroup', 'aria-label': L('Tahap', 'Level') }, [
    [['Santai', 'Easy'], ['Untuk si kecil. Tiada masa, tiada kalah.', 'For little ones. No timers, no losing.']],
    [['Biasa', 'Normal'], ['Untuk semua. Seimbang dan seronok.', 'For everyone. Balanced and fun.']],
    [['Cabaran', 'Challenge'], ['Untuk yang handal. Laju dan mencabar.', 'For experts. Faster and tougher.']],
  ].map((m, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': BK.save.mode === i, onclick: () => { BK.save.mode = i; BK.persist(); BK.sfx('tap'); pick(i); } }, h('strong', {}, L(m[0])), h('small', {}, L(m[1])))));
  BK.openSettings = () => {
    const sw = (a, b, get, set) => h('button.switch', { type: 'button', role: 'switch', 'aria-checked': get(), onclick: e => { set(!get()); e.currentTarget.setAttribute('aria-checked', get()); BK.persist(); } }, L(a, b), h('i'));
    let sure = false;
    const wipe = BK.btn(L('Mula semula dari kosong', 'Erase and start over'), () => { if (!sure) { sure = true; wipe.textContent = L('Pasti? Tekan sekali lagi', 'Sure? Press once more'); return; } BK.reset(); BK.player.redress(); BK.close(); BK.relabel(); BK.showTitle(); });
    BK.open([h('div.langs', {}, [['bm', 'Bahasa Melayu'], ['en', 'English']].map(([k, n]) => h('button', { type: 'button', 'aria-pressed': BK.save.lang === k, onclick: () => { BK.save.lang = k; BK.persist(); BK.relabel(); BK.openSettings(); } }, n))),
      BK.modes(() => BK.openSettings()),
      sw('Tulisan besar', 'Large text', () => BK.save.big, v => { BK.save.big = v; BK.relabel(); }), sw('Muzik', 'Music', () => BK.save.music, BK.setMusic), sw('Bunyi', 'Sound effects', () => BK.save.sfx, v => BK.save.sfx = v),
      h('p.keys', {}, L('Papan kekunci: WASD atau anak panah untuk gerak, Shift lari, Space lompat, B basikal, E guna, M peta. Seret untuk pusing kamera.', 'Keyboard: WASD or arrows to move, Shift to run, Space to jump, B for bike, E to use, M for map. Drag to turn the camera.')), wipe],
      { title: L('Tetapan', 'Settings'), cls: 'small' });
  };
}
// Shop pictures: render each item once with a tiny offscreen scene.
{
  const T = THREE, cache = {}; let r, s, c;
  BK.thumb = it => {
    if (cache[it.id]) return cache[it.id];
    if (!r) { r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(240, 240); c = new T.PerspectiveCamera(30, 1, .1, 50); }
    s = new T.Scene(); const d = new T.DirectionalLight('#fff', 2.6); d.position.set(3, 5, 4); s.add(d, new T.HemisphereLight('#fff', '#9ab', 1.8));
    let o, y = 0, z = 5;
    if (it.t === 'ride') { o = BK.makeBike(it.id); o.rotation.y = -1; y = .6; z = 4.7; }
    else if (it.t === 'pet' && it.id !== 'pet-none') { o = BK.makePet(it.id); o.rotation.y = .6; y = .45; z = 2.7; }
    else { const w = { ...BK.save.wear }; BK.save.wear = { box: 'box-kraft', hat: 'hat-none', ride: 'ride-bike', pet: 'pet-none' }; if (it.t !== 'pet') BK.save.wear[it.t] = it.id; o = BK.makeKid().g; BK.save.wear = w; o.rotation.y = .5; y = it.t === 'pet' ? 1.1 : 1.75; z = it.t === 'pet' ? 5.4 : 4; }
    s.add(o); c.position.set(0, y + .5, z); c.lookAt(0, y, 0); r.render(s, c); return cache[it.id] = r.domElement.toDataURL();
  };
}
