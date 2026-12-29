// PUSH. This is the kidz half of the name. Hold Shift (or hold the stick all the way up) and you pick up speed like
// a board on marble. You leave a line of light behind you. It's fast, it's beautiful, and everything hears it.
{
  const TOP = 2.7, T = treekid.T, N = 24, u = { pT: { value: Array.from({ length: N }, () => new T.Vector4(0, 0, -99, 0)) } };
  let i = 0, roll = null, joint = 0;
  const wheels = ({ ac, out }) => {                                         // urethane on stone: soft noise, and a tick at each joint
    const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0); let q = 0;
    for (let k = 0; k < d.length; k++) { q = (q + .06 * (Math.random() * 2 - 1)) / 1.06; d[k] = q * 3; }
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; n.loop = true;
    f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; g.gain.value = 0; n.connect(f).connect(g).connect(out); n.start();
    return { f, g, tick(at) { const o = ac.createOscillator(), v = ac.createGain(); o.type = 'square'; o.frequency.value = 190;
      v.gain.setValueAtTime(.07, at); v.gain.exponentialRampToValueAtTime(.0005, at + .05); o.connect(v).connect(out); o.start(at); o.stop(at + .06); } };
  };
  PLUG.add({
    id: 'push', name: 'push', wings: ['ring', 'denon'], uniforms: u, over: 1,
    paint: `if(w.y<.4){float s=0.;for(int i=0;i<${N};i++){vec2 q=w.xz-pT[i].xz;s+=exp(-dot(q,q)*11.)*pT[i].w;}
      s=min(s*(1.+gr()*.22),1.5);c=1.-(1.-c)*(1.-clamp(mix(mix(cBlue,cTeal,.4)*1.3,vec3(.95,1.,.99),smoothstep(.35,1.2,s))*s,0.,1.));}`,
    after(c, dt) {
      const hold = PLUG.input.key.has('shift') || PLUG.input.y > .93, on = hold && PLUG.speed > .6;
      PLUG.boost = PLUG.toward(PLUG.boost, on ? TOP : 1, on ? .55 : 1.4, dt); const fast = PLUG.ease(1.25, 2.3, PLUG.boost);
      const last = u.pT.value[(i + N - 1) % N];
      if (fast > .05 && Math.hypot(last.x - c.pos.x, last.z - c.pos.z) > .34) u.pT.value[i = (i + 1) % N, (i + N - 1) % N].set(c.pos.x, 0, c.pos.z, fast);
      for (const p of u.pT.value) p.w *= Math.exp(-dt * .34);
      c.cam.fov *= 1 + .16 * fast;                                          // the room stretches
      if (fast > .4 && (this.told = (this.told || 0) - dt) < 0) { this.told = 1; PLUG.tell('noise', { x: c.pos.x, z: c.pos.z, loud: 34 }); }
      const s = PLUG.sound(); if (!s) return; roll ??= wheels(s); const t = s.ac.currentTime;
      roll.g.gain.setTargetAtTime(.5 * fast, t, .08); roll.f.frequency.setTargetAtTime(260 + 90 * PLUG.speed, t, .1);
      const j = Math.floor(c.pos.z / 2.3); if (j !== joint && fast > .2) { roll.tick(t); roll.tick(t + .55 / PLUG.speed); } joint = j;
    },
    leave() { PLUG.boost = 1; roll?.g.gain.setTargetAtTime(0, roll.g.context.currentTime, .1); },
  });
}
