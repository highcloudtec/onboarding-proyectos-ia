/* ============================================================
   Background engine — neural particle field on canvas
   ============================================================ */
const { useRef, useEffect, useState, useMemo } = React;

function NeuralBackground({ intensity = 1, hue = "mix" }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf, w, h, dpr;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const COLORS = {
      lime: [190, 234, 26],
      cyan: [43, 227, 222],
    };
    const pick = (i) => (hue === "lime" ? COLORS.lime : hue === "cyan" ? COLORS.cyan : (i % 3 === 0 ? COLORS.cyan : COLORS.lime));

    let nodes = [];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      // Límite máximo para prevenir "Canvas exceeds max size"
      const maxDimension = 16384; // Máximo permitido por navegadores
      const scaledW = Math.min(w * dpr, maxDimension);
      const scaledH = Math.min(h * dpr, maxDimension);
      canvas.width = scaledW;
      canvas.height = scaledH;
      ctx.setTransform(scaledW / w, 0, 0, scaledH / h, 0, 0);
      const count = Math.round(Math.min(78, (w * h) / 16000) * intensity);
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - .5) * .22, vy: (Math.random() - .5) * .22,
        r: Math.random() * 1.6 + .6, c: pick(i),
      }));
    }
    resize();
    window.addEventListener("resize", resize);

    const mouse = { x: -9999, y: -9999 };
    function onMove(e) { mouse.x = e.clientX; mouse.y = e.clientY; }
    window.addEventListener("pointermove", onMove);

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        // links
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x, dy = n.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 19000) {
            const a = (1 - d2 / 19000) * .5;
            ctx.strokeStyle = `rgba(${n.c[0]},${n.c[1]},${n.c[2]},${a * .5})`;
            ctx.lineWidth = .6;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        // mouse link
        const mdx = n.x - mouse.x, mdy = n.y - mouse.y, md2 = mdx * mdx + mdy * mdy;
        if (md2 < 26000) {
          const a = (1 - md2 / 26000);
          ctx.strokeStyle = `rgba(190,234,26,${a * .4})`;
          ctx.lineWidth = .7;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        // node
        ctx.fillStyle = `rgba(${n.c[0]},${n.c[1]},${n.c[2]},.85)`;
        ctx.shadowColor = `rgba(${n.c[0]},${n.c[1]},${n.c[2]},.9)`;
        ctx.shadowBlur = 8;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    }
    draw();
    if (reduce) { /* single frame */ }

    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, [intensity, hue]);

  return React.createElement("canvas", { ref, className: "bg-canvas" });
}

function CinematicBG({ grid = true, intensity = 1, hue = "mix" }) {
  return (
    <React.Fragment>
      <div className="stage" />
      <NeuralBackground intensity={intensity} hue={hue} />
      {grid && <div className="bg-grid" />}
      <div className="bg-vignette" />
      <div className="bg-scan" />
    </React.Fragment>
  );
}

Object.assign(window, { NeuralBackground, CinematicBG });
