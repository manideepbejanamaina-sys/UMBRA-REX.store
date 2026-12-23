(function () {
  if (document.getElementById("ur-royal-canvas")) return;

  const style = document.createElement("style");
  style.textContent = `
    html, body {
      background: #070709 !important;
    }
    main, section, .hero, .catalogue-section, .studio-section {
      background: transparent !important;
      position: relative;
      z-index: 1;
    }
    header, footer {
      background: rgba(12, 12, 17, 0.86) !important;
      backdrop-filter: blur(10px);
      position: relative;
      z-index: 2;
    }
    .product-card, .card, .panel, .feature-card {
      background: rgba(18, 18, 25, 0.84) !important;
      backdrop-filter: blur(8px);
    }
    #ur-royal-aurora {
      position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
      background:
        radial-gradient(circle at 18% 22%, rgba(212, 175, 55, 0.24), transparent 46%),
        radial-gradient(circle at 82% 76%, rgba(244, 223, 154, 0.18), transparent 48%),
        radial-gradient(circle at 50% 45%, rgba(180, 134, 28, 0.12), transparent 65%);
      animation: urAuroraShift 12s ease-in-out infinite alternate;
    }
    @keyframes urAuroraShift {
      0%   { transform: scale(1) translate3d(0, 0, 0); opacity: 0.85; }
      50%  { transform: scale(1.08) translate3d(-2%, 2%, 0); opacity: 1; }
      100% { transform: scale(1.03) translate3d(2%, -1.5%, 0); opacity: 0.9; }
    }
    #ur-royal-canvas {
      position: fixed; inset: 0; z-index: 0; pointer-events: none;
    }
  `;
  document.head.appendChild(style);

  const aurora = document.createElement("div");
  aurora.id = "ur-royal-aurora";
  document.body.prepend(aurora);

  const canvas = document.createElement("canvas");
  canvas.id = "ur-royal-canvas";
  document.body.prepend(canvas);

  const ctx = canvas.getContext("2d");
  let w, h, particles = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(85, Math.floor((w * h) / 14000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5 - 0.15,
      r: Math.random() * 2.2 + 0.9,
      alpha: Math.random() * 0.75 + 0.3
    }));
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });
  resize();

  function draw() {
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      const dxm = mouse.x - p.x;
      const dym = mouse.y - p.y;
      const distM = Math.hypot(dxm, dym);
      if (distM < 160) {
        p.x -= dxm * 0.01;
        p.y -= dym * 0.01;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 223, 154, ${p.alpha})`;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
        if (dist < 130) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(212, 175, 55, ${(1 - dist / 130) * 0.32})`;
          ctx.lineWidth = 0.85;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
})();

