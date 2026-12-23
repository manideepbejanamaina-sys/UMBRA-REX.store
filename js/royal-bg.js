(function () {
  function mountRoyalBg() {
    if (!document.body || document.getElementById("ur-royal-canvas")) return;

    const style = document.createElement("style");
    style.textContent = `
      #ur-royal-aurora {
        position: fixed;
        inset: 0;
        z-index: 9990;
        pointer-events: none;
        mix-blend-mode: screen;
        background:
          radial-gradient(circle at 18% 22%, rgba(212, 175, 55, 0.30), transparent 46%),
          radial-gradient(circle at 82% 76%, rgba(244, 223, 154, 0.24), transparent 48%),
          radial-gradient(circle at 50% 45%, rgba(190, 140, 28, 0.15), transparent 65%);
        animation: urAuroraShift 10s ease-in-out infinite alternate;
      }
      @keyframes urAuroraShift {
        0%   { transform: scale(1) translate3d(0, 0, 0); opacity: 0.85; }
        50%  { transform: scale(1.08) translate3d(-2%, 2%, 0); opacity: 1; }
        100% { transform: scale(1.03) translate3d(2%, -1.5%, 0); opacity: 0.9; }
      }
      #ur-royal-canvas {
        position: fixed;
        inset: 0;
        z-index: 9991;
        pointer-events: none;
        mix-blend-mode: screen;
      }
    `;
    document.head.appendChild(style);

    const aurora = document.createElement("div");
    aurora.id = "ur-royal-aurora";
    document.body.appendChild(aurora);

    const canvas = document.createElement("canvas");
    canvas.id = "ur-royal-canvas";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    let w, h, particles = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(90, Math.floor((w * h) / 13000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55 - 0.15,
        r: Math.random() * 2.4 + 1.0,
        alpha: Math.random() * 0.75 + 0.35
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
        if (distM < 170) {
          p.x -= dxm * 0.012;
          p.y -= dym * 0.012;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 223, 154, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(212, 175, 55, ${(1 - dist / 135) * 0.45})`;
            ctx.lineWidth = 1.0;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountRoyalBg);
  } else {
    mountRoyalBg();
  }
})();

