// FOUR POCKETS. The arches hold the light. Stand by one and you take it with you, and your robe turns its colour.
// Four pockets, no more. Each light lets you see further in the dark, and the arch it came from goes out.
{
  const ROOM = 4, HOLD = 1.3, T = treekid.T;                                // pockets, seconds of standing there
  const u = { kMe: { value: new T.Vector4() }, kOut: { value: new Float32Array(30) }, kCol: { value: new T.Vector3(1, .6, .7) },
    kDark: { value: 0 } }, held = []; let t = 0, armed = null, own = null;
  const colourOf = p => {                                                   // the picture's own strongest colour
    const c = document.createElement('canvas'); c.width = c.height = 12; const x = c.getContext('2d', { willReadFrequently: true });
    let best = [255, 111, 156], top = -1; try { x.drawImage(p.plate?.im || p.u.t.value.image, 0, 0, 12, 12); } catch { return best; }
    const d = x.getImageData(0, 0, 12, 12).data;
    for (let i = 0; i < d.length; i += 4) {
      const a = Math.max(d[i], d[i + 1], d[i + 2]), s = a - Math.min(d[i], d[i + 1], d[i + 2]) + a * .15;
      if (s > top) { top = s; best = [d[i], d[i + 1], d[i + 2]]; }
    }
    const k = 235 / Math.max(...best, 1); return best.map(v => Math.min(255, v * k * .8 + 40));
  };
  PLUG.add({
    id: 'pockets', name: 'four pockets', uniforms: u, held,
    // kMe.w is how far your own light reaches. kOut says which arches you've emptied. kDark is how dark this stretch is
    paint: `int k=int(clamp(floor(w.z/4.6),0.,14.))*2+(w.x>0.?1:0);float gone=0.;for(int i=0;i<30;i++)if(i==k)gone=kOut[i];
      float side=smoothstep(.6,2.6,abs(w.x));c*=mix(1.,.10,gone*side);
      float r=length(vec3(w.x-kMe.x,(w.y-1.2)*.6,w.z-kMe.z)),mine=smoothstep(kMe.w,kMe.w*.25,r+gr()*.35);
      float glow=side*(1.-gone)*.85*smoothstep(26.,4.,r);c*=mix(1.,.13+.87*max(mine,glow),kDark);
      c+=kCol*exp(-r*r*.42)*.030*(kMe.w-2.)*smoothstep(1.6,0.,w.y);`,
    empty() { held.length = 0; u.kOut.value.fill(0); },
    after(c, dt) {
      u.kDark.value = PLUG.toward(u.kDark.value, this.k, 1, dt); const last = held[held.length - 1];
      u.kMe.value.set(c.pos.x, 0, c.pos.z, PLUG.toward(u.kMe.value.w, 2.4 + 2.1 * held.length, 2, dt));
      if (last) u.kCol.value.lerp(new T.Vector3(...last.colour).multiplyScalar(1 / 255), 1 - Math.exp(-2 * dt));
      const robe = c.you?.children[0].material.uniforms.col.value;
      if (robe) { own ??= robe.clone(); robe.lerp(last ? new T.Color(...last.colour.map(v => v / 255)) : own, 1 - Math.exp(-1.6 * dt)); }
      const p = c.ports.find(p => Math.hypot(p.s * 2.5 - c.pos.x, p.z - c.pos.z) < 1.25);
      if (!p || !p.v) { t = 0; armed = null; return; }
      if (armed === p.id) return;                                           // walk off before it trades again
      if ((t = PLUG.still > .15 ? t + dt : 0) < HOLD) return;
      t = 0; armed = p.id; const i = held.findIndex(h => h.id === p.id);
      if (i >= 0) { held.splice(i, 1); u.kOut.value[p.id] = 0; PLUG.tell('gave', p); }              // put it back
      else if (held.length < ROOM) {
        held.push({ id: p.id, colour: colourOf(p), t: p.t }); u.kOut.value[p.id] = 1; PLUG.tell('took', p);
      }
    },
  });
  PLUG.listen('touched', () => { const h = held.pop(); if (h) u.kOut.value[h.id] = 0; });           // you lose the newest one
}
