import { tools } from "@/lib/portfolio";
import { logoScene } from "./logos";

const length = tools.length;
const wrap = (index: number) => ((index % length) + length) % length;
const nearest = (delta: number) => delta - Math.round(delta / length) * length;

export function createReel(canvas: HTMLCanvasElement, initial: number, onSelect: (index: number) => void) {
  const scene = logoScene(canvas);
  if (!scene) return null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const abort = new AbortController();
  const options = { signal: abort.signal };
  let visible = false;
  let paused = false;
  let frame = 0;
  let time = 0;
  let last = 0;
  let width = 10;
  let position = initial;
  let target = initial;
  let spin = 0;
  let tilt = 0;
  let drag: { id: number; x: number; from: number } | null = null;

  function request() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !scene) return;
    const dt = Math.min(.065, (now - last) / 1000);
    last = now;
    const playing = !paused && !drag && !motion.matches;
    if (playing) time += dt;
    const step = motion.matches ? 1 : 1 - Math.exp(-dt * (drag ? 36 : 8));
    position += (target - position) * step;
    spin = motion.matches ? 0 : spin * Math.exp(-dt * 4.5);

    scene.hideAll();
    for (let i = Math.round(position) - 3; i <= Math.round(position) + 3; i++) {
      const distance = i - position;
      const offset = Math.abs(distance);
      const x = 3.13 * distance;
      const z = -1.5 * offset;
      const size = Math.max(.3, 1 - .175 * offset);
      if ((Math.abs(x) - 1.3 * size) * 10 / (10 - z) > width / 2) continue;
      const item = scene.model(tools[wrap(i)]);
      const weight = Math.max(0, 1 - offset);
      item.visible = true;
      item.position.set(x, .06 + .075 * Math.sin(time * 1.28 + i), z);
      item.rotation.set(
        .11 + .16 * Math.cos(time * .8 + i),
        -.31 * distance + .29 * Math.sin(time * .84 + i) + (spin + tilt) * weight,
        -.1 + .09 * Math.sin(time * .68 + i),
      );
      item.scale.setScalar(size);
      const shadow = scene.shadow(tools[wrap(i)]);
      shadow.visible = true;
      shadow.position.set(x, -1.15 * size, z);
      shadow.scale.set(size * 2.1, size * .27, 1);
    }
    scene.draw();
    if (playing || Math.abs(position - target) > .001 || spin > .001) request();
  }
  function resize() {
    const aspect = canvas.clientWidth / canvas.clientHeight;
    width = Math.max(5.3, Math.min(12, aspect * 3.2));
    scene?.resize(width / aspect);
    request();
  }
  function select(index: number) {
    target += nearest(index - target);
    spin = 0;
    onSelect(wrap(index));
    request();
  }
  function turn() {
    if (motion.matches) tilt += Math.PI / 6;
    else spin = Math.PI * 2;
    request();
  }
  function down(event: PointerEvent) {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, from: position };
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent) {
    if (drag?.id === event.pointerId) {
      target = drag.from - (event.clientX - drag.x) / canvas.clientWidth * width / 2.5;
      request();
    } else if (event.pointerType === "mouse" && !motion.matches && !paused) {
      tilt = (event.offsetX / canvas.clientWidth - .5) * .7;
    }
  }
  function up(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = Math.abs(event.clientX - drag.x) > 6;
    drag = null;
    if (moved || event.type === "pointercancel") {
      select(Math.round(target));
    } else {
      const x = (event.clientX - canvas.getBoundingClientRect().left) / canvas.clientWidth - .5;
      const delta = Math.round(x * width / 2.6);
      select(Math.round(target) + delta);
      if (!delta) turn();
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  });
  const resizer = new ResizeObserver(resize);
  observer.observe(canvas);
  resizer.observe(canvas);
  canvas.addEventListener("pointerdown", down, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerleave", () => { tilt = 0; }, options);
  canvas.addEventListener("pointerup", up, options);
  canvas.addEventListener("pointercancel", up, options);
  document.addEventListener("visibilitychange", request, options);
  motion.addEventListener("change", request, options);
  resize();

  return {
    select, turn,
    pause(value: boolean) {
      paused = value;
      request();
    },
    dispose() {
      abort.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      scene.dispose();
    },
  };
}
