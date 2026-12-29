// LAB. A plain test panel, not part of the art. P (or the small word top right) opens it.
{
  const box = document.createElement('div'); box.id = 'lab'; box.className = 'hud';
  box.innerHTML = `<style>#lab{position:fixed;right:max(18px,env(safe-area-inset-right));top:calc(max(16px,env(safe-area-inset-top)) + 46px);z-index:14;
    font:400 17px "Helvetica Neue",Helvetica,Arial,sans-serif;text-align:right}
    #lab button{display:block;margin-left:auto;min-height:44px;border:0;background:none;color:#8fd0cf;font:inherit;cursor:pointer;padding:0 6px;
    text-shadow:0 0 8px #000,0 0 3px #000}#lab button.on{color:#ff9db4}#lab button:focus-visible{outline:2px solid #c3dc86;border-radius:6px}
    #lab .in{display:none;max-height:calc(100vh - 330px);overflow:auto;background:#060607e0;border-radius:14px;padding:4px 10px}#lab.open .in{display:block}</style>
    <button aria-expanded="false">playground</button><div class="in"></div>`;
  document.body.append(box); const top = box.querySelector('button'), list = box.querySelector('.in');
  const row = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; b.className = on ? 'on' : ''; b.onclick = () => { f(); draw(); }; return b; };
  const draw = () => list.replaceChildren(
    row(TONIGHT.on ? `● tonight, disc ${TONIGHT.number}` : '○ tonight (all of it, dealt out)', TONIGHT.on, () => TONIGHT.on ? off() : TONIGHT.start()),
    row('deal another disc', false, () => TONIGHT.start(1 + Math.floor(Math.random() * 9999))), row('everything off', false, off),
    ...Object.values(PLUG.all).filter(p => p.id !== 'tonight').map(p => row((PLUG.on.has(p.id) ? '● ' : '○ ') + p.name, PLUG.on.has(p.id), () => {
      if (TONIGHT.on) off(); PLUG.use(p.id, !PLUG.on.has(p.id)); })));
  const off = () => { TONIGHT.stop(); for (const id of [...PLUG.on]) if (id !== 'tonight') PLUG.use(id, false); };
  const flip = () => { top.setAttribute('aria-expanded', box.classList.toggle('open')); draw(); };
  top.onclick = flip; addEventListener('keydown', e => { if (e.key.toLowerCase() === 'p' && !e.metaKey && !e.ctrlKey) flip(); });
  if (!/off/.test(location.search)) TONIGHT.start();                          // the playground opens with everything on
}
