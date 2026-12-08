import React, { useEffect, useRef } from 'react';
import type { EffectAnimationType } from '../types/cms';

interface EffectCanvasProps {
  animationType: EffectAnimationType;
  primaryColor?: string;
  secondaryColor?: string;
  speed?: number;
  paused?: boolean;
  className?: string;
}

export const EffectCanvas: React.FC<EffectCanvasProps> = ({
  animationType,
  primaryColor = '#B7F000',
  secondaryColor = '#F7F7F3',
  speed = 5,
  paused = false,
  className = 'w-full aspect-[16/10] rounded bg-[#111111]',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let tick = 0;

    const cols = 24;
    const rows = 12;

    const drawFrame = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#111111';
      ctx.fillRect(0, 0, w, h);

      const cellW = w / cols;
      const cellH = h / rows;
      const t = tick * (0.015 * speed);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let intensity = 0.08;
          let useSecondary = false;

          if (animationType === 'wave') {
            const wave = Math.sin(c * 0.45 - t * 2 + Math.cos(r * 0.5 + t));
            intensity = Math.max(0.08, (wave + 1) / 2);
            useSecondary = wave < 0;
          } else if (animationType === 'radial_pulse') {
            const dx = c - (cols - 1) / 2;
            const dy = r - (rows - 1) / 2;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const pulse = Math.sin(dist * 0.9 - t * 2.8);
            intensity = Math.max(0.08, (pulse + 1) / 2);
            useSecondary = Math.floor(dist) % 2 === 0;
          } else if (animationType === 'meteor') {
            const head = ((t * 6 + r * 3.1) % (cols + 8)) - 4;
            const d = head - c;
            intensity = d >= 0 && d < 6 ? 1 - d / 6 : 0.07;
            useSecondary = d >= 0 && d < 1.2;
          } else if (animationType === 'matrix_rain') {
            const head = ((t * 4.5 + ((c * 7) % 11)) % (rows + 5)) - 2;
            const d = head - r;
            intensity = d >= 0 && d < 5 ? 1 - d / 5 : 0.06;
            useSecondary = d >= 0 && d < 0.9;
          } else if (animationType === 'fire') {
            const flicker = Math.sin(c * 1.7 + t * 5) * Math.cos(r * 0.9 + t * 4);
            const heightBias = (r + 1) / rows;
            intensity = Math.max(0.08, Math.min(1, heightBias * 0.8 + flicker * 0.35));
            useSecondary = r < rows * 0.45;
          } else if (animationType === 'aurora') {
            const band = Math.sin(c * 0.25 + t) * 2.5 + rows / 2;
            const dist = Math.abs(r - band);
            intensity = Math.max(0.08, 1 - dist / 4.5);
            useSecondary = c > cols / 2;
          } else if (animationType === 'strobe') {
            const phase = Math.floor(t * 3) % 2;
            intensity = (c + r) % 2 === phase ? 0.95 : 0.1;
            useSecondary = phase === 1;
          }

          ctx.globalAlpha = Math.min(1, Math.max(0.08, intensity));
          ctx.fillStyle = intensity > 0.2 ? (useSecondary ? secondaryColor : primaryColor) : '#262626';

          const px = c * cellW + cellW * 0.18;
          const py = r * cellH + cellH * 0.18;
          const pw = cellW * 0.64;
          const ph = cellH * 0.64;
          ctx.beginPath();
          ctx.roundRect(px, py, pw, ph, 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    drawFrame();
    if (!paused && !prefersReducedMotion) {
      const loop = () => {
        tick += 1;
        drawFrame();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => cancelAnimationFrame(rafId);
  }, [animationType, primaryColor, secondaryColor, speed, paused]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={200}
      className={className}
      aria-label={`Animated LED ${animationType} preview`}
    />
  );
};
