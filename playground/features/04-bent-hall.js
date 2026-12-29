// BENT HALL. The hall is straight. It stops looking straight. It curls away from you, so its end is never
// in sight and there's always a corner. Nothing is rebuilt: the walls are moved as they're drawn.
{
  const CURL = .013, SWAY = .11;                                            // how hard it curls, how often it changes side
  const u = { bAt: { value: 0 }, bK: { value: 0 } };
  PLUG.add({
    id: 'bent', name: 'bent hall', uniforms: u,
    bend: 'float q=w.z-bAt;w.x+=bK*q*q;w.y-=abs(bK)*.10*q*q;',              // near you: straight. far away: gone
    enter(c) {
      c.scene.traverse(o => {                                               // the floor is one sheet: cut it so it can bend
        const g = o.geometry?.parameters; if (!o.material?.uniforms?.tM || !(g?.height > 20) || o.userData.cut) return;
        o.userData.cut = 1; o.geometry = new c.T.PlaneGeometry(g.width, g.height, 1, 160);
      });
    },
    after(c, dt) {
      u.bAt.value = c.pos.z; const side = Math.sin(c.pos.z * SWAY) >= 0 ? 1 : -1;
      u.bK.value = PLUG.toward(u.bK.value, CURL * side * this.k, .5, dt);
    },
    leave() { u.bK.value = 0; },
  });
}
