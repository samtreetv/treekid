// HEAVY BODY. Turn first, then go. No sidestep. The body takes a moment to start and a moment to stop.
// On a phone it's one thumb: left and right turn you, up and down move you.
{
  const TURN = 1.9, START = 2.2, STOP = 3.2, BACK = .42;                    // turn speed, then how fast it gives in
  let v = 0, r = 0;
  PLUG.add({
    id: 'heavy', name: 'heavy body', wings: ['ring', 'denon', 'sully', 'island'],
    enter() { v = r = 0; },
    move(c, dt, hit) {                                                      // takes the place of v2's own walking
      const { key, x, y } = PLUG.input, any = (...k) => k.some(q => key.has(q)) ? 1 : 0;
      const turn = any('d', 'arrowright', 'e') - any('a', 'arrowleft', 'q') + x;
      const go = Math.max(-1, Math.min(1, any('w', 'arrowup') - any('s', 'arrowdown') + y));
      v = PLUG.toward(v, go * (go < 0 ? BACK : 1) * c.walker.speed, go ? START : STOP, dt);
      r = PLUG.toward(r, turn * TURN / (1 + Math.abs(v) * .22), 6, dt);     // the faster you go, the wider you turn
      const was = c.pos.clone(); c.walker.yaw -= r * dt;
      c.pos.x += Math.sin(c.walker.yaw) * v * dt; c.pos.z += Math.cos(c.walker.yaw) * v * dt;
      c.walker.moved = Math.abs(v) > .05; hit(c.pos, was);
    },
    after(c, dt) {
      if (!c.you) return; this.face = (this.face ?? 0) + PLUG.turn(this.face ?? 0, c.walker.yaw) * (1 - Math.exp(-7 * dt));
      c.you.rotation.y = this.face; c.you.rotation.x += v * .03; c.you.rotation.z += r * v * .06;   // lean into it
    },
  });
}
