// THE WAY BACK. Turn around and it isn't the same hall. The light swaps sides: walls that were cold are lit,
// arches that burned go cool. Same building, same pictures, other light. That's the whole idea of it.
{
  const u = { wB: { value: 0 } };
  PLUG.add({
    id: 'back', name: 'the way back', wings: ['ring', 'denon'], uniforms: u,
    paint: `float lamp=max(c.r-c.b*.55,0.),wall=max(c.b-c.r*.55,0.),l=min(c.r,min(c.g,c.b));     // what's lit, what isn't
      vec3 o=cInk+mix(cPlum,cPink,wall)*wall*1.05+mix(cTeal,vec3(.86,.97,.93),lamp*.7)*lamp*1.15+l*.35;
      c=mix(c,o,wB);                                                        // the same paint, light and wall traded`,
    after(c, dt) {
      const f = Math.cos(c.walker.yaw); if (Math.abs(f) > .15) this.want = f < 0 ? 1 : 0;
      u.wB.value = PLUG.toward(u.wB.value, (this.want || 0) * this.k, 1.6, dt);
    },
    leave() { u.wB.value = 0; this.want = 0; },
  });
}
