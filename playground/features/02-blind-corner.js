// BLIND CORNER. The camera stops following you. It's nailed to the building, and it cuts.
// You're a body in a room now, not an eye that floats behind one. What's outside the frame stays outside.
{
  const EVERY = 9.2;                                                        // one shot for every two bays
  // each shot: where the camera is nailed, and what it stares at. z counts from the start of its stretch
  const SHOTS = [
    { at: [-2.72, .34, -1.6], see: [1.5, 1.25, 7.5], fov: 58 },             // on the floor behind a pier
    { at: [2.55, 5.5, 10.2], see: [-.9, .1, 3.2], fov: 50 },                // up on the cornice, looking back at you
    { at: [2.85, 1.5, 2.0], see: [-2.2, 1.0, 6.4], fov: 66 },               // pressed into the wall, looking across
    { at: [.0, .16, 12.0], see: [.25, 1.15, 0], fov: 38 },                  // far off, low, through the reflection
  ];
  let now = -1;
  PLUG.add({
    id: 'blind', name: 'blind corner',
    enter() { now = -1; },
    after(c) {
      if (this.k < .5) { now = -1; return; }
      const z = c.pos.z, want = Math.floor(z / EVERY);
      if (now < 0 || Math.abs(z - (now + .5) * EVERY) > EVERY / 2 + .5) now = want;    // no flicker on the line
      const s = SHOTS[now % 4], z0 = now * EVERY, flip = now % 8 > 3 ? -1 : 1, Z = v => Math.min(68.6, Math.max(.4, z0 + v));
      c.cam.position.set(s.at[0] * flip, s.at[1], Z(s.at[2])); c.cam.up.set(0, 1, 0);
      c.cam.lookAt(s.see[0] * flip, s.see[1], Z(s.see[2]) + (s.see[2] > s.at[2] ? .1 : -.1));
      c.cam.fov = innerWidth < innerHeight ? Math.min(92, s.fov * 1.45) : s.fov;
    },
  });
}
