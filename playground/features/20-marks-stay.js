// MARKS STAY. Whatever you spray on Denon's walls is still there when you come back tomorrow. In a building with no
// signs, the only signs are the ones you left. They're kept in this browser and nowhere else.
{
  const T = treekid.T, seen = new WeakSet(); let map = null;
  PLUG.add({
    id: 'marks', name: 'marks stay', wings: ['denon'],
    enter(c) {
      if (this.back) return; this.back = 1; const kept = PLUG.memory('marks') || [];
      const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fff';
      for (let i = 0; i < 420; i++) {
        const a = i * 2.4, r = Math.sqrt(i / 420) * 58; x.globalAlpha = r < 34 ? .9 : .4;
        x.beginPath(); x.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, r < 34 ? 7 : 1 + i % 3 * .8, 0, 7); x.fill();
      }
      map = new T.CanvasTexture(cv);
      for (const k of kept) {
        const m = new T.Mesh(new T.PlaneGeometry(.55, .55), new T.MeshBasicMaterial({ map, color: k.c, transparent: true,
          depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, opacity: .85 }));
        m.position.fromArray(k.p); m.quaternion.fromArray(k.q); m.scale.setScalar(k.s); m.renderOrder = 2; seen.add(m); c.scene.add(m);
      }
      this.count = kept.length;
    },
    after(c) {                                                              // notice new paint, write it down
      for (const o of c.scene.children) if (o.isMesh && o.material.polygonOffset && !seen.has(o)) {
        seen.add(o); const kept = PLUG.memory('marks') || [];
        kept.push({ p: o.position.toArray().map(v => +v.toFixed(3)), q: o.quaternion.toArray().map(v => +v.toFixed(3)),
          s: +o.scale.x.toFixed(2), c: '#' + o.material.color.getHexString() });
        PLUG.memory('marks', kept.slice(-160)); this.count = kept.length;
      }
    },
  });
}
