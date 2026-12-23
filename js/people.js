// Characters: the box kid, villagers, bikes and pets.
{
  const T = THREE, mat = c => new T.MeshLambertMaterial({ color: c });
  const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = true; return o; };
  const cyl = (a, b, h, c, x = 0, y = 0, z = 0, s = 12) => { const o = new T.Mesh(new T.CylinderGeometry(a, b, h, s), mat(c)); o.position.set(x, y, z); o.castShadow = true; return o; };
  const pivot = (x, y, z, ...kids) => { const g = new T.Group(); g.position.set(x, y, z); g.add(...kids); return g; };
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

  // Cardboard faces of the head: eyes, smile, tape, and an arrow stamp on the sides
  const card = (col, part, blink) => tex(256, 256, g => {
    g.fillStyle = col; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = .1; g.fillStyle = '#5b3419'; for (let i = 0; i < 26; i++) g.fillRect(0, i * 10, 256, 2); g.globalAlpha = 1;
    g.strokeStyle = '#00000030'; g.lineWidth = 10; g.strokeRect(2, 2, 252, 252);
    if (part !== 'side') { g.fillStyle = '#f3dfb4b0'; g.fillRect(104, 0, 48, part === 'top' ? 256 : 46); }
    if (part === 'top') { g.strokeStyle = '#00000050'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }
    if (part === 'side') { g.strokeStyle = '#5b3419'; g.lineWidth = 9; g.lineCap = 'round'; for (const x of [96, 160]) { g.beginPath(); g.moveTo(x, 160); g.lineTo(x, 100); g.moveTo(x - 18, 120); g.lineTo(x, 100); g.lineTo(x + 18, 120); g.stroke(); } g.beginPath(); g.moveTo(74, 182); g.lineTo(182, 182); g.stroke(); }
    if (part === 'face') {
      g.fillStyle = '#2a1a12'; g.strokeStyle = '#2a1a12'; g.lineWidth = 11; g.lineCap = 'round';
      for (const x of [78, 178]) {
        if (blink) { g.beginPath(); g.moveTo(x - 20, 122); g.lineTo(x + 20, 122); g.stroke(); continue; }
        g.beginPath(); g.ellipse(x, 120, 21, 28, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 7, 109, 8, 0, 7); g.fill(); g.fillStyle = '#2a1a12';
      }
      g.beginPath(); g.arc(128, 158, 30, .25, Math.PI - .25); g.stroke();
      g.fillStyle = '#e8604a99'; for (const x of [44, 212]) { g.beginPath(); g.ellipse(x, 166, 20, 13, 0, 0, 7); g.fill(); }
    }
  });
  const plainFace = skin => tex(128, 128, g => { g.fillStyle = skin; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2a1a12'; for (const x of [42, 86]) { g.beginPath(); g.arc(x, 62, 7, 0, 7); g.fill(); } g.strokeStyle = '#2a1a12'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(64, 78, 15, .3, Math.PI - .3); g.stroke(); });

  const limbs = (g, p, h, w = .2) => {
    p.la = pivot(-(w + .22), h.sh, 0, box(.17, .5, .2, h.sleeve, 0, -.2, 0), box(.15, .16, .17, h.skin, 0, -.5, 0));
    p.ra = pivot(w + .22, h.sh, 0, box(.17, .5, .2, h.sleeve, 0, -.2, 0), box(.15, .16, .17, h.skin, 0, -.5, 0));
    p.ll = pivot(-.16, .58, 0, box(.23, .48, .25, h.pants, 0, -.22, 0), box(.24, .13, .36, '#2b2f38', 0, -.51, .05));
    p.rl = pivot(.16, .58, 0, box(.23, .48, .25, h.pants, 0, -.22, 0), box(.24, .13, .36, '#2b2f38', 0, -.51, .05));
    g.add(p.la, p.ra, p.ll, p.rl);
  };

  BK.makeHat = id => {
    const g = new T.Group();
    if (id === 'hat-songkok') g.add(box(.68, .3, .56, '#1b1a22', 0, .15, 0), box(.7, .05, .58, '#c9a227', 0, .04, 0));
    if (id === 'hat-caping') { const c = new T.Mesh(new T.ConeGeometry(.95, .5, 14), mat('#e0bd72')); c.position.y = .22; c.castShadow = true; g.add(c); }
    if (id === 'hat-flower') { for (let i = 0; i < 5; i++) { const m = box(.24, .07, .3, '#d8263d', Math.cos(i * 1.257) * .2, .06, Math.sin(i * 1.257) * .2); m.rotation.y = -i * 1.257 + 1.57; g.add(m); } g.add(cyl(.04, .04, .4, '#f7c531', 0, .2, 0)); g.rotation.set(1.15, 0, -.25); g.position.set(.2, .16, .3); g.scale.setScalar(1.15); }
    if (id === 'hat-tanjak') { const f = box(.5, .55, .12, '#7a1631', .1, .3, .28); f.rotation.z = -.35; g.add(box(.94, .24, .94, '#7a1631', 0, .06, 0), box(.96, .06, .96, '#d9a520', 0, -.03, 0), f); }
    return g;
  };

  // The player. dress() reads BK.save.wear and the painted batik.
  BK.makeKid = () => {
    const g = new T.Group(), p = { g };
    p.dress = () => {
      g.clear();
      const w = BK.save.wear, col = BK.item(w.box).c;
      let shirt = mat('#d8263d'), sleeve = '#d8263d';
      if (BK.save.shirt) { const t = new T.CanvasTexture(BK.batikCanvas(BK.save.shirt, 256)); t.colorSpace = T.SRGBColorSpace; shirt = new T.MeshLambertMaterial({ map: t }); sleeve = BK.save.shirt.fill[0] || '#d8263d'; }
      p.body = box(.66, .62, .42, shirt, 0, .88, 0);
      const m = s => new T.MeshLambertMaterial({ map: card(col, s) });
      p.open = m('face'); p.shut = new T.MeshLambertMaterial({ map: card(col, 'face', true) });
      const side = m('side'), top = m('top'), head = box(.96, .84, .84, [side, side, top, mat(col), p.open, top], 0, .42, 0);
      p.skull = head;
      const flap = (x, rz) => { const f = pivot(x, .84, 0, box(.3, .04, .8, col, Math.sign(x) * .14, 0, 0)); f.rotation.z = rz; return f; };
      p.head = pivot(0, 1.2, 0, head); if (w.hat === 'hat-none' || w.hat === 'hat-flower') p.head.add(flap(-.48, -.55), flap(.48, .55));
      const hat = pivot(0, .86, 0, BK.makeHat(w.hat)); p.head.add(hat);
      g.add(p.body, p.head); limbs(g, p, { sh: 1.12, sleeve, skin: '#c98a5c', pants: '#24476b' });
      g.scale.setScalar(1.05);
    };
    p.dress(); return p;
  };
  BK.makePerson = o => {
    const g = new T.Group(), p = { g }, face = new T.MeshLambertMaterial({ map: plainFace(o.skin) }), s = mat(o.skin);
    p.body = o.skirt ? pivot(0, 0, 0, box(.62, .7, .4, o.shirt, 0, .95, 0), box(.7, .5, .46, o.shirt, 0, .45, 0)) : box(.62, .66, .38, o.shirt, 0, .9, 0);
    p.head = pivot(0, 1.25, 0, box(.5, .5, .48, [s, s, s, s, face, s], 0, .27, 0));
    if (o.tudung) p.head.add(box(.6, .24, .58, o.tudung, 0, .5, -.02), box(.6, .6, .3, o.tudung, 0, .22, -.17), box(.58, .2, .56, o.tudung, 0, -.02, 0), box(.1, .5, .5, o.tudung, -.27, .25, 0), box(.1, .5, .5, o.tudung, .27, .25, 0));
    else { p.head.add(box(.54, .16, .52, o.hair || '#1d1713', 0, .55, 0), box(.54, .36, .12, o.hair || '#1d1713', 0, .38, -.22)); if (o.hat) { const h = BK.makeHat(o.hat); h.position.y = .56; h.scale.setScalar(.85); p.head.add(h); } }
    if (o.beard) p.head.add(box(.34, .12, .06, '#eee', 0, .04, .25));
    g.add(p.body, p.head); limbs(g, p, { sh: 1.16, sleeve: o.shirt, skin: o.skin, pants: o.pants || '#3b3f52' });
    g.scale.setScalar(o.size || 1.15); return p;
  };
  // move: 0..1 walking strength; ride: sitting on a bike
  BK.pose = (p, t, move, ride, air) => {
    const a = Math.sin(t * (ride ? 9 : 11)) * .85 * move;
    if (ride) { p.la.rotation.x = p.ra.rotation.x = -1.15; p.ll.rotation.x = -.95 + a * .5; p.rl.rotation.x = -.95 - a * .5; }
    else if (air) { p.la.rotation.x = p.ra.rotation.x = -2.6; p.ll.rotation.x = .4; p.rl.rotation.x = -.4; }
    else { p.la.rotation.x = a; p.ra.rotation.x = -a; p.ll.rotation.x = -a; p.rl.rotation.x = a; }
    p.head.rotation.z = Math.sin(t * 2) * .025 + a * .05; p.head.position.y += ((p.hy ??= p.head.position.y) + Math.abs(a) * .05 - p.head.position.y) * .5;
    if (p.skull) { const m = t % 3.7 < .13 ? p.shut : p.open; if (p.skull.material[4] !== m) p.skull.material[4] = m; }
  };
  BK.makeBike = (id, tint) => {
    const g = new T.Group(), c = tint || BK.item(id).c, moto = id === 'ride-moto'; g.wheels = [];
    for (const z of [-.68, .68]) { const w = new T.Mesh(new T.TorusGeometry(moto ? .34 : .4, moto ? .11 : .055, 6, 18), mat('#20242b')); w.rotation.y = Math.PI / 2; const s = pivot(0, .44, z, w); for (let i = 0; i < 3; i++) { const b = box(.03, .74, .03, '#cfd4da'); b.rotation.x = i * 1.05; s.add(b); } g.add(s); g.wheels.push(s); }
    const bar = (x, y, z, l, r, w = .08) => { const b = box(w, w, l, c, x, y, z); b.rotation.x = r; g.add(b); };
    if (moto) { g.add(box(.3, .3, .8, c, 0, .62, -.35), box(.34, .5, .14, c, 0, .8, .5), box(.3, .1, .8, '#20242b', 0, .84, -.35), box(.3, .22, .16, '#fff3c4', 0, 1.12, .58)); }
    else { bar(0, .68, .1, 1.1, -.15); bar(0, .52, -.3, .8, .05); bar(0, .62, .2, .9, -.75); g.add(box(.2, .08, .34, '#20242b', 0, .9, -.3), box(.07, .3, .07, c, 0, .78, -.3)); }
    g.add(box(.07, .62, .07, c, 0, .85, .56), box(.78, .06, .06, '#20242b', 0, 1.16, .5));
    if (id !== 'ride-fast') g.add(box(.5, .34, .42, '#cf9a5f', 0, moto ? 1.02 : .98, moto ? -.82 : .84));
    return g;
  };
  BK.makePet = id => {
    const g = new T.Group();
    if (id === 'pet-cat') { const c = '#ee8a2e'; g.add(box(.26, .26, .6, c, 0, .34, 0), box(.3, .28, .28, c, 0, .54, .36), box(.08, .12, .05, c, -.1, .72, .36), box(.08, .12, .05, c, .1, .72, .36), box(.05, .05, .02, '#1d1713', -.07, .56, .51), box(.05, .05, .02, '#1d1713', .07, .56, .51), box(.12, .06, .02, '#fff', 0, .47, .51), box(.27, .27, .1, '#c96a18', 0, .34, .05)); const t = box(.07, .5, .07, c, 0, .6, -.32); t.rotation.x = -.35; g.add(t); for (const x of [-.09, .09]) for (const z of [-.2, .2]) g.add(box(.08, .22, .08, '#fff', x, .11, z)); }
    if (id === 'pet-hen') g.add(box(.3, .3, .42, '#f4eee0', 0, .36, 0), box(.18, .32, .18, '#f4eee0', 0, .6, .2), box(.06, .1, .16, '#d8263d', 0, .8, .2), box(.08, .06, .12, '#f0a81c', 0, .62, .34), box(.1, .26, .16, '#7a3b2a', 0, .52, -.24), box(.04, .2, .04, '#f0a81c', -.08, .1, 0), box(.04, .2, .04, '#f0a81c', .08, .1, 0));
    return g;
  };
}
