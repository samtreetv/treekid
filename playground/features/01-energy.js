// THE ENERGY. Shadow, light, sound and time that roam the halls. In Richelieu it gathers around your Listener: the
// Listener is the body, this is everything you feel before you see it. In Denon it has no body, so it moves itself.
{
  const SIZE = 2.7, WANDER = .9, CURIOUS = 1.75, EARS = 16;                 // metres, metres a second, metres
  const e = { x: 0, z: 40, why: 'wander', goal: null, wait: 6, hit: 0, seen: 1, hold: 0 };
  const far = c => c.id === 'ring' ? 68 : 49, gap = c => Math.hypot(e.x - c.pos.x, e.z - c.pos.z);
  const pick = c => ({ x: (Math.random() * 2 - 1) * 2.2, z: 1 + Math.random() * (far(c) - 2) });
  const away = c => c.pos.z > far(c) / 2 ? 2 : far(c) - 2;
  let voice = null;
  const sing = ({ ac, out }) => {                                           // three notes that never quite agree
    const g = ac.createGain(), dull = ac.createBiquadFilter(), pan = ac.createStereoPanner();
    g.gain.value = 0; dull.type = 'lowpass';
    for (const [hz, off] of [[55, 0], [82.4, 5], [110.7, -7]]) {
      const o = ac.createOscillator(), v = ac.createGain();
      o.type = 'sawtooth'; o.frequency.value = hz; o.detune.value = off; v.gain.value = .3;
      o.connect(v).connect(dull); o.start();
    }
    dull.connect(pan).connect(g).connect(out); return { g, dull, pan };
  };
  PLUG.add({
    id: 'energy', name: 'the energy', wings: ['ring', 'denon'], state: e, over: 2,
    uniforms: { eAt: { value: new treekid.T.Vector4(0, 0, -99, 0) }, eHit: { value: 0 } },
    // shadow drinks the paint; light gathers on its edge; both keep v2's airbrush grain
    paint: `float d=length(w.xz-eAt.xz)+gr()*.24+.18*sin(w.y*2.+eAt.y);
      c*=mix(.04,1.,smoothstep(eAt.w*.30,eAt.w,d));
      c+=mix(cLilac,cRose,.5+.5*sin(eAt.y*.7+w.y*1.3))*exp(-pow((d-eAt.w*.92)*2.2,2.))*.55*smoothstep(.0,.8,eAt.w);
      c=mix(c,vec3(1.)-c,eHit);`,
    enter(c) { e.x = pick(c).x; e.z = away(c); e.goal = null; e.wait = 9; e.seen = 1; e.hold = e.out = 0; },
    leave() { voice?.g.gain.setTargetAtTime(0, voice.g.context.currentTime, .3); this.uniforms.eAt.value.set(0, 0, -99, 0); },
    time(c) { return e.wait > 0 || c.world.you?.want === 0 ? 1 : .35 + .65 * PLUG.ease(1.4, 6, gap(c)); },      // time thickens near it
    after(c, dt) {
      const u = this.uniforms.eAt.value, d = gap(c); e.hit = Math.max(0, e.hit - dt * 1.4); this.d = d;
      this.uniforms.eHit.value = PLUG.ease(0, 1, e.hit);
      if ((e.wait -= dt) > 0 || this.k < .05) { u.w = PLUG.toward(u.w, 0, 2, dt); this.d = 99; return; }
      const b = c.dark;                                                     // v2's Listener, when there is one
      if (b) {
        if (!b.want && b.up <= 0) { if (e.out) { e.out = 0; e.wait = 14 + Math.random() * 16; } else { c.world.come(); e.out = 1; } return; }
        e.x = b.x; e.z = b.z; e.why = Math.hypot(b.vx, b.vz) > 1 ? 'heard you' : 'wander';
        u.set(e.x, u.y + dt, e.z, PLUG.toward(u.w, SIZE * b.up, 1.5, dt)); this.hum(c, d, .6);
        if (d < .95 && PLUG.speed > .3 && e.hit <= 0) { e.hit = 1; PLUG.tell('touched', c); }   // still people aren't there
        return;
      }
      if (d < PLUG.noise * EARS) { e.goal = { x: c.pos.x, z: c.pos.z }; e.why = 'heard you'; }
      else if (!e.goal || Math.hypot(e.goal.x - e.x, e.goal.z - e.z) < .6) { e.goal = pick(c); e.why = 'wander'; }
      const a = Math.atan2(e.goal.x - e.x, e.goal.z - e.z), v = (e.why === 'wander' ? WANDER : CURIOUS) * dt * (1 - e.hold);
      e.x += Math.sin(a) * v; e.z += Math.cos(a) * v;
      u.set(e.x, u.y + dt, e.z, PLUG.toward(u.w, SIZE * e.seen, 1.5, dt));
      if (d < .9) {                                                         // it goes through you, and moves on
        e.hit = 1; e.goal = null; e.wait = 9; e.z = away(c); PLUG.tell('touched', c); return;
      }
      this.hum(c, d, 1);
    },
    hum(c, d, loud) {
      const s = PLUG.sound(); if (!s) return; voice ??= sing(s);
      const to = Math.atan2(e.x - c.pos.x, e.z - c.pos.z) - c.walker.yaw, front = .5 + .5 * Math.cos(to), t = s.ac.currentTime;
      voice.pan.pan.setTargetAtTime(-Math.sin(to) * .9, t, .08);            // you can point at it with your eyes shut
      voice.dull.frequency.setTargetAtTime(90 + 700 * front / (1 + d * .2), t, .1);   // muffled when it's behind you
      voice.g.gain.setTargetAtTime(loud * Math.min(.32, .8 / (1 + d * d * .09)), t, .1);
    },
  });
  PLUG.listen('noise', ({ x, z, loud }) => {                                // a clap, a skate: it goes to the sound
    const b = PLUG.here?.dark, q = b || e; if (Math.hypot(x - q.x, z - q.z) > loud) return;
    if (b) { b.tx = x; b.tz = z; } else { e.goal = { x, z }; e.why = 'heard that'; }
  });
}
