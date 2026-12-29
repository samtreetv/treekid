// THEY LOOK BACK. The beings in the hall mind their own business. Stand still long enough and, one after another, they
// turn around and look at you. Move and they go back to the pictures. (Sinking before the Listener comes is v2's own.)
{
  const turned = new Map();
  PLUG.add({
    id: 'others', name: 'they look back',
    after(c, dt) {
      c.others.forEach((o, i) => {
        const near = Math.hypot(o.position.x - c.pos.x, o.position.z - c.pos.z) < 14 && !(c.dark?.up > 0);
        const q = turned.get(o) || { a: 0 };
        q.a = PLUG.toward(q.a, near ? PLUG.ease(3 + i * .8, 5 + i * .8, PLUG.still) : 0, near ? 1.1 : 3, dt);
        o.rotation.y += PLUG.turn(o.rotation.y, Math.atan2(c.pos.x - o.position.x, c.pos.z - o.position.z)) * q.a;
        turned.set(o, q);
      });
      this.watching = [...turned.values()].filter(q => q.a > .5).length;
    },
  });
}
