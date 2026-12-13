// Swinging ID card: drag to swing, tap or press Enter/Space to flip.
(() => {
  const stage = document.getElementById('id-stage');
  const card = document.getElementById('id-card');
  if (!stage || !card) return;

  const paths = ['lan-edge', 'lan-blue', 'lan-green', 'lan-white'].map(id => document.getElementById(id));
  const LENGTH = 200, GRAVITY = 0.6, DAMPING = 0.985, MAX_STRETCH = 1.15;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anchor = () => stage.clientWidth / 2;

  // Position of the clip, measured from the anchor
  let x = still ? 0 : 120, y = still ? LENGTH : 160;
  let px = x, py = y, angle = 0, drag = null;

  const pointer = e => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left - anchor(), y: e.clientY - r.top };
  };
  const flip = () => card.classList.toggle('flipped');

  card.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const p = pointer(e);
    drag = { dx: p.x - x, dy: p.y - y, sx: e.clientX, sy: e.clientY, tx: x, ty: y, moved: false };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', e => {
    if (!drag) return;
    const p = pointer(e);
    drag.tx = p.x - drag.dx;
    drag.ty = p.y - drag.dy;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
  });
  card.addEventListener('pointerup', () => {
    if (drag && !drag.moved) flip();
    drag = null;
  });
  card.addEventListener('pointercancel', () => { drag = null; });
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); }
  });

  function step() {
    const vx = (x - px) * DAMPING, vy = (y - py) * DAMPING;
    px = x; py = y;
    if (drag && drag.moved) {
      x = drag.tx; y = drag.ty;
    } else {
      x += vx; y += vy + GRAVITY;
    }
    // The strap can go slack but only stretches when dragged
    const dist = Math.hypot(x, y), max = drag ? LENGTH * MAX_STRETCH : LENGTH;
    if (dist > max) { x *= max / dist; y *= max / dist; }
  }

  function draw() {
    const a = anchor();
    const target = Math.atan2(-x, Math.max(y, 40));
    angle += (target - angle) * 0.15;
    card.style.transform = `translate(${a + x - card.offsetWidth / 2}px, ${y}px) rotate(${angle}rad)`;
    const sag = Math.max(0, LENGTH - Math.hypot(x, y)) * 0.6;
    const d = `M ${a} -20 Q ${a + x / 2} ${y / 2 + sag} ${a + x} ${y}`;
    paths.forEach(p => p && p.setAttribute('d', d));
  }

  // Fixed 60 steps per second, so fast screens do not swing faster
  let last = performance.now(), acc = 0;
  function loop(now) {
    acc += Math.min(now - last, 100);
    last = now;
    while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
    draw();
    requestAnimationFrame(loop);
  }
  draw();
  requestAnimationFrame(loop);
})();
