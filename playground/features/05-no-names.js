// NO NAMES. Nothing in the hall says what it is. A picture is only its colour until you stop in front of it
// and look. Then it comes into focus. Walk off and it lets go again.
{
  const BLUR = 34, LOOK_FOR = 2.6;                                          // how lost it is, seconds of looking
  const soft = (s, k) => {                                                  // k: 0 lost, 1 sharp
    const x = s.cv.getContext('2d'); x.filter = k > .98 ? 'none' : `blur(${(BLUR * (1 - k)).toFixed(1)}px)`;
    if (k > .98) x.drawImage(s.im, 0, 0, 384, 612); else x.drawImage(s.im, -40, -40, 464, 692);
    x.filter = 'none'; s.tx.needsUpdate = true; s.shown = k;
  };
  const plate = (c, p) => {
    const cv = document.createElement('canvas'); cv.width = 384; cv.height = 612;
    const tx = new c.T.CanvasTexture(cv); tx.colorSpace = c.T.SRGBColorSpace;
    return { im: p.u.t.value.image, cv, tx, k: 1, shown: -1, was: p.u.t.value };
  };
  PLUG.add({
    id: 'nonames', name: 'no names',
    enter(c) { for (const p of c.ports) p.plate ??= plate(c, p); },
    after(c, dt) {
      for (const p of c.ports) {
        const s = p.plate ??= plate(c, p);
        if (p.u.t.value !== s.tx) { s.im = p.u.t.value.image; s.was = p.u.t.value; p.u.t.value = s.tx; s.shown = -1; }  // a new picture arrived
        const d = Math.hypot(p.s * 3.1 - c.pos.x, p.z - c.pos.z), looking = d < 2.6 && PLUG.still > .4;
        const lost = PLUG.at('nonames', p.z), want = looking ? 1 : 1 - lost;
        s.k = Math.max(0, Math.min(1, s.k + Math.sign(want - s.k) * Math.min(Math.abs(want - s.k), dt / (looking ? LOOK_FOR : 1.6))));
        if (Math.abs(s.k - s.shown) > .02 || s.k !== s.shown && (s.k === 0 || s.k === 1)) soft(s, PLUG.ease(0, 1, s.k)), s.shown = s.k;
      }
    },
    leave(c) { for (const p of c.ports) if (p.plate && p.u.t.value === p.plate.tx) p.u.t.value = p.plate.was; },
  });
}
