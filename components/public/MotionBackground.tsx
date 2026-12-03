'use client';

import { useEffect, useRef } from 'react';

interface MotionToken {
  t: string;
  k: 'pass' | 'code' | 'ink';
}

interface MotionBackgroundProps {
  enabled: boolean;
  tokens: MotionToken[];
}

export function MotionBackground({ enabled, tokens }: MotionBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accent =
      getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim() || '16, 185, 129';
    const INK = '15, 30, 54';
    const PASS = '22, 163, 74';
    const BUG = '220, 38, 38';
    const TOKENS = tokens.length > 0 ? tokens : [{ t: '200 OK', k: 'pass' as const }];

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0;
    let H = 0;
    let DPR = 1;
    let clock = 0;
    let scanY = 0;
    let last = 0;
    let running = false;
    let rafId = 0;
    const mouse = { x: -9999, y: -9999, px: 0, py: 0, tx: 0, ty: 0 };

    type LiveToken = MotionToken & { x: number; y: number; vy: number; depth: number; w: number };
    type Bug = { x: number; y: number; angle: number; speed: number; wobble: number; state: 'bug' | 'check'; t: number; alpha: number };
    type Burst = { x: number; y: number; t: number };
    type Orb = { rgb: string; a: number; r: number; fx: number; fy: number; px: number; py: number; ph: number };

    let liveTokens: LiveToken[] = [];
    let bugs: Bug[] = [];
    let bursts: Burst[] = [];
    let orbs: Orb[] = [];

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const newBug = (): Bug => ({
      x: rand(40, Math.max(80, W - 40)),
      y: rand(60, Math.max(120, H - 60)),
      angle: rand(0, Math.PI * 2),
      speed: rand(14, 26),
      wobble: rand(0, 10),
      state: 'bug',
      t: 0,
      alpha: 0,
    });

    function build() {
      const small = W < 700;
      const nTokens = small ? 8 : 16;
      const nBugs = small ? 3 : 5;
      liveTokens = Array.from({ length: nTokens }, (_, i) => {
        const def = TOKENS[i % TOKENS.length]!;
        const depth = rand(0.4, 1);
        return { ...def, x: rand(0, W), y: rand(0, H), vy: -rand(8, 18) * depth, depth, w: 0 };
      });
      bugs = Array.from({ length: nBugs }, () => newBug());
      bursts = [];
      scanY = rand(0, H);
      orbs = [
        { rgb: accent, a: 0.22, r: 0.42, fx: 0.07, fy: 0.05, px: 0.18, py: 0.22, ph: 0 },
        { rgb: '59, 130, 246', a: 0.16, r: 0.38, fx: 0.05, fy: 0.08, px: 0.82, py: 0.3, ph: 2 },
        { rgb: '45, 212, 191', a: 0.18, r: 0.34, fx: 0.06, fy: 0.04, px: 0.62, py: 0.85, ph: 4 },
        { rgb: '139, 92, 246', a: 0.1, r: 0.3, fx: 0.04, fy: 0.06, px: 0.1, py: 0.8, ph: 1 },
      ];
    }

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx!.setTransform(DPR, 0, 0, DPR, 0, 0);
      build();
    }

    const orbCanvas = document.createElement('canvas');
    const octx = orbCanvas.getContext('2d');
    const ORB_SCALE = 8;

    function drawOrbs() {
      if (!octx) return;
      const ow = Math.max(1, Math.ceil(W / ORB_SCALE));
      const oh = Math.max(1, Math.ceil(H / ORB_SCALE));
      if (orbCanvas.width !== ow || orbCanvas.height !== oh) {
        orbCanvas.width = ow;
        orbCanvas.height = oh;
      }
      octx.clearRect(0, 0, ow, oh);
      const base = Math.max(ow, oh);
      orbs.forEach((o) => {
        const x = (o.px + Math.sin(clock * o.fx + o.ph) * 0.12) * ow;
        const y = (o.py + Math.cos(clock * o.fy + o.ph) * 0.1) * oh;
        const r = o.r * base;
        const g = octx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${o.rgb}, ${o.a})`);
        g.addColorStop(1, `rgba(${o.rgb}, 0)`);
        octx.fillStyle = g;
        octx.fillRect(x - r, y - r, r * 2, r * 2);
      });
      ctx!.imageSmoothingEnabled = true;
      ctx!.drawImage(orbCanvas, 0, 0, W, H);
    }

    function render() {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      drawOrbs();
      const gap = 30;
      const spot = 200;
      for (let x = gap / 2; x < W; x += gap) {
        for (let y = gap / 2; y < H; y += gap) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < spot) {
            const k = 1 - d / spot;
            ctx.fillStyle = `rgba(${accent}, ${0.12 + k * 0.45})`;
            ctx.fillRect(x - 1.2, y - 1.2, 2.4 + k, 2.4 + k);
          } else {
            ctx.fillStyle = `rgba(${INK}, 0.07)`;
            ctx.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
          }
        }
      }

      const g = ctx.createLinearGradient(0, scanY - 70, 0, scanY + 2);
      g.addColorStop(0, `rgba(${accent}, 0)`);
      g.addColorStop(1, `rgba(${accent}, 0.05)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, scanY - 70, W, 72);
      ctx.fillStyle = `rgba(${accent}, 0.22)`;
      ctx.fillRect(0, scanY, W, 1);

      ctx.font = '500 12px "JetBrains Mono", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      liveTokens.forEach((tk) => {
        if (!tk.w) tk.w = ctx.measureText(tk.t).width + 20;
        const x = tk.x + mouse.px * 14 * tk.depth;
        const y = tk.y + mouse.py * 10 * tk.depth;
        const a = 0.11 + tk.depth * 0.17;
        const rgb = tk.k === 'pass' ? PASS : tk.k === 'code' ? accent : INK;
        ctx.beginPath();
        ctx.roundRect(x, y - 12, tk.w, 24, 12);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.35 * tk.depth})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${rgb}, ${a * 0.9})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = `rgba(${rgb}, ${a + 0.1})`;
        ctx.fillText(tk.t, x + 10, y + 0.5);
      });

      bugs.forEach((b) => {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.globalAlpha = b.alpha;
        if (b.state === 'bug') {
          ctx.rotate(b.angle + Math.PI / 2);
          ctx.strokeStyle = `rgba(${BUG}, 0.45)`;
          ctx.fillStyle = `rgba(${BUG}, 0.12)`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(0, 2, 6, 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${PASS}, 0.14)`;
          ctx.strokeStyle = `rgba(${PASS}, 0.7)`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      });

      bursts.forEach((br) => {
        ctx.strokeStyle = `rgba(${PASS}, ${0.45 * (1 - br.t)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(br.x, br.y, 12 + br.t * 34, 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    function update(dt: number) {
      clock += dt;
      mouse.px += (mouse.tx - mouse.px) * Math.min(dt * 3, 1);
      mouse.py += (mouse.ty - mouse.py) * Math.min(dt * 3, 1);
      liveTokens.forEach((tk) => {
        tk.y += tk.vy * dt;
        if (tk.y < -30) {
          tk.y = H + 30;
          tk.x = rand(0, Math.max(W - tk.w, 0));
        }
      });
      const prevScan = scanY;
      scanY += (H / 9) * dt;
      if (scanY > H + 10) scanY = -10;
      bugs.forEach((b, i) => {
        b.t += dt;
        if (b.state === 'bug') {
          b.alpha = Math.min(b.alpha + dt * 1.5, 1);
          b.angle += Math.sin(b.t * 1.3 + b.wobble) * dt * 1.2;
          b.x = Math.max(20, Math.min(W - 20, b.x + Math.cos(b.angle) * b.speed * dt));
          b.y = Math.max(20, Math.min(H - 20, b.y + Math.sin(b.angle) * b.speed * dt));
          if (prevScan < b.y && scanY >= b.y && b.t > 1.5) {
            b.state = 'check';
            b.t = 0;
            bursts.push({ x: b.x, y: b.y, t: 0 });
          }
        } else {
          if (b.t > 1.6) b.alpha = Math.max(b.alpha - dt * 1.2, 0);
          if (b.t > 2.6) bugs[i] = newBug();
        }
      });
      bursts.forEach((br) => {
        br.t += dt * 1.4;
      });
      bursts = bursts.filter((br) => br.t < 1);
    }

    const FRAME_MS = 1000 / 30;
    function frame(now: number) {
      if (!running) return;
      rafId = requestAnimationFrame(frame);
      if (now - last < FRAME_MS - 2) return;
      const dt = Math.min((now - last) / 1000 || 0, 0.08);
      last = now;
      update(dt);
      render();
    }

    const start = () => {
      if (running || reduceMotion) return;
      running = true;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
    const onResize = () => {
      resize();
      if (!running) render();
    };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.tx = (mouse.x / W) * 2 - 1;
      mouse.ty = (mouse.y / H) * 2 - 1;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };
    const onVis = () => (document.hidden ? stop() : start());

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);

    resize();
    render();
    start();

    return () => {
      stop();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [enabled, tokens]);

  if (!enabled) return null;

  return (
    <canvas
      id="qaBg"
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
    />
  );
}
