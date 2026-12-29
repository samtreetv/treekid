// ECHO. The thing that follows you is you, 40 seconds ago. It goes exactly where you went, at your speed,
// stopping where you stopped. Nobody wrote its path. Turn back and you'll meet yourself coming, and trade places.
{
  const LATE = 40, EVERY = .1, PALE = '#e8f6c8';                            // seconds behind, how often it's written down
  const trail = []; let body = null, t = 0, apart = 0;
  const copy = (c, you) => {                                                // your own body, in another light
    const g = you.clone(); g.userData.plug = 1; g.visible = false;
    for (const m of g.children) {
      const src = m.material.userData.src || { f: m.material.fragmentShader, v: m.material.vertexShader }, u = m.material.uniforms;
      m.material = new c.T.ShaderMaterial({ side: c.T.DoubleSide, vertexShader: src.v, fragmentShader: src.f, uniforms: { ...u,
        col: { value: new c.T.Color(PALE).convertLinearToSRGB() }, go: { value: .5 }, up: { value: 1 }, id: { value: 7.7 } } });
    }
    c.scene.add(g); PLUG.dress(c.world); return g;
  };
  PLUG.add({
    id: 'echo', name: 'echo', trail, late: LATE, get body() { return body; },
    enter() { trail.length = 0; t = apart = 0; },
    after(c, dt) {
      t += dt; const last = trail[trail.length - 1];
      if (!last || t - last[0] >= EVERY) trail.push([t, c.pos.x, c.pos.z, c.walker.yaw]);
      if (!body && c.you) body = copy(c, c.you); if (!body) return;
      const i = trail.findIndex(p => p[0] > t - this.late); body.visible = i > 0 && this.k > .5; if (i <= 0) return;
      trail.splice(0, i - 1); const a = trail[0], b = trail[1] || a, k = Math.min(1, (t - this.late - a[0]) / Math.max(.01, b[0] - a[0]));
      body.position.set(a[1] + (b[1] - a[1]) * k, .12 + .03 * Math.sin(PLUG.now), a[2] + (b[2] - a[2]) * k);
      body.rotation.set(.05, b[3], .03 * Math.sin(PLUG.now * .8));
      const d = Math.hypot(body.position.x - c.pos.x, body.position.z - c.pos.z); this.d = d;
      if (d > 2.5) apart = 1;                                               // you have to have parted before you can meet
      if (d < .75 && apart && body.visible) {                               // you trade places and look at yourself
        [, c.pos.x, c.pos.z, c.walker.yaw] = b; trail.length = 0; t = apart = 0; body.visible = false; PLUG.tell('met', c);
      }
    },
    leave() { if (body) body.visible = false; },
  });
}
