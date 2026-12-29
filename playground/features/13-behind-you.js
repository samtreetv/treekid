// BEHIND YOU. While your back is turned, two pictures trade places. Nothing tells you. You only find out if
// you were paying attention. It never moves anything you can see, and it keeps a true record of what it did.
{
  const EVERY = 24, log = []; let t = EVERY;
  PLUG.add({
    id: 'behind', name: 'behind you', log,
    after(c, dt) {
      if ((t -= dt) > 0) return;
      const at = new c.T.Vector3(), unseen = c.ports.filter(p => {
        if (!p.v) return false; at.set(p.s * 3.1, 1.6, p.z).project(c.cam);     // off the screen, or behind the lens
        return at.z > 1 || Math.abs(at.x) > 1.25;
      });
      if (unseen.length < 2) return;                                      // it waits until it can do it honestly
      const a = unseen.splice(Math.floor(Math.random() * unseen.length), 1)[0], b = unseen[Math.floor(Math.random() * unseen.length)];
      if (this.k < .5) return; [a.v, b.v] = [b.v, a.v]; [a.t, b.t] = [b.t, a.t];
      const [x, y] = [a.plate, b.plate]; if (x && y) [x.im, y.im, x.shown, y.shown] = [y.im, x.im, -1, -1];
      else [a.u.t.value, b.u.t.value] = [b.u.t.value, a.u.t.value];
      log.push({ when: Math.round(PLUG.now), a: a.id, b: b.id, now: [a.t, b.t] }); t = EVERY; PLUG.tell('moved', log[log.length - 1]);
    },
  });
}
