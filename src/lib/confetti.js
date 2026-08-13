export function burstConfetti(colors = ["#fb923c", "#fbbf24", "#ffffff"]) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:80";
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const resize = () => {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const pieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * 80,
    r: 4 + Math.random() * 6,
    vy: 2.4 + Math.random() * 3.4,
    vx: -1.6 + Math.random() * 3.2,
    rot: Math.random() * Math.PI,
    vr: -0.18 + Math.random() * 0.36,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  const floor = window.innerHeight + 24;
  const frameMs = 1000 / 60;
  let raf = 0;
  let last = performance.now();
  const draw = (now) => {
    // Velocities are 60fps steps; scale by dt so a 30fps rAF (Safari iOS) matches.
    const dt = Math.min((now - last) / frameMs, 3) * 2;
    last = now;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = 0;
    pieces.forEach((piece) => {
      if (piece.y > floor) return;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.rot += piece.vr * dt;
      if (piece.y > floor) return;
      alive += 1;
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.rot);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.r, -piece.r / 2, piece.r * 2, piece.r);
      ctx.restore();
    });
    if (alive > 0) {
      raf = requestAnimationFrame(draw);
    } else {
      canvas.remove();
    }
  };

  raf = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(raf);
    canvas.remove();
  };
}
