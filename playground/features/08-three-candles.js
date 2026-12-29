// THREE CANDLES. The only way to keep your place. Press F, or hold your finger on your own body, and one is lit
// where you stand. If the energy goes through you, you wake at the last flame and it goes out. None left: you fall out of the sky.
{
  const EACH = 3, BURNS = 420;                                              // candles a visit, seconds each one lasts
  const T = treekid.T, u = { fAt: { value: [0, 1, 2].map(() => new T.Vector4(0, 0, -99, 0)) } }, lit = []; let left = EACH;
  const flame = () => {
    const g = new T.Group(), part = (geo, c) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c })); g.add(m); return m; };
    part(new T.CylinderGeometry(.05, .06, .3, 14), '#7a1c4a').position.y = .15;
    g.fire = part(new T.SphereGeometry(.06, 14, 10), '#ffe3d6'); g.fire.position.y = .42; g.fire.scale.y = 2.1; return g;
  };
  const out = f => { f.g.removeFromParent(); lit.splice(lit.indexOf(f), 1); };
  PLUG.add({
    id: 'candles', name: 'three candles', wings: ['ring', 'denon'], uniforms: u, over: 1, lit, get left() { return left; },
    paint: `for(int i=0;i<3;i++){float d=length(w-vec3(fAt[i].x,.3,fAt[i].z));
      c+=mix(cRose,vec3(1.,.8,.55),.45)*exp(-d*d*.34)*fAt[i].w*(.85+gr()*.14);}`,
    light(c) {
      if (!left || PLUG.still < .2) return false;                           // you have to stop to do it
      left--; const g = flame(), s = Math.sin(c.walker.yaw), k = Math.cos(c.walker.yaw);
      g.position.set(c.pos.x + s * .8, 0, c.pos.z + k * .8); c.scene.add(g);
      lit.push({ g, wing: c.id, x: c.pos.x, z: c.pos.z, yaw: c.walker.yaw, age: 0 }); return true;
    },
    after(c, dt) {
      if (PLUG.input.key.has('f')) { PLUG.input.key.delete('f'); this.light(c); }
      for (const f of [...lit]) if ((f.age += dt) > BURNS) out(f);
      u.fAt.value.forEach((v, i) => {
        const f = lit[i], flick = .82 + .18 * Math.sin(PLUG.now * 11 + i * 9) * Math.sin(PLUG.now * 7.3);
        if (f && f.wing === c.id) { v.set(f.g.position.x, 0, f.g.position.z, flick); f.g.fire.scale.x = flick; } else v.w = 0;
      });
    },
  });
  PLUG.listen('touched', c => {
    if (!PLUG.on.has('candles')) return; const f = lit.filter(f => f.wing === c.id).pop();
    if (f) { c.pos.x = f.x; c.pos.z = f.z; c.walker.yaw = f.yaw; c.walker.goal = null; out(f); if (c.dark) c.dark.want = 0; }
    else { left = EACH; if (!c.dark) treekid.go('island', { fall: true }); }   // Richelieu: v2 catches you and drops you itself
  });
}
