"use client";

import { useEffect, useRef } from "react";

export default function PixelField({ tone = "mint" }: { tone?: "mint" | "slate" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let frame = 0;
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const size = 7;
      const gap = 2;
      const step = size + gap;
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);
      const t = frame / 40;

      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const nx = x / Math.max(cols - 1, 1);
          const ny = y / Math.max(rows - 1, 1);
          const wave = Math.sin(nx * 11.4 + ny * 5.1 + t) * 0.5 + 0.5;
          const density = Math.max(0, (nx - 0.04) * 1.2) * (0.5 + wave * 0.5);
          const sparkle = ((x * 13 + y * 29 + frame) % 17) / 17;
          if (sparkle > density) continue;

          const alpha = 0.28 + density * 0.62;
          if (tone === "slate") {
            ctx.fillStyle = `rgba(209, 229, 255, ${alpha})`;
          } else {
            ctx.fillStyle = `rgba(40, ${210 + Math.round(nx * 30)}, ${150 + Math.round((1 - ny) * 20)}, ${alpha})`;
          }
          ctx.fillRect(x * step, y * step, size, size);
        }
      }

      if (!reduce) {
        frame += 1;
        raf = window.requestAnimationFrame(draw);
      }
    };

    draw();
    const observer = new ResizeObserver(draw);
    if (canvas.parentElement) observer.observe(canvas.parentElement);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, [tone]);

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
