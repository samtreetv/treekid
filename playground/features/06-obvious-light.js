// THE OBVIOUS LIGHT. Help never arrives. But sometimes one light is plainly the one to follow.
// It doesn't know you're lost and it never answers you. It just happens, and you were there or you weren't.
{
  const QUIET = [28, 70], STAYS = 8;                                        // seconds between, seconds it lasts
  const u = { gAt: { value: new treekid.T.Vector4() } }, been = new Set(); let next = 14, left = 0;
  PLUG.add({
    id: 'obvious', name: 'the obvious light', uniforms: u,
    paint: `vec2 q=vec2(w.x-gAt.x,w.z-gAt.z);float g=exp(-dot(q,q)*.045);
      c*=mix(1.,.16+1.25*g,gAt.w);c+=vec3(1.,.93,.86)*g*g*gAt.w*(.20+gr()*.05)*smoothstep(5.2,.4,w.y);`,
    call(c) {                                                               // an arch you've never stood at, far but in sight
      const off = p => Math.abs(p.z - c.pos.z), p = c.ports.filter(p => !been.has(p.id)).sort((a, b) => off(b) - off(a));
      const near = p.filter(p => off(p) > 7 && off(p) < 24), t = near[Math.floor(Math.random() * near.length)] || p[0];
      if (t) { u.gAt.value.set(t.s * 3.1, 0, t.z, u.gAt.value.w); left = STAYS; this.to = t; }
    },
    after(c, dt) {
      for (const p of c.ports) if (Math.hypot(p.s * 3.1 - c.pos.x, p.z - c.pos.z) < 1.8) been.add(p.id);
      if (left > 0) left -= dt; else if ((next -= dt) < 0) { this.call(c); next = QUIET[0] + Math.random() * QUIET[1]; }
      u.gAt.value.w = PLUG.toward(u.gAt.value.w, left > 0 ? 1 : 0, left > 0 ? .9 : .5, dt);
    },
    leave() { u.gAt.value.w = 0; left = 0; },
  });
}
