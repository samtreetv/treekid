// TONIGHT. Everything at once would be noise, so this decides what lives where. The hall is four stretches, and each
// has one rule. A numbered disc deals the rules out. Same number, same building. Nobody's told their number: it's
// only in the address, so people find out what's in here by telling each other.
{
  const ALWAYS = ['heavy', 'push', 'clap', 'energy', 'others', 'lightning', 'candles', 'echo', 'obvious', 'back', 'behind', 'hours',
    'marks', 'line', 'sky', 'nonames', 'notes', 'pockets', 'stillness', 'bent', 'blind'];
  const RULES = [['nonames', 'notes'], ['bent'], ['pockets'], ['blind'], ['stillness']], CUT = [0, 17, 35, 52, 70], EDGE = 2.2;
  const dice = n => () => ((n = Math.imul(n ^ n >>> 15, 2246822519) + 1013904223 | 0) >>> 0) / 2 ** 32;
  const deal = n => { const r = dice(n * 7919 + 1), left = [...RULES]; return CUT.slice(0, 4).map(() => left.splice(Math.floor(r() * left.length), 1)[0]); };
  const D = window.TONIGHT = {
    on: false, number: 1, rules: [], deal,
    start(n = +(location.search.match(/disc=(\d+)/) || [])[1] || 1 + Math.floor(Math.random() * 9999)) {
      D.number = n; D.rules = deal(n); D.on = true; for (const id of ALWAYS) PLUG.use(id);
      try { history.replaceState(null, '', '?disc=' + n + location.hash); } catch { /* fine */ }
      PLUG.zone = (id, z) => {                                              // 1 in the middle of its stretch, 0 outside it
        const i = D.rules.findIndex(r => r.includes(id)); if (!RULES.flat().includes(id)) return PLUG.all[id].k;
        return i < 0 ? 0 : PLUG.ease(CUT[i] - EDGE, CUT[i] + EDGE, z) * (1 - PLUG.ease(CUT[i + 1] - EDGE, CUT[i + 1] + EDGE, z));
      };
    },
    stop() { D.on = false; PLUG.zone = null; for (const p of Object.values(PLUG.all)) p.k = 1; },
  };
  PLUG.add({
    id: 'tonight', name: 'tonight', wings: ['ring', 'denon', 'sully', 'island'],
    before(c) {
      if (!D.on) return; const z = c.pos?.z ?? 0;
      for (const id of RULES.flat()) PLUG.all[id].k = c.id === 'ring' ? PLUG.zone(id, z) : c.id === 'denon' && id === 'stillness' ? .55 : 0;
    },
  });
  PLUG.use('tonight');
}
