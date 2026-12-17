import { useEffect, useRef } from 'react';

interface SnowfallCanvasProps {
  active: boolean;
}

interface Flake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  alpha: number;
}

export function SnowfallCanvas({ active }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animId = 0;

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();

    const flakeCount = Math.min(90, Math.max(42, Math.round((width * height) / 16000)));
    const flakes: Flake[] = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.1 + Math.random() * 2.4,
      speedY: 0.45 + Math.random() * 1.05,
      swayAmp: 0.3 + Math.random() * 0.75,
      swayFreq: 0.008 + Math.random() * 0.014,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const drawFrame = (tick: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        if (!prefersReducedMotion) {
          flake.y += flake.speedY;
          flake.x += Math.sin(tick * flake.swayFreq + flake.phase) * flake.swayAmp;

          if (flake.y > height + 8) {
            flake.y = -8;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 8) flake.x = -8;
          if (flake.x < -8) flake.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${flake.alpha})`;
        ctx.fill();
      }
    };

    if (prefersReducedMotion) {
      drawFrame(0);
      const handleResize = () => {
        setupSize();
        drawFrame(0);
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }

    let tick = 0;
    const loop = () => {
      tick += 1;
      drawFrame(tick);
      animId = window.requestAnimationFrame(loop);
    };

    animId = window.requestAnimationFrame(loop);
    window.addEventListener('resize', setupSize);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', setupSize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-20"
    />
  );
}
