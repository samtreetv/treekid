// EVERY ARCH HAS A NOTE. Low at the door, high at the far end, so pitch tells you how deep you are. The left wall
// and the right wall have different voices, so you know which side. It's a map you can use with your eyes shut.
{
  const SCALE = [0, 3, 5, 7, 10], LOW = 110, REACH = 5.5;                 // a scale with no wrong notes, lowest note, metres
  const voices = new Map();
  const note = p => { const bay = p.id >> 1; return LOW * 2 ** ((SCALE[bay % 5] + 12 * Math.floor(bay / 5)) / 12); };
  PLUG.add({
    id: 'notes', name: 'every arch has a note', voices, note,
    after(c) {
      const s = PLUG.sound(); if (!s) return; const { ac, out } = s, k = this.k;
      for (const p of c.ports) {
        const dx = p.s * 3.1 - c.pos.x, dz = p.z - c.pos.z, d = Math.hypot(dx, dz); let v = voices.get(p.id);
        if (d > REACH) { if (v) { v.g.gain.setTargetAtTime(0, ac.currentTime, .3); v.o.stop(ac.currentTime + 2); voices.delete(p.id); } continue; }
        if (!v) {
          const o = ac.createOscillator(), g = ac.createGain(), s = ac.createStereoPanner();
          o.type = p.s < 0 ? 'triangle' : 'sawtooth'; o.frequency.value = note(p); g.gain.value = 0;
          o.connect(g).connect(s).connect(out); o.start(); voices.set(p.id, v = { o, g, s });
        }
        const to = Math.atan2(dx, dz) - c.walker.yaw;
        v.g.gain.setTargetAtTime(k * (p.s < 0 ? .13 : .045) * (1 - d / REACH) ** 2, ac.currentTime, .12); v.s.pan.setTargetAtTime(-Math.sin(to) * .8, ac.currentTime, .1);
      }
    },
    leave() { for (const v of voices.values()) v.o.stop(); voices.clear(); },
  });
}
