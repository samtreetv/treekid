// STILLNESS. This is the pray half of the name. Stop, and the hall opens: the dark backs off, colour goes cold
// and clear, and you can see the whole length of it. Move and it closes. Attention is the only torch there is.
{
  const COMES = [1.6, 7], u = { sK: { value: 0 }, sD: { value: 0 }, sAt: { value: new treekid.T.Vector3() } };   // seconds to begin, to be full
  PLUG.add({
    id: 'stillness', name: 'stillness', wings: ['ring', 'denon'], uniforms: u,
    paint: `float d=length(w.xz-sAt.xz);float far=mix(5.5,60.,sK*sK);
      c*=mix(1.,mix(.14,1.,smoothstep(far,far*.35,d+gr()*(1.-sK)*1.2)),sD);
      float l=dot(c,vec3(.42,.42,.16)),g=gr()*.05;vec3 m=mix(cInk,cDeep,smoothstep(.0,.26,l+g));
      m=mix(m,mix(cBlue,cTeal,.35)*1.15,smoothstep(.18,.52,l+g));m=mix(m,vec3(.88,.98,1.),smoothstep(.45,.92,l+g));
      c=mix(c,m,sK*mix(.55,.9,sD));`,
    after(c, dt) {
      u.sAt.value.copy(c.pos); u.sD.value = PLUG.toward(u.sD.value, this.k, 1, dt); const want = PLUG.ease(COMES[0], COMES[1], PLUG.still);
      u.sK.value = PLUG.toward(u.sK.value, want, want < u.sK.value ? 3.5 : 2, dt);   // slow to open, quick to close
      c.cam.fov *= 1 - .10 * u.sK.value;                                  // the eye leans in
    },
    leave() { u.sK.value = 0; },
  });
}
