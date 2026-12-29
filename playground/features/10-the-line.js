// THE LINE. You were never given a map. When you leave, you see the building from outside, and the way you went
// is drawn through it in light. Bright beads are where you stood still. That's what you take home.
{
  const T = treekid.T, walked = [], END = 1.1, LONG = 12.4;               // where the wings sit on v2's island
  const onIsland = { ring: (x, z) => [END - z / 69 * LONG, 7.4 - x * .42], denon: (x, z) => [END - z / 50 * LONG, -7.4 + x * .36],
    sully: (x, z) => [-13 + z * .06, x * .32], island: (x, z) => [x, z] };
  let art = null, grow = 0;
  PLUG.add({
    id: 'line', name: 'the line', wings: ['ring', 'denon', 'sully', 'island'], walked,
    enter(c) { if (c.id === 'island' && c.world.mode === 'model') this.draw(c); },
    after(c, dt) {
      if (c.id === 'island' && c.mode === 'model') {
        if (!art && walked.length > 3) this.draw(c);
        if (art) {
          grow = Math.min(1, grow + dt / 7); const g = PLUG.ease(0, 1, grow);
          for (const m of art.lines) {
            const { from, to } = m.userData, k = Math.min(1, Math.max(0, (g - from) / (to - from)));
            m.geometry.setDrawRange(0, Math.floor(m.geometry.index.count * k / 6) * 6);
          }
          for (const b of art.beads) {
            b.visible = g > b.userData.at; b.scale.setScalar(1 + .25 * Math.sin(PLUG.now * 2 + b.userData.at * 30));
          }
        }
        return;
      }
      if (art) { art.group.removeFromParent(); art = null; }
      if (c.id === 'island' && c.mode !== 'walk') return;
      const [x, z] = onIsland[c.id](c.pos.x, c.pos.z), p = walked[walked.length - 1];
      if (!p || Math.hypot(p.x - x, p.z - z) > .09) walked.push({ x, z, stood: 0, door: !p || p.wing !== c.id, wing: c.id });
      else if (PLUG.still > 1) p.stood += dt;
    },
    draw(c) {
      if (art) art.group.removeFromParent(); if (walked.length < 4) return;
      const group = new T.Group(), up = 1.5, all = walked.length, lines = [];
      const glow = o => Object.assign(o, { depthTest: false, transparent: true, blending: T.AdditiveBlending });
      const cold = new T.Color('#3f9fe8'), warm = new T.Color('#ff6f96');
      const add = (from, to) => {                                         // one stroke for each time you went through a door
        const run = walked.slice(from, to); if (run.length < 4) return;
        const path = new T.CatmullRomCurve3(run.map(p => new T.Vector3(p.x, up, p.z)), false, 'catmullrom', .2);
        const geo = new T.TubeGeometry(path, Math.min(1600, run.length * 3), .075, 6), n = geo.attributes.position.count;
        const col = new Float32Array(n * 3);                              // blue going in, pink coming out
        for (let i = 0; i < n; i++) cold.clone().lerp(warm, (from + run.length * i / n) / all).toArray(col, i * 3);
        geo.setAttribute('color', new T.BufferAttribute(col, 3));
        const m = new T.Mesh(geo, glow(new T.MeshBasicMaterial({ vertexColors: true })));
        m.renderOrder = 20; m.userData = { from: from / all, to: to / all }; lines.push(m); group.add(m);
      };
      let from = 0; walked.forEach((p, i) => { if (p.door && i) { add(from, i); from = i; } }); add(from, all);
      const beads = walked.map((p, i) => [p, i]).filter(([p]) => p.stood > 1.5).map(([p, i]) => {
        const m = new T.Mesh(new T.SphereGeometry(Math.min(.42, .16 + p.stood * .022), 16, 12),
          glow(new T.MeshBasicMaterial({ color: '#fff1e4' })));
        m.position.set(p.x, up, p.z); m.renderOrder = 21; m.visible = false; m.userData.at = i / all; group.add(m); return m;
      });
      c.scene.add(group); art = { group, lines, beads }; grow = 0;
    },
    leave() { if (art) { art.group.removeFromParent(); art = null; } },
  });
}
