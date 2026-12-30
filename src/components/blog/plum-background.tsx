import { useEffect, useRef } from "react";

/**
 * Subtle generative monochrome ink-plum background inspired by antfu.me.
 * Drawn slowly at very low contrast along viewport edges, with a soft radial
 * mask so the central reading column stays completely calm and unobstructed.
 */
export function PlumBackground({ theme }: { theme: "light" | "dark" }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1;
    ctx.strokeStyle =
      theme === "dark" ? "rgba(255, 255, 255, 0.085)" : "rgba(0, 0, 0, 0.075)";

    const r15 = Math.PI / 12;
    const r90 = Math.PI / 2;
    const r180 = Math.PI;
    const len = 6;
    const minBranch = 30;

    let steps: (() => void)[] = [];
    let prevSteps: (() => void)[] = [];
    let rafId = 0;
    let lastTime = 0;
    const interval = 1000 / 40;

    const polar2cart = (x: number, y: number, r: number, theta: number) =>
      [x + r * Math.cos(theta), y + r * Math.sin(theta)] as const;

    const step = (
      x: number,
      y: number,
      rad: number,
      counter: { value: number },
    ) => {
      const length = Math.random() * len;
      counter.value += 1;

      const [nx, ny] = polar2cart(x, y, length, rad);

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();

      const rad1 = rad + Math.random() * r15;
      const rad2 = rad - Math.random() * r15;

      if (nx < -100 || nx > width + 100 || ny < -100 || ny > height + 100) {
        return;
      }

      const rate = counter.value <= minBranch ? 0.8 : 0.5;
      if (Math.random() < rate) {
        steps.push(() => step(nx, ny, rad1, counter));
      }
      if (Math.random() < rate) {
        steps.push(() => step(nx, ny, rad2, counter));
      }
    };

    const randomMiddle = () => Math.random() * 0.6 + 0.2;

    steps = [
      () => step(randomMiddle() * width, -5, r90, { value: 0 }),
      () => step(randomMiddle() * width, height + 5, -r90, { value: 0 }),
      () => step(-5, randomMiddle() * height, 0, { value: 0 }),
      () => step(width + 5, randomMiddle() * height, r180, { value: 0 }),
    ];

    if (width < 520) {
      steps = steps.slice(0, 2);
    }

    const frame = (now: number) => {
      if (now - lastTime < interval) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      lastTime = now;

      prevSteps = steps;
      steps = [];

      if (!prevSteps.length) {
        return;
      }

      for (const fn of prevSteps) {
        if (Math.random() < 0.5) {
          steps.push(fn);
        } else {
          fn();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [theme]);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        maskImage: "radial-gradient(circle, transparent 15%, black 100%)",
        WebkitMaskImage: "radial-gradient(circle, transparent 15%, black 100%)",
      }}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
