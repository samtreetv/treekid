// ONLY IN LIGHTNING. In Denon the energy can't be seen. When the storm outside swells you see where it is, and while
// it's lit it can't move. Then the light goes, and it can. Your v2 storm, doing a second job.
PLUG.add({
  id: 'lightning', name: 'only in lightning', wings: ['denon'],
  before(c) {
    const s = PLUG.all.energy.state, b = c.world.storm?.ST.bolt.value || 0;
    s.seen = PLUG.ease(.06, .4, b); s.hold = PLUG.ease(.12, .45, b); this.b = b;
  },
  leave() { Object.assign(PLUG.all.energy.state, { seen: 1, hold: 0 }); },
});
