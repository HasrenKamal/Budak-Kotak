// The village: all static scenery is merged into one mesh with vertex colours, so it is one draw call.
{
  const T = THREE, rnd = (() => { let s = 7; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (s / 2147483647) * (b - a); }; })();
  const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3();

  class Builder {
    constructor() { this.p = []; this.n = []; this.c = []; this.base = new T.Matrix4(); }
    at(x, z, ry, fn, y = 0) { this.base.makeRotationY(ry); this.base.setPosition(x, y, z); fn(this); this.base.identity(); return this; }
    geo(g, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
      g = g.index ? g.toNonIndexed() : g;
      M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)).premultiply(this.base);
      g.applyMatrix4(M); g.computeVertexNormals();
      const c = new T.Color(col), a = g.attributes.position.array, n = g.attributes.normal.array;
      for (let i = 0; i < a.length; i++) { this.p.push(a[i]); this.n.push(n[i]); }
      for (let i = 0; i < a.length / 3; i++) this.c.push(c.r, c.g, c.b);
      return this;
    }
    box(w, h, d, col, x, y, z, rx, ry, rz) { return this.geo(new T.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); }
    cyl(a, b, h, col, x, y, z, seg = 8, rx, ry, rz) { return this.geo(new T.CylinderGeometry(a, b, h, seg), col, x, y, z, rx, ry, rz); }
    ball(r, col, x, y, z, sx, sy, sz, d = 1) { return this.geo(new T.IcosahedronGeometry(r, d), col, x, y, z, 0, 0, 0, sx, sy, sz); }
    // Gable roof, ridge along x, base at y
    roof(w, h, d, col, x, y, z) {
      const a = w / 2, b = d / 2, g = new T.BufferGeometry(), r = a * .92;
      const q = (A, B, C, D) => [...A, ...B, ...C, ...A, ...C, ...D];
      const v = [[-a, 0, b], [a, 0, b], [r, h, 0], [-r, h, 0], [-a, 0, -b], [a, 0, -b]];
      g.setAttribute('position', new T.Float32BufferAttribute([
        ...q(v[0], v[1], v[2], v[3]), ...q(v[5], v[4], v[3], v[2]), ...v[1], ...v[5], ...v[2], ...v[4], ...v[0], ...v[3], ...q(v[4], v[5], v[1], v[0])], 3));
      return this.geo(g, col, x, y, z);
    }
    mesh(mat, shadow = true) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
      const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = shadow; return m;
    }
  }
  BK.Builder = Builder;

  // ---- Road loop: a rounded rectangle, also used by the race and by walkers ----
  const LOOP = { x: -8, w: 44, h: 38, r: 14 };
  BK.loop = (s, off = 0) => {
    const w = LOOP.w + off, h = LOOP.h + off, r = LOOP.r + off, a = 2 * (w - r), b = 2 * (h - r), q = Math.PI * r / 2;
    let d = (((s % 1) + 1) % 1) * (2 * a + 2 * b + 4 * q);
    d += a / 2; const total = 2 * a + 2 * b + 4 * q; d %= total;           // s=0 is the middle of the south side
    const arc = (cx, cz, t0, d) => { const t = t0 - d / r; return [cx + Math.cos(t) * r, cz + Math.sin(t) * r]; };
    let p;
    if (d < a) p = [-(w - r) + d, h];
    else if ((d -= a) < q) p = arc(w - r, h - r, Math.PI / 2, d);
    else if ((d -= q) < b) p = [w, h - r - d];
    else if ((d -= b) < q) p = arc(w - r, -(h - r), 0, d);
    else if ((d -= q) < a) p = [w - r - d, -h];
    else if ((d -= a) < q) p = arc(-(w - r), -(h - r), -Math.PI / 2, d);
    else if ((d -= q) < b) p = [-w, -(h - r) + d];
    else p = arc(-(w - r), h - r, Math.PI, d - b);
    return { x: p[0] + LOOP.x, z: p[1] };
  };

  const solids = [];                                   // {x0,x1,z0,z1,h}
  const solid = (x, z, w, d, h = 5) => solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  BK.solids = solids;
  BK.HOUSES = [];

  BK.buildWorld = scene => {
    const b = new Builder(), glow = new Builder();

    // ---- Ground layers ----
    const flat = (shape, col, y) => {
      const m = new T.Mesh(new T.ShapeGeometry(shape, 10), new T.MeshLambertMaterial({ color: col }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
    };
    const rect = (x0, z0, x1, z1, r = 0) => {
      const s = new T.Shape(), a = -z1, c = -z0;
      s.moveTo(x0 + r, a); s.lineTo(x1 - r, a); if (r) s.absarc(x1 - r, a + r, r, -Math.PI / 2, 0);
      s.lineTo(x1, c - r); if (r) s.absarc(x1 - r, c - r, r, 0, Math.PI / 2);
      s.lineTo(x0 + r, c); if (r) s.absarc(x0 + r, c - r, r, Math.PI / 2, Math.PI);
      s.lineTo(x0, a + r); if (r) s.absarc(x0 + r, a + r, r, Math.PI, Math.PI * 1.5);
      return s;
    };
    const ring = (o, i) => {
      const f = k => rect(LOOP.x - LOOP.w - k, -LOOP.h - k, LOOP.x + LOOP.w + k, LOOP.h + k, LOOP.r + k);
      const s = f(o); s.holes.push(new T.Path(f(-i).getPoints(10))); return s;
    };
    flat(rect(-400, -400, 60, 400), '#79b64c', 0);
    flat(rect(56, -400, 72, 400), '#f0d79c', .02);
    flat(rect(66, -400, 76, 400), '#d9bb7d', .035);
    flat(ring(5, 5), '#c9b48d', .03);                  // verge
    flat(ring(3.6, 3.6), '#5c6068', .06);              // tarmac
    flat(rect(-48, -4.6, 62, 4.6), '#c9b48d', .025);
    flat(rect(-52, -3, 60, 3), '#5c6068', .065);
    flat(rect(-42, 9, -14, 29, 1), '#8fcb55', .04);    // field
    flat(rect(-41.7, 9.3, -14.3, 28.7), '#ffffff', .045);
    flat(rect(-41.4, 9.6, -14.6, 28.4), '#86c24e', .05);
    // road dashes
    for (let i = 0; i < 60; i++) {
      const p = BK.loop(i / 60), q = BK.loop(i / 60 + .004);
      b.box(.18, .02, 1.7, '#f6efdc', p.x, .075, p.z, 0, Math.atan2(q.x - p.x, q.z - p.z), 0);
    }
    for (let x = -46; x < 58; x += 4.4) if (Math.abs(x - 36) > 4) b.box(1.7, .02, .18, '#f6efdc', x, .078, 0);
    for (let i = -3; i < 4; i++) b.box(.55, .02, 5.4, '#f6efdc', -9 + i, .08, 0);   // zebra crossing

    // ---- Buildings ----
    const window_ = (B, x, y, z, w = 1, h = 1.1) => {
      B.box(w + .2, h + .2, .08, '#fff6e2', x, y, z);
      glow.base.copy(B.base); glow.box(w, h, .1, '#ffe2a0', x, y, z + .02); glow.base.identity();
    };
    const house = (x, z, ry, wall, roof, i) => {
      b.at(x, z, ry, b => {
        for (const px of [-3.6, 0, 3.6]) for (const pz of [-2.6, 2.6]) b.box(.32, 1.3, .32, '#6b4526', px, .65, pz).box(.6, .2, .6, '#b9b2a4', px, .1, pz);
        b.box(8.4, .25, 6.4, '#8d5c33', 0, 1.35, 0).box(7.6, 2.7, 4.6, wall, 0, 2.8, -.7);
        for (let k = -3; k <= 3; k++) b.box(.06, 2.6, 4.66, new T.Color(wall).multiplyScalar(.78), k * 1.22, 2.8, -.7);
        b.roof(9.6, 2.3, 6.6, roof, 0, 4.1, -.9).roof(6.4, 1.3, 3.4, roof, 0, 5.4, -.9);
        b.box(9, .16, 2.4, roof, 0, 3.75, 2.5, .22);
        b.box(1.2, 2, .1, '#5b3419', 0, 2.5, 1.62);
        for (const s of [-1, 1]) {
          window_(b, s * 2.4, 2.9, 1.62);
          b.box(.14, 2.2, .14, '#fff6e2', s * 4, 2.5, 3).box(2.6, .1, .1, '#fff6e2', s * 2.7, 2.2, 3.05);
          for (let k = 0; k < 6; k++) b.box(.08, .75, .08, '#fff6e2', s * (1.5 + k * .48), 1.8, 3.05);
          b.cyl(.35, .26, .5, '#b5532c', s * 3.2, .25, 3.9).ball(.5, '#3f8f3c', s * 3.2, .8, 3.9).ball(.16, '#d8263d', s * 3.2 + .3, 1.05, 4.2, 1, 1, 1, 0);
        }
        for (let k = 0; k < 4; k++) b.box(1.7, .16, .4, '#a9713f', 0, 1.2 - k * .32, 3.4 + k * .38);
      });
      const side = Math.abs(Math.sin(ry)) > .5;
      solid(x, z, side ? 6.6 : 8.6, side ? 8.6 : 6.6, 6);
      const fx = Math.sin(ry), fz = Math.cos(ry);
      if (i) BK.HOUSES.push({ x: x + fx * 6, z: z + fz * 6, no: i });
      if (i) sign(String(i), x + fx * 4.4 + fz * 1.9, 1.35, z + fz * 4.4 - fx * 1.9, ry, .8, .8, '#fff6e2', '#1f2a30');
    };
    function sign(text, x, y, z, ry, w, h, bg, fg) {
      const c = document.createElement('canvas'), k = 128 / h; c.width = w * k; c.height = 128;
      const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, 128);
      g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(8, 8, c.width - 16, 112);
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
      const write = () => { g.fillStyle = bg; g.fillRect(14, 14, c.width - 28, 100);
      let s = 74; do { g.font = `800 ${s}px Grandstander, "Arial Rounded MT Bold", sans-serif`; s -= 2; } while (g.measureText(text).width > c.width - 40);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, c.width / 2, 68); t.needsUpdate = true; };
      write(); document.fonts?.load('800 74px Grandstander').then(write, () => {});
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t }));
      m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m;
    }
    const shop = (x, wall, trim, name, fn) => {
      const z = -11;
      b.at(x, z, 0, b => {
        b.box(12, .3, 9, '#b9b2a4', 0, .1, .6).box(11, 4.4, 6, wall, 0, 2.3, -.5).box(11.5, .4, 6.6, trim, 0, 4.6, -.5);
        b.roof(12, 1.9, 7.4, '#b5532c', 0, 4.8, -.5);
        b.box(8.4, 2.2, .1, '#33261d', 0, 2, 2.52).box(8.8, .3, .9, '#8d5c33', 0, 1.05, 2.9).box(8.6, 1, .7, trim, 0, .5, 2.9);
        for (let i = 0; i < 11; i++) b.box(.95, .1, 2, i % 2 ? '#fff6e2' : trim, -4.75 + i * .95, 3.35, 3.4, .32);
        for (const s of [-5, 5]) b.cyl(.09, .09, 3.1, '#fff6e2', s, 1.6, 4.2);
        fn && fn(b);
      });
      glow.box(8.2, .2, .1, '#ffe2a0', x, 3, z + 2.6);
      sign(name, x, 4.45, z + 3, 0, 8.6, 1.25, trim, '#fff6e2');
      solid(x, z + .2, 11.4, 7.2, 6.6);
    };
    const fruit = (b, cols, y = 1.35) => cols.forEach((c, i) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 2; j++) b.ball(.2, c, -3.3 + i * 1.65 + k * .38, y + j * .14, 2.75 + j * .3, 1, 1, 1, 0); });
    shop(-36, '#ffd98a', '#d8263d', 'WARUNG MAK SOM', b => {
      for (const s of [-2, 0, 2]) b.cyl(.4, .4, .35, '#c8ccd0', s, 1.4, 2.9, 10).cyl(.42, .42, .06, '#3f8f3c', s, 1.6, 2.9, 10);
    });
    shop(-18, '#bfe3c4', '#d98a0b', 'GERAI BUAH', b => fruit(b, ['#e8442f', '#f5b921', '#6b2f63', '#58a032', '#f0882d']));
    shop(0, '#d9c6ec', '#6d2f86', 'RUMAH BATIK', b => ['#d8263d', '#1b7fc4', '#f0a81c', '#0b7a6f'].forEach((c, i) => {
      b.box(1.5, 1.9, .06, c, -3 + i * 2, 2.1, 2.65).box(1, .16, .08, '#fff6e2', -3 + i * 2, 2.5, 2.66).box(1, .16, .08, '#fff6e2', -3 + i * 2, 1.7, 2.66).ball(.24, '#fff6e2', -3 + i * 2, 2.1, 2.68, 1, 1, .2);
    }));
    shop(18, '#f7c7b4', '#0b6a62', 'KEDAI SERBANEKA', b => {
      for (let i = 0; i < 8; i++) b.box(.5, .5 + (i % 3) * .15, .4, ['#d8263d', '#1b7fc4', '#f0a81c', '#cf9a5f'][i % 4], -3 + i * .85, 1.45, 2.9);
    });

    const walls = ['#7fc4c9', '#f4a07a', '#f3cf6a', '#a8cf8e', '#e79db4', '#8fb1e0', '#f7e3b5', '#c9a0d4'];
    [[-36, -50, 0], [-11, -50, 0], [16, -50, 0], [-40, 50, Math.PI], [-24, 51, Math.PI], [20, 50, Math.PI], [49, -19, -Math.PI / 2], [49, 22, -Math.PI / 2], [-65, 16, Math.PI / 2]]
      .forEach((h, i) => house(h[0], h[1], h[2], walls[i % 8], ['#9c4a2f', '#3f6f7a', '#7a3b2a'][i % 3], i + 1));
    house(22, 24, -Math.PI / 2, '#f7e3b5', '#3f6f7a', 0);
    house(-28, -26, Math.PI, '#a8cf8e', '#9c4a2f', 0);

    // Surau with a small dome
    b.at(-66, -24, Math.PI / 2, b => {
      b.box(12, .4, 11, '#e7e0d0', 0, .2, 0).box(9, 4.2, 8, '#fdfaf0', 0, 2.4, -.5).box(9.6, .4, 8.6, '#0f8a72', 0, 4.6, -.5);
      b.cyl(2.2, 2.4, .9, '#fdfaf0', 0, 5.2, -.5, 12).ball(2.3, '#0f8a72', 0, 5.7, -.5, 1, 1.05, 1, 2).cyl(.05, .05, 1.3, '#f0c04a', 0, 8.6, -.5);
      b.cyl(.7, .8, 8.5, '#fdfaf0', 5.4, 4.2, 3.4, 10).cyl(1, 1, .3, '#0f8a72', 5.4, 7.4, 3.4, 10).ball(.8, '#0f8a72', 5.4, 8.6, 3.4, 1, 1.2, 1);
      for (const s of [-3, 0, 3]) b.box(1.5, 2.6, .15, '#0f8a72', s, 1.7, 3.55).ball(.75, '#0f8a72', s, 3, 3.5, 1, 1, .2);
    });
    solid(-66, -24, 9.5, 12, 7);
    // School with flag
    b.at(-66, 40, Math.PI / 2, b => {
      b.box(17, 3.6, 6, '#fbf3dc', 0, 1.9, -1).box(17.6, .3, 8, '#1f5e96', 0, 3.8, -.4).roof(18, 2, 8.4, '#b5532c', 0, 3.95, -.4);
      for (let i = -3; i <= 3; i++) window_(b, i * 2.3, 2.2, 2.03, 1.4, 1.2);
      for (let i = -4; i <= 4; i++) b.cyl(.1, .1, 3.7, '#1f5e96', i * 2.1, 1.9, 3.2);
    });
    sign('SEKOLAH KAMPUNG KOTAK', -61.4, 4.3, 40, Math.PI / 2, 9, 1, '#1f5e96', '#ffffff');
    solid(-66, 40, 8, 18, 5);
    b.cyl(.08, .1, 9, '#e8e8e8', -56, 4.5, 30, 8);
    // Jalur Gemilang
    const fc = document.createElement('canvas'); fc.width = 280; fc.height = 140;
    const fx = fc.getContext('2d'); for (let i = 0; i < 14; i++) { fx.fillStyle = i % 2 ? '#fff' : '#cc0001'; fx.fillRect(0, i * 10, 280, 10); }
    fx.fillStyle = '#010066'; fx.fillRect(0, 0, 140, 80); fx.fillStyle = '#ffcc00'; fx.beginPath(); fx.arc(52, 40, 29, 0, 7); fx.fill();
    fx.fillStyle = '#010066'; fx.beginPath(); fx.arc(62, 40, 25, 0, 7); fx.fill();
    fx.fillStyle = '#ffcc00'; fx.beginPath(); for (let i = 0; i < 28; i++) { const r = i % 2 ? 13 : 24, a = i * Math.PI / 14; fx.lineTo(90 + Math.cos(a) * r, 40 + Math.sin(a) * r); } fx.fill();
    const ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace;
    const flag = new T.Mesh(new T.PlaneGeometry(3, 1.5, 10, 1), new T.MeshLambertMaterial({ map: ft, side: T.DoubleSide }));
    flag.position.set(-54.45, 8.1, 30); scene.add(flag);

    // Wakaf (pavilion) with congkak board
    b.at(0, 14, 0, b => {
      b.box(5.6, .5, 4.6, '#a9713f', 0, .5, 0).box(5.2, .3, 4.2, '#6b4526', 0, .2, 0);
      for (const x of [-2.5, 2.5]) for (const z of [-2, 2]) b.box(.22, 3, .22, '#6b4526', x, 2, z);
      b.geo(new T.ConeGeometry(4.7, 2, 4), '#9c4a2f', 0, 4.4, 0, 0, Math.PI / 4, 0, 1, 1, .86).ball(.25, '#f0c04a', 0, 5.4, 0);
      b.box(2.2, .22, .7, '#5b3419', 0, .95, -1); for (let i = -3; i < 4; i++) for (const s of [-.17, .17]) b.cyl(.1, .1, .04, '#e8c48a', i * .26, 1.07, -1 + s, 8);
    });
    solid(0, 14, 5.6, 4.6, 5);

    // Field goals
    for (const [x, s] of [[-41, 1], [-15, -1]]) {
      for (const z of [16, 22]) b.box(.18, 2.4, .18, '#fff', x, 1.2, z);
      b.box(.18, .18, 6.2, '#fff', x, 2.4, 19); solid(x, 16, .3, .3, 2); solid(x, 22, .3, .3, 2);
    }
    // Race gantry
    for (const z of [42.6, 33]) if (z > 40) b.box(.4, 6, .4, '#222831', -8, 3, 42.4);
    b.box(.4, 6, .4, '#222831', -8, 3, 33.8 - .6).box(.5, 1.1, 9.6, '#d8263d', -8, 5.6, 37.8);
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) b.box(.6, .02, .5, (i + j) % 2 ? '#fff' : '#222831', -8.3 + j * .6, .085, 34.7 + i * .5);

    // Jetty and boats
    b.box(24, .25, 3.6, '#a9713f', 72.5, .55, 0).box(6, .25, 7, '#a9713f', 82, .55, 0);
    for (let x = 62; x < 85; x += .8) b.box(.06, .02, 3.6, '#6b4526', x, .69, 0);
    for (let x = 64; x < 86; x += 5) for (const s of [-1.8, 1.8]) b.cyl(.16, .16, 3, '#6b4526', x, 0, s);
    const boat = (x, z, ry, c) => b.at(x, z, ry, b => {
      b.box(1.8, .7, 5, c, 0, .1, 0).box(1.3, .5, 1, c, 0, .35, 2.8, -.5).box(1.95, .14, 5.2, '#fff6e2', 0, .5, 0).box(1.4, .1, .5, '#8d5c33', 0, .6, 0).box(.12, 2.4, .12, '#fff6e2', 0, 1.6, .8);
    }, .1);
    boat(76, 9, .4, '#1b7fc4'); boat(79, -10, -.6, '#d8263d'); boat(92, 24, 1.1, '#f0a81c');

    // ---- Plants ----
    const palm = (x, z, h = rnd(5.5, 8.5), solidToo = true) => {
      const a = rnd(0, 6.3), lean = rnd(.3, 1.3); let px = x, pz = z;
      for (let i = 0; i < 6; i++) { const t = i / 6; px = x + Math.cos(a) * lean * t * t * 2; pz = z + Math.sin(a) * lean * t * t * 2; b.cyl(.19 - t * .04, .25 - t * .05, h / 6 + .1, i % 2 ? '#8f6b46' : '#7d5a39', px, h * (t + 1 / 12), pz, 6); }
      for (let i = 0; i < 8; i++) {
        const r = i * Math.PI / 4 + a, c = i % 2 ? '#4c9a3a' : '#3b8433';
        const J = [[0, 0], [1.15, .22], [2.2, -.15], [3.05, -1]];             // frond joints: [distance, height]
        for (let k = 0; k < 3; k++) { const [d0, y0] = J[k], [d1, y1] = J[k + 1], d = (d0 + d1) / 2; b.geo(new T.BoxGeometry(Math.hypot(d1 - d0, y1 - y0) + .08, .07, .8 - k * .2), c, px + Math.cos(r) * d, h + .3 + (y0 + y1) / 2, pz + Math.sin(r) * d, 0, -r, Math.atan2(y1 - y0, d1 - d0)); }
      }
      for (let i = 0; i < 3; i++) b.ball(.24, '#7b8f2f', px + Math.cos(i * 2.1) * .32, h - .1, pz + Math.sin(i * 2.1) * .32, 1, 1.1, 1, 0);
      if (solidToo) solid(x, z, .5, .5, 1);
    };
    const tree = (x, z, s = rnd(.9, 1.4), c = BK_any(['#3f8f3c', '#57a63f', '#2f7a3d'])) => {
      b.cyl(.22 * s, .34 * s, 2.6 * s, '#74502f', x, 1.3 * s, z, 7);
      b.ball(1.7 * s, c, x, 3.6 * s, z, 1, .85, 1).ball(1.15 * s, c, x + 1.1 * s, 3 * s, z + .4 * s).ball(1.1 * s, c, x - .9 * s, 3.1 * s, z - .6 * s);
      solid(x, z, .8, .8, 1.5);
    };
    function BK_any(a) { return a[Math.floor(rnd(0, a.length))]; }
    for (let i = 0; i < 26; i++) palm(rnd(57, 65), i < 13 ? rnd(-80, -9) : rnd(9, 80));
    for (const [x, z] of [[-9, -20], [8, 28], [-47, -10], [30, -13], [-10, 24], [28, 8], [42, -8], [42, 9]]) palm(x, z);
    for (const [x, z] of [[-42, -24], [-14, -26], [2, -24], [12, -28], [24, -26], [-44, 32], [-10, 31], [13, 9], [28, 32], [-60, 4], [-60, -8], [-56, 52], [-10, 52], [4, 53], [36, 50], [44, 40], [44, -38], [36, -52], [55, -34], [54, 38]]) tree(x, z);
    // Rubber estate in tidy rows, west
    for (let x = -88; x < -76; x += 5) for (let z = -60; z < 62; z += 7) { b.cyl(.16, .22, 5, '#b9a58a', x, 2.5, z, 6).ball(1.6, '#4f9440', x, 5.6, z, 1, .8, 1); b.cyl(.2, .14, .25, '#2b2b2b', x + .3, 1.2, z, 6); solid(x, z, .6, .6, 1); }
    // Playground
    b.box(.2, 3, .2, '#d8263d', 10, 1.5, 18).box(.2, 3, .2, '#d8263d', 10, 1.5, 22).box(.2, .2, 4.2, '#f0a81c', 10, 3, 20);
    for (const z of [19.2, 20.8]) b.box(.7, .08, .4, '#1b7fc4', 10, .7, z).box(.03, 2.3, .03, '#444', 10.3, 1.85, z).box(.03, 2.3, .03, '#444', 9.7, 1.85, z);
    solid(10, 20, 1, 4.2, 2);
    // Street lamps
    for (let i = 0; i < 16; i++) { const p = BK.loop(i / 16 + .03, 4.4); b.cyl(.07, .1, 4.6, '#3a4148', p.x, 2.3, p.z, 6); glow.ball(.32, '#ffe2a0', p.x, 4.7, p.z); }
    // Benches and bins of flowers in the square
    for (const x of [-20, 6]) b.box(2.4, .14, .7, '#a9713f', x, .6, 6).box(2.4, .5, .1, '#a9713f', x, 1, 6.35).box(.14, .6, .6, '#3a4148', x - 1, .3, 6).box(.14, .6, .6, '#3a4148', x + 1, .3, 6);
    // Paddy fields north, with bunds
    for (let i = 0; i < 4; i++) {
      const x = -48 + i * 24; flat(rect(x, -79, x + 21, -60), '#7fae8f', .03);
      b.box(22.6, .35, .7, '#94733f', x + 10.5, .1, -60).box(.7, .35, 20, '#94733f', x - .9, .1, -69.5);
    }
    const rice = new T.InstancedMesh(new T.ConeGeometry(.28, .95, 4), new T.MeshLambertMaterial({ color: '#a5cf3f' }), 1300);
    let n = 0; for (let i = 0; i < 4; i++) for (let a = 0; a < 25; a++) for (let k = 0; k < 13; k++) { M.compose(V.set(-47.3 + i * 24 + a * .82 + rnd(-.1, .1), .45, -78 + k * 1.4), Q.setFromEuler(E.set(rnd(-.15, .15), rnd(0, 3), rnd(-.15, .15))), S.setScalar(rnd(.8, 1.2))); rice.setMatrixAt(n++, M); }
    scene.add(rice);
    // Scarecrow
    b.box(.12, 2.4, .12, '#6b4526', -14, 1.2, -69).box(1.8, .12, .12, '#6b4526', -14, 1.7, -69).box(.8, 1, .4, '#d8263d', -14, 1.5, -69).ball(.35, '#e0bd72', -14, 2.4, -69).geo(new T.ConeGeometry(.75, .45, 10), '#c79a4c', -14, 2.8, -69);
    // Grass tufts and flowers
    const tuft = new T.InstancedMesh(new T.ConeGeometry(.16, .5, 3), new T.MeshLambertMaterial({ color: '#5f9f3b' }), 700);
    const bloom = new T.InstancedMesh(new T.ConeGeometry(.13, .1, 5), new T.MeshLambertMaterial({ color: '#ffffff' }), 260);
    const free = (x, z) => { const inLoop = Math.abs(x + 8) < 50 && Math.abs(z) < 44, road = Math.abs(z) < 6 || !(Math.abs(x + 8) < 38 && Math.abs(z) < 32); return !(inLoop && road) && !(x > -43 && x < -13 && z > 8 && z < 30) && !(z < -58) && !solids.some(s => x > s.x0 - .6 && x < s.x1 + .6 && z > s.z0 - .6 && z < s.z1 + .6); };
    const spot = () => { let x, z; do { x = rnd(-88, 55); z = rnd(-58, 78); } while (!free(x, z)); return [x, z]; };
    for (let i = 0; i < 700; i++) { const [x, z] = spot(); M.compose(V.set(x, .2, z), Q.setFromEuler(E.set(0, rnd(0, 6), 0)), S.setScalar(rnd(.7, 1.5))); tuft.setMatrixAt(i, M); }
    const fcols = ['#d8263d', '#ffffff', '#f7c531', '#e86fa0'].map(c => new T.Color(c));
    for (let i = 0; i < 260; i++) { const [x, z] = spot(); M.compose(V.set(x, .16, z), Q.setFromEuler(E.set(Math.PI + .3, i, 0)), S.setScalar(rnd(.8, 1.5))); bloom.setMatrixAt(i, M); bloom.setColorAt(i, fcols[i % 4]); }
    scene.add(tuft, bloom);

    // ---- Far scenery ----
    for (let i = 0; i < 17; i++) { const a = 1.75 + i * .19, r = rnd(190, 225); b.geo(new T.IcosahedronGeometry(1, 1), i % 2 ? '#5d9a78' : '#6fa98a', Math.cos(a) * r, -4, Math.sin(a) * r, 0, rnd(0, 6), 0, rnd(32, 50), rnd(24, 52), rnd(26, 40)); }
    for (const [x, z, s] of [[190, -60, 1], [215, 40, 1.4]]) { b.ball(22 * s, '#5d9a78', x, -3, z, 1.5, .7, 1); b.cyl(34 * s, 36 * s, 1.5, '#f0d79c', x, 0, z, 14); }

    const stat = b.mesh(new T.MeshLambertMaterial({ vertexColors: true })); scene.add(stat);
    const glowMat = new T.MeshBasicMaterial({ vertexColors: true }); scene.add(glow.mesh(glowMat, false));

    // ---- Water ----
    const wg = new T.PlaneGeometry(330, 800, 44, 90); wg.rotateX(-Math.PI / 2);
    const water = new T.Mesh(wg, new T.MeshPhongMaterial({ color: '#25a5b8', specular: '#ffffff', shininess: 60, flatShading: true, transparent: true, opacity: .9 }));
    water.position.set(236, .02, 0); scene.add(water);
    const deep = new T.Mesh(new T.PlaneGeometry(330, 800), new T.MeshBasicMaterial({ color: '#0d6f8c' })); deep.rotation.x = -Math.PI / 2; deep.position.set(242, -.8, 0); scene.add(deep);
    const wp = wg.attributes.position, wx = [...Array(wp.count).keys()].map(i => wp.getX(i)), wz = [...Array(wp.count).keys()].map(i => wp.getZ(i));

    // ---- Sky, sun, clouds ----
    const skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } },
      vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.55,h)),1.);\n#include <colorspace_fragment>\n}',
    });
    const sky = new T.Mesh(new T.SphereGeometry(380, 20, 14), skyMat); sky.renderOrder = -1; scene.add(sky);
    const disc = new T.Mesh(new T.CircleGeometry(15, 28), new T.MeshBasicMaterial({ color: '#fff3c4', fog: false })); scene.add(disc);
    const clouds = new T.Group(), cm = new T.MeshBasicMaterial({ color: '#ffffff', fog: false });
    for (let i = 0; i < 11; i++) { const g = new T.Group(); for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.IcosahedronGeometry(rnd(7, 12), 1), cm); m.position.set(k * 10 - 15, rnd(-1, 3), rnd(-3, 3)); m.scale.y = .5; g.add(m); } const a = i / 11 * 6.28; g.position.set(Math.cos(a) * 260, rnd(75, 125), Math.sin(a) * 260); g.rotation.y = -a + Math.PI / 2; clouds.add(g); }
    scene.add(clouds);
    const sun = new T.DirectionalLight('#fff', 2.5), hemi = new T.HemisphereLight('#fff', '#8a9a5a', 1.6);
    sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38, near: 1, far: 160 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
    scene.add(sun, sun.target, hemi); scene.fog = new T.Fog('#bfe6ee', 95, 330);

    // Colour keys through the day: [time, zenith, horizon, sun colour, sun power, ambient power]
    const KEY = [[0, '#101b45', '#30407a', '#9db4ff', .8, 1.0], [.2, '#101b45', '#30407a', '#9db4ff', .8, 1.0], [.27, '#4a86c4', '#ffc79a', '#ffc58a', 1.7, 1.3], [.36, '#2f9bdc', '#c5ecf2', '#fff1d0', 2.7, 1.7], [.66, '#2f9bdc', '#c5ecf2', '#fff1d0', 2.7, 1.7], [.76, '#5a5fa8', '#ff9f73', '#ffab6b', 1.9, 1.35], [.84, '#101b45', '#30407a', '#9db4ff', .8, 1.0], [1, '#101b45', '#30407a', '#9db4ff', .8, 1.0]]
      .map(k => [k[0], new T.Color(k[1]), new T.Color(k[2]), new T.Color(k[3]), k[4], k[5]]);
    BK.tod = .4;
    const world = {
      flag, lit: 0,
      update(dt, t, focus) {
        BK.tod = (BK.tod + dt / (BK.tod > .8 || BK.tod < .24 ? 330 : 600)) % 1;
        const d = BK.tod; let i = 0; while (KEY[i + 1][0] < d) i++;
        const A = KEY[i], B = KEY[i + 1], k = (d - A[0]) / (B[0] - A[0]);
        skyMat.uniforms.a.value.lerpColors(A[1], B[1], k); skyMat.uniforms.b.value.lerpColors(A[2], B[2], k);
        scene.fog.color.copy(skyMat.uniforms.b.value); sun.color.lerpColors(A[3], B[3], k);
        sun.intensity = A[4] + (B[4] - A[4]) * k; hemi.intensity = A[5] + (B[5] - A[5]) * k;
        const night = d < .25 || d > .79; world.night = night;
        const g = night ? 1 : .5; glowMat.color.setRGB(night ? 1.25 : .32, night ? 1.1 : .42, night ? .75 : .5);
        cm.color.copy(skyMat.uniforms.b.value).lerp(new T.Color('#fff'), night ? .12 : .75);
        const p = night ? .5 : (d - .25) / .54, a = Math.PI * BK.clamp(p, .12, .88);
        const sx = Math.cos(a) * -1, sy = Math.sin(a);
        sun.position.set(focus.x - sx * 60, 22 + sy * 52, focus.z + 42); sun.target.position.copy(focus);
        disc.position.set(focus.x - sx * 210, 30 + sy * 170, focus.z - 280); disc.lookAt(focus); disc.scale.setScalar(night ? .7 : 1); disc.material.color.set(night ? '#eef2ff' : '#fff3c4');
        sky.position.set(focus.x, 0, focus.z); clouds.position.set(focus.x, 0, focus.z); clouds.rotation.y = t * .004;
        if (Math.floor(t * 20) !== world.lw) { world.lw = Math.floor(t * 20); for (let i = 0; i < wp.count; i++) wp.setY(i, Math.sin(wx[i] * .22 + t * 1.1) * .22 + Math.cos(wz[i] * .19 + t * .8) * .22); wp.needsUpdate = true; }
        const f = flag.geometry.attributes.position; for (let i = 0; i < f.count; i++) f.setZ(i, Math.sin(f.getX(i) * 2.4 - t * 5) * .16 * (f.getX(i) + 1.5) / 3); f.needsUpdate = true;
      },
    };
    return world;
  };

  // Ground height and what may be walked on
  BK.groundY = (x, z) => (x > 60.6 && x < 85.1 && (Math.abs(z) < 1.9 || (x > 79 && Math.abs(z) < 3.6)) ? .68 : 0);
  // Push a circle out of solids. Returns true if it hit something.
  BK.collide = (p, r = .55) => {
    let hit = false;
    for (const s of solids) {
      const cx = BK.clamp(p.x, s.x0, s.x1), cz = BK.clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d = dx * dx + dz * dz;
      if (d >= r * r) continue;
      hit = true;
      if (d > 1e-6) { const l = Math.sqrt(d); p.x = cx + dx / l * r; p.z = cz + dz / l * r; }
      else { const e = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], m = e.indexOf(Math.min(...e)); if (m === 0) p.x = s.x0 - r; else if (m === 1) p.x = s.x1 + r; else if (m === 2) p.z = s.z0 - r; else p.z = s.z1 + r; }
    }
    p.x = Math.max(p.x, -92); p.z = BK.clamp(p.z, -80, 80);
    if (p.x > 61 && Math.abs(p.z) < 2.6 || p.x > 79) {          // on the jetty: stay on the planks
      p.x = Math.min(p.x, 84.6); const w = p.x > 79.4 ? 3.1 : 1.5; if (p.x > 66) p.z = BK.clamp(p.z, -w, w);
    } else p.x = Math.min(p.x, 68);
    return hit;
  };
}
