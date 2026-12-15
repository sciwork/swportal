import { useEffect, useRef, useState } from "react";

const symbols = ["𝜕", "𝛼", "𝜀", "𝜉", "𝜂", "𝜋", "𝜌", "𝜙", ""];
const size = 16;

export default function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const canvas = ref.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(motion.matches);
    update();
    motion.addEventListener("change", update);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
    };
  }, []);

  const draw = useRef(() => {});
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = new ResizeObserver(() => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.scale(scale, scale);
      ctx.font = `${size}px monospace`;
      const rows = Math.ceil(h / size);
      const drops = Array.from(
        { length: Math.ceil(w / size) },
        () => Math.floor(Math.random() * rows * 1.7) - rows,
      );
      draw.current = () => {
        ctx.fillStyle = "rgba(0,0,0,0.09)";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#0f0";
        drops.forEach((row, i) => {
          if (row > 0 && row <= rows)
            ctx.fillText(
              symbols[Math.floor(Math.random() * symbols.length)],
              i * size,
              row * size,
            );
          drops[i] = row > rows && Math.random() < 0.045 ? 0 : row + 1;
        });
      };
      for (let i = 0; i < rows; i++) draw.current();
    });
    resize.observe(canvas);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    let frame = 0,
      last = 0;
    function tick(now: number) {
      if (now - last >= 240) {
        draw.current();
        last = now;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, visible]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="absolute inset-0 -z-10 size-full opacity-80"
    />
  );
}
