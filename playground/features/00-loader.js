// LOADER. Hooks features onto treekid v2 from the outside. v2's own files are never edited.
// Load this first, then any feature files, then PLUG.use('energy') to switch one on.
(() => {
  const key = new Set(), ears = {}, born = performance.now();
  const P = window.PLUG = {
    all: {}, on: new Set(),                        // every feature, and the ones switched on
    speed: 0, noise: 0, still: 0, boost: 1,        // what the building can sense about the visitor
    here: null, now: 0, input: { key, x: 0, y: 0 },
    add(p) { P.all[p.id] = Object.defineProperties({ wings: ['ring'], uniforms: {}, k: 1 }, Object.getOwnPropertyDescriptors(p)); },
    use(id, yes = true) {
      const p = P.all[id]; if (!p || yes === P.on.has(id)) return;
      if (yes) { P.on.add(id); if (P.here && fits(p)) p.enter?.(P.here); }
      else { P.on.delete(id); if (P.here && fits(p)) p.leave?.(P.here); }
      for (const w of Object.values(treekid.worlds)) P.dress(w);
    },
    at: (id, z) => P.on.has(id) ? P.zone ? P.zone(id, z) : P.all[id].k : 0,   // how strong a feature is at this spot
    tell(what, info) { for (const f of ears[what] || []) f(info); },          // features talk through these two
    listen(what, f) { (ears[what] ??= []).push(f); },
    sound() { const s = window.apollonSound; return s?.ac?.state === 'running' ? { ac: s.ac, out: s.out } : null; },
    ease: (a, b, x) => (x = Math.min(1, Math.max(0, (x - a) / (b - a))), x * x * (3 - 2 * x)),
    toward: (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt)),
    turn: (a, b) => ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI,
    memory(name, v) {                              // small things this browser keeps between visits
      try { if (v !== undefined) localStorage.setItem('kp.play.' + name, JSON.stringify(v));
        return JSON.parse(localStorage.getItem('kp.play.' + name)); } catch { return v ?? null; }
    },
  };
  const fits = p => p.wings.includes(P.here?.id);
  const live = () => [...P.on].map(i => P.all[i]).filter(fits);

  // ---- the visitor's hands: keys, the round stick, or a gamepad
  addEventListener('keydown', e => { if (!e.repeat && !e.metaKey && !e.ctrlKey) key.add(e.key.toLowerCase()); });
  addEventListener('keyup', e => key.delete(e.key.toLowerCase()));
  addEventListener('blur', () => key.clear());
  const pad = document.querySelector('#stick'), stick = { x: 0, y: 0 }, one = v => Math.max(-1, Math.min(1, v));
  const push = e => {
    const r = pad.getBoundingClientRect(), k = r.width * .42;
    stick.x = one((e.clientX - r.left - r.width / 2) / k); stick.y = one(-(e.clientY - r.top - r.height / 2) / k);
    if (Math.abs(stick.x) < .15) stick.x = 0; if (Math.abs(stick.y) < .12) stick.y = 0;
  };
  pad.addEventListener('pointerdown', push);
  pad.addEventListener('pointermove', e => { if (e.buttons || e.pressure) push(e); });
  for (const e of ['pointerup', 'pointercancel']) pad.addEventListener(e, () => { stick.x = stick.y = 0; });
  const hands = () => {
    const g = [...navigator.getGamepads?.() || []].find(q => q?.connected), dead = v => Math.abs(v || 0) < .16 ? 0 : v;
    P.input.x = stick.x || dead(g?.axes[0]); P.input.y = stick.y || -dead(g?.axes[1]);
  };

  // ---- the paint. Every airbrushed surface in v2 ends in fin(). Features get their say just before it.
  P.dress = w => {
    const id = Object.keys(treekid.worlds).find(k => treekid.worlds[k] === w);
    const ps = [...P.on].map(i => P.all[i]).filter(p => p.wings.includes(id)).sort((a, b) => (a.over || 0) - (b.over || 0));  // darkness, then lights
    const uni = Object.assign({}, ...ps.map(p => p.uniforms));
    const kind = v => v.isVector4 ? 'vec4' : v.isVector3 || v.isColor ? 'vec3' : 'float';
    const say = Object.entries(uni).map(([n, u]) => Array.isArray(u.value) || ArrayBuffer.isView(u.value)
      ? `uniform ${kind(u.value[0])} ${n}[${u.value.length}];` : `uniform ${kind(u.value)} ${n};`).join('');
    const bend = `vec3 bend(vec3 w){${ps.map(p => p.bend || '').join('')}return w;}`;
    w.scene.traverse(o => {
      const m = o.material; if (!m?.fragmentShader?.includes('vec3 fin(vec3 c){') || o.parent === w.dark?.g) return;
      const src = m.userData.src ??= { f: m.fragmentShader, v: m.vertexShader };
      const at = src.f.match(/varying vec3[^;]*\b(vW|w)\b/)?.[1];           // where this pixel is in the room
      if (!at || !ps.length && m.fragmentShader === src.f) return;
      const paint = ps.filter(p => p.paint).map(p => `{${p.paint}\n}`).join('\n');
      m.fragmentShader = src.f.replace('vec3 fin(vec3 c){',
        `${say}${bend}vec3 paint(vec3 c,vec3 w){${paint}return c;}\nvec3 fin(vec3 c){c=paint(c,${at});`)
        .replace(/mirrorAt\((w|vW),/g, 'mirrorAt(bend($1),');
      m.vertexShader = src.v.replace('void main(){', `${say}${bend}\nvoid main(){`)
        .replace(/viewMatrix\*vec4\((w|vW),1\.\)/, 'viewMatrix*vec4(bend($1),1.)');
      Object.assign(m.uniforms, uni); m.needsUpdate = true;
    });
  };

  // ---- the hook: wrap each wing's own update, once
  function wrap(id, w) {
    if (w.plugged) return; w.plugged = true;
    const update = w.update, walk = w.walker?.step.bind(w.walker), being = o => o.children[0]?.material?.uniforms?.col;
    const c = { id, world: w, cam: w.cam, scene: w.scene, walker: w.walker, pos: w.walker?.pos,
      ports: w.ports || [], others: [], you: null, dark: null, T: treekid.T, pace: w.walker?.speed };
    if (walk) w.walker.step = (dt, hit) => {
      const p = live().find(p => p.move); w.walker.speed = c.pace * P.boost;
      p && !w.walker.goal ? p.move(c, dt, hit) : walk(dt, hit);              // floating to a spot stays v2's own
    };
    let old = null;
    w.update = dt => {
      c.look = treekid.worlds.island?.look3 || c.look; c.mode = w.mode || 'walk';      // look: v2's shared colours
      if (P.here !== c) {
        for (const p of live()) p.leave?.(P.here);
        P.here = c; old = null; P.still = 0; P.speed = 0;
        for (const p of live()) p.enter?.(c);
      }
      hands(); let slow = 1; for (const p of live()) slow *= p.time?.(c, dt) ?? 1;      // features may thicken time
      for (const p of live()) p.before?.(c, dt);
      update(dt * slow); if (P.here !== c) return;
      if (c.pos) {
        const v = old ? Math.hypot(c.pos.x - old[0], c.pos.z - old[1]) / Math.max(dt, .001) : 0;
        old = [c.pos.x, c.pos.z]; if (v < 20) P.speed = P.toward(P.speed, v, 10, dt);
        P.noise = Math.min(1, P.speed / 5); P.still = P.speed < .15 ? P.still + dt : 0;
      }
      c.you = w.you?.g || null; c.dark = w.dark || null;                    // your robe, and the Listener
      c.others = w.scene.children.filter(o => o.isGroup && !o.userData.plug && being(o) && o !== c.you && o !== c.dark?.g);
      for (const p of live()) p.after?.(c, dt);
    };
    P.dress(w);
  }
  (function watch() {
    if (window.treekid) for (const id in treekid.worlds) wrap(id, treekid.worlds[id]);
    P.now = (performance.now() - born) / 1000; requestAnimationFrame(watch);
  })();
})();
