(function () {
  var stage = document.getElementById('id-stage'), card = document.getElementById('id-card');
  if (!stage) return;
  var ids = ['lan-edge', 'lan-blue', 'lan-green', 'lan-white'].map(function (i) { return document.getElementById(i); });
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var N = 8, SEG = 26, HALF = 200, pts = [], drag = null, downAt, moved;
  function ax() { return stage.clientWidth / 2; }
  // Points 0..N-1 are the lanyard (last one is the clip); point N is the card's centre.
  for (var i = 0; i <= N; i++) {
    var x = ax() + (still ? 0 : i * 14), y = i < N ? i * SEG - 40 : (N - 1) * SEG - 40 + HALF;
    pts.push({ x: x, y: y, px: x, py: y });
  }
  function local(e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  card.addEventListener('pointerdown', function (e) {
    var p = local(e);
    drag = { dx: pts[N].x - p.x, dy: pts[N].y - p.y, x: pts[N].x, y: pts[N].y };
    downAt = p; moved = false; card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = local(e);
    if (Math.hypot(p.x - downAt.x, p.y - downAt.y) > 6) moved = true;
    drag.x = p.x + drag.dx; drag.y = p.y + drag.dy;
  });
  card.addEventListener('pointerup', function () { if (drag && !moved) card.classList.toggle('flipped'); drag = null; });
  card.addEventListener('pointercancel', function () { drag = null; });
  card.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flipped'); }
  });
  function step() {
    for (var i = 1; i <= N; i++) {
      var p = pts[i], vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + .6;
    }
    for (var k = 0; k < 30; k++) {
      pts[0].x = ax(); pts[0].y = -40;
      if (drag) { pts[N].x = drag.x; pts[N].y = drag.y; }
      for (var j = 0; j < N; j++) {
        var a = pts[j], b = pts[j + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
        var f = (d - (j < N - 1 ? SEG : HALF)) / d;
        var wa = j === 0 ? 0 : (drag && j + 1 === N ? 1 : .5), wb = drag && j + 1 === N ? 0 : 1 - wa;
        a.x += dx * f * wa; a.y += dy * f * wa; b.x -= dx * f * wb; b.y -= dy * f * wb;
      }
    }
  }
  function draw() {
    var c = pts[N - 1], m = pts[N], d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < N - 1; i++) d += ' Q' + pts[i].x + ' ' + pts[i].y + ' ' + (pts[i].x + pts[i + 1].x) / 2 + ' ' + (pts[i].y + pts[i + 1].y) / 2;
    d += ' L' + c.x + ' ' + c.y;
    ids.forEach(function (el) { el.setAttribute('d', d); });
    var angle = Math.atan2(c.x - m.x, m.y - c.y);
    card.style.transform = 'translate(' + (c.x - card.offsetWidth / 2) + 'px,' + c.y + 'px) rotate(' + angle + 'rad)';
  }
  (function loop() {
    if (still) { pts.forEach(function (p) { p.x = p.px = ax(); }); } else { step(); }
    draw(); requestAnimationFrame(loop);
  })();
})();
