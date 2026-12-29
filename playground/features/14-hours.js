// HOURS. The building keeps your real time. Its colours turn through the day in pairs, and so does the light.
// Two people who went at different hours were in different buildings, and will argue about it.
{
  const PAIRS = [                                                         // hour, light, its heart, wall, wall's shadow
    [0, '#8e7bff', '#d9ccff', '#1f6f8f', '#0b2c4a'], [6, '#ff9a62', '#ffd9b8', '#6b5aa8', '#2a1c52'],   // violet/deep sea, soft orange/dark purple
    [12, '#e9f4ee', '#ffffff', '#3f9a78', '#0f4a3c'], [18, '#f4467c', '#ff9db4', '#2f74ad', '#123a78'], // white/green, v2's own pink/blue
  ];
  const T = treekid.T, NAMES = ['cPink', 'cRose', 'cBlue', 'cDeep']; let was = null;
  PLUG.add({
    id: 'hours', name: 'hours', wings: ['ring', 'denon', 'sully', 'island'], hour: null,  // set hour to try another time
    after(c, dt) {
      if (!c.look) return; const d = new Date(), h = this.hour ?? d.getHours() + d.getMinutes() / 60;
      was ??= NAMES.map(n => c.look[n].value.clone());
      const i = Math.floor(h / 6) % 4, a = PAIRS[i], b = PAIRS[(i + 1) % 4], k = PLUG.ease(3.5, 6, h % 6);
      NAMES.forEach((n, j) => {
        const want = new T.Color(a[j + 1]).convertLinearToSRGB().lerp(new T.Color(b[j + 1]).convertLinearToSRGB(), k);
        c.look[n].value.lerp(want, 1 - Math.exp(-dt * 1.2));
      });
    },
    leave(c) { if (was && c?.look && !PLUG.on.has('hours')) NAMES.forEach((n, j) => c.look[n].value.copy(was[j])); },
  });
}
