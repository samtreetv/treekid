// CLAP. Space, or tap your own body. A wave of light runs down the hall and shows you everything it touches,
// for as long as it touches it. The echo that comes back is real: the later it lands, the further the end wall is.
{
  const FAST = 15, T = treekid.T, u = { cAt: { value: new T.Vector4(0, 0, 0, -1) } };             // metres a second
  const smack = ({ ac, out }, at, vol, dark) => {
    const n = ac.sampleRate * .09 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * 7);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass';
    f.frequency.value = dark; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(at);
  };
  PLUG.add({
    id: 'clap', name: 'clap', wings: ['ring', 'denon'], uniforms: u, over: 1,
    paint: `float r=length(w-vec3(cAt.x,1.3,cAt.z)),t=r-cAt.w*${FAST}.;float band=cAt.w<0.?0.:exp(-t*t*.34)+.42*smoothstep(-10.,0.,t)*step(t,0.);
      band*=exp(-cAt.w*.42)*(1.+gr()*.16);c=1.-(1.-c)*(1.-clamp(c*2.8+mix(cTeal,vec3(.9,1.,1.),exp(-t*t*1.6))*.46,0.,1.)*clamp(band,0.,1.));`,
    do(c) {
      if (u.cAt.value.w >= 0 && u.cAt.value.w < 1.1) return; u.cAt.value.set(c.pos.x, 0, c.pos.z, 0);
      PLUG.tell('noise', { x: c.pos.x, z: c.pos.z, loud: 60 }); const s = PLUG.sound(); if (!s) return;
      const ahead = Math.cos(c.walker.yaw) > 0 ? (c.id === 'ring' ? 69 : 50) - c.pos.z : c.pos.z, t = s.ac.currentTime;
      smack(s, t, .5, 6000); smack(s, t + 2 * ahead / 343, .22, 1500); smack(s, t + 2 * 6.2 / 343, .12, 3000);
    },
    after(c, dt) {
      if (PLUG.input.key.has(' ')) { PLUG.input.key.delete(' '); this.do(c); }
      if (u.cAt.value.w >= 0) u.cAt.value.w += dt; if (u.cAt.value.w > 7) u.cAt.value.w = -1;
    },
    leave() { u.cAt.value.w = -1; },
  });
  // a finger on your own body: a tap is a clap, holding it lights a candle
  let down = 0; const onYou = e => {
    const c = PLUG.here; if (!c?.you) return null; const p = new T.Vector3(c.pos.x, 1.1, c.pos.z).project(c.cam);
    return p.z < 1 && Math.hypot((p.x + 1) / 2 * innerWidth - e.clientX, (1 - p.y) / 2 * innerHeight - e.clientY) < 64 ? c : null;
  }, v = document.querySelector('#c');
  v.addEventListener('pointerdown', e => { down = onYou(e) ? performance.now() : 0; });
  v.addEventListener('pointerup', e => {
    const c = down && onYou(e); if (!c) return;
    if (performance.now() - down > 550) PLUG.all.candles?.light(c); else if (PLUG.on.has('clap')) PLUG.all.clap.do(c);
  });
}
