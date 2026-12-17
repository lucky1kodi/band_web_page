// Decorative cursor trail and click splashes. No external libraries.
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !window.matchMedia('(pointer:fine)').matches) return;
  let last = 0;
  function drop(x, y, kind) {
    const el = document.createElement('i');
    el.className = `blood ${kind}`;
    const size = kind === 'splash' ? 12 + Math.random() * 23 : 5 + Math.random() * 9;
    const angle = Math.random() * Math.PI * 2;
    const distance = kind === 'splash' ? 8 + Math.random() * 35 : 0;
    el.style.cssText = `left:${x + Math.cos(angle)*distance}px;top:${y + Math.sin(angle)*distance}px;width:${size}px;height:${size * (0.7 + Math.random()*.7)}px;`;
    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove(), {once:true});
  }
  window.addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - last > 35) { drop(e.clientX, e.clientY, 'trail'); last = now; }
  }, {passive:true});
  window.addEventListener('pointerdown', e => {
    for (let i=0;i<9;i++) drop(e.clientX, e.clientY, 'splash');
  }, {passive:true});
})();