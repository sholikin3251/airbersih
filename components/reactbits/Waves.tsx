"use client";

import { useEffect, useRef } from "react";

interface WavesProps {
  lineColor?: string;
  backgroundColor?: string;
  waveSpeedX?: number;
  waveSpeedY?: number;
  waveAmpX?: number;
  waveAmpY?: number;
  xGap?: number;
  yGap?: number;
  className?: string;
}

interface Point {
  x: number;
  y: number;
  wave: { x: number; y: number };
  cursor: { x: number; y: number; vx: number; vy: number };
}

export default function Waves({
  lineColor = "rgba(13, 122, 138, 0.22)",
  backgroundColor = "transparent",
  waveSpeedX = 0.0125,
  waveSpeedY = 0.008,
  waveAmpX = 28,
  waveAmpY = 14,
  xGap = 14,
  yGap = 28,
  className = "",
}: WavesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let lines: Point[][] = [];
    const mouse = { x: -1000, y: -1000, lx: -1000, ly: -1000, sx: 0, sy: 0, vs: 0, set: false };

    const noise = (x: number, y: number, t: number) =>
      Math.sin(x * 0.008 + t) * Math.cos(y * 0.006 + t * 0.7) +
      Math.sin((x + y) * 0.004 - t * 0.5) * 0.5;

    const buildGrid = () => {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      lines = [];
      const oWidth = width + 160;
      const oHeight = height + 40;
      const totalLines = Math.ceil(oWidth / xGap);
      const totalPoints = Math.ceil(oHeight / yGap);
      const xStart = (width - xGap * totalLines) / 2;
      const yStart = (height - yGap * totalPoints) / 2;

      for (let i = 0; i <= totalLines; i++) {
        const pts: Point[] = [];
        for (let j = 0; j <= totalPoints; j++) {
          pts.push({
            x: xStart + xGap * i,
            y: yStart + yGap * j,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
          });
        }
        lines.push(pts);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (!mouse.set) {
        mouse.lx = x;
        mouse.ly = y;
        mouse.set = true;
      }
      mouse.x = x;
      mouse.y = y;
    };

    const onPointerLeave = () => {
      mouse.set = false;
      mouse.x = -1000;
      mouse.y = -1000;
    };

    buildGrid();
    window.addEventListener("resize", buildGrid);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerleave", onPointerLeave);

    let time = 0;
    const render = () => {
      time += 1;
      mouse.sx += (mouse.x - mouse.sx) * 0.1;
      mouse.sy += (mouse.y - mouse.sy) * 0.1;
      const dx = mouse.x - mouse.lx;
      const dy = mouse.y - mouse.ly;
      mouse.vs = Math.min(80, Math.hypot(dx, dy));
      mouse.lx = mouse.x;
      mouse.ly = mouse.y;

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.15;

      for (let i = 0; i < lines.length; i++) {
        const pts = lines[i];
        ctx.beginPath();
        for (let j = 0; j < pts.length; j++) {
          const p = pts[j];
          const n = noise(p.x + time * waveSpeedX * 8, p.y + time * waveSpeedY * 8, time * 0.012);
          p.wave.x = Math.cos(n * Math.PI) * waveAmpX;
          p.wave.y = Math.sin(n * Math.PI) * waveAmpY;

          if (mouse.set) {
            const mdx = p.x - mouse.sx;
            const mdy = p.y - mouse.sy;
            const dist = Math.hypot(mdx, mdy);
            const radius = 160;
            if (dist < radius) {
              const force = (1 - dist / radius) * Math.max(8, mouse.vs * 0.4);
              const angle = Math.atan2(mdy, mdx);
              p.cursor.vx += Math.cos(angle) * force * 0.08;
              p.cursor.vy += Math.sin(angle) * force * 0.08;
            }
          }

          p.cursor.vx += (0 - p.cursor.x) * 0.012;
          p.cursor.vy += (0 - p.cursor.y) * 0.012;
          p.cursor.vx *= 0.9;
          p.cursor.vy *= 0.9;
          p.cursor.x += p.cursor.vx;
          p.cursor.y += p.cursor.vy;

          const px = p.x + p.wave.x + p.cursor.x;
          const py = p.y + p.wave.y + p.cursor.y;
          if (j === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", buildGrid);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [lineColor, waveSpeedX, waveSpeedY, waveAmpX, waveAmpY, xGap, yGap]);

  return (
    <div
      ref={containerRef}
      style={{ backgroundColor }}
      className={`pointer-events-auto absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
