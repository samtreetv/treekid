// THE LIGHT YOU BRING OUT. Leave with lights in your pockets and they go up over the island and stay there. Every
// visit adds to them. The first time the sky is empty. After a year it's a sky, and it's made of what you looked at.
{
  const T = treekid.T; let sky = null, fresh = 0, rise = 1;
  const place = i => { const a = i * 2.39996, r = 3 + Math.sqrt(i + 1) * 1.2;
    return [Math.cos(a) * r - 2, 5.6 + (i * 7 % 11) * .33, Math.sin(a) * r * .8]; };
  PLUG.add({
    id: 'sky', name: 'the light you bring out', wings: ['island'],
    enter(c) {
      const kept = PLUG.memory('sky') || [], held = PLUG.all.pockets?.held || []; fresh = held.length;
      if (fresh) { PLUG.memory('sky', kept.concat(held.map(h => h.colour.map(Math.round))).slice(-400)); PLUG.all.pockets.empty(); rise = 0; }
      this.draw(c, PLUG.memory('sky') || kept);
    },
    draw(c, all) {
      sky?.removeFromParent(); this.count = all.length; if (!all.length) return;
      const g = new T.BufferGeometry(), size = all.map((_, i) => .75 + (i * 37 % 10) * .05);
      g.setAttribute('position', new T.Float32BufferAttribute(all.flatMap((_, i) => place(i)), 3));
      g.setAttribute('col', new T.Float32BufferAttribute(all.flat().map(v => v / 255), 3));
      g.setAttribute('sz', new T.Float32BufferAttribute(size, 1)); g.setAttribute('n', new T.Float32BufferAttribute(all.map((_, i) => i), 1));
      sky = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: { value: 0 }, up: { value: 1 }, from: { value: all.length - fresh }, h: { value: 900 } },
        vertexShader: `attribute vec3 col;attribute float sz,n;uniform float t,up,from,h;varying vec3 vc;varying float a;void main(){vec3 p=position;
          float mine=step(from,n),k=mine>.5?up:1.;p=mix(vec3(-4.6,2.6,0.),p,k);p.y+=sin(t*.5+n*2.)*.12;vc=col;a=(.7+.3*sin(t*(.6+fract(n*.37))+n))*(1.+mine*(1.-k)*2.);
          vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(90.,sz*h/-v.z*1.7);}`,
        fragmentShader: `varying vec3 vc;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;
          float g=exp(-r*r*5.)*.55+exp(-r*r*60.)*1.4;gl_FragColor=vec4(vc*vc*g*a*smoothstep(1.,.7,r),1.);}` }));
      sky.frustumCulled = false; sky.renderOrder = 12; c.scene.add(sky);
    },
    after(c, dt) {
      if (!sky) return; rise = Math.min(1, rise + dt / 4.5); const u = sky.material.uniforms;
      u.t.value = PLUG.now; u.up.value = PLUG.ease(0, 1, rise); u.h.value = treekid.R.domElement.height;
    },
  });
}
