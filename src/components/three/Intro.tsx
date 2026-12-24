"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Tool } from "@/lib/portfolio";
import type { LogoScene } from "./logos";

const cast: Tool[] = ["React", "Next.js", "Three.js", "Excel", "CapCut", "MongoDB", "TypeScript"];
const duration = 5700;
const circle = Math.PI * 2;
function ease(value: number) {
  const p = Math.min(1, Math.max(0, value));
  return p * p * (3 - 2 * p);
}

// Travel along a figure eight. At its crossing the two strands sit on opposite
// sides of the monogram in depth, so the marks actually pass behind it.
function choreography(stage: LogoScene) {
  const logo = stage.signature();
  const actors = cast.map(stage.model);
  return (progress: number, portrait: boolean) => {
    const appear = ease(progress / .13);
    const leave = ease((progress - .78) / .17);
    const phase = 4.66 * progress + .18 * Math.sin(circle * progress);
    logo.scale.setScalar((portrait ? 1.38 : 1.62) * (.65 + .35 * appear + .38 * leave));
    logo.rotation.set(.1 * Math.sin(phase), -.6 * (1 - appear) + .17 * Math.cos(phase), -.035);
    actors.forEach((model, index) => {
      const t = circle * index / actors.length + phase;
      const depth = Math.sin(t);
      const cross = Math.cos(t);
      const long = (portrait ? 4.57 : 4.04) * cross;
      const short = (portrait ? 1.51 : 1.37) * Math.sin(2 * t) + .68 * depth;
      const scale = ease((progress - index * .007) / .12) * (1 - leave);
      const radius = 1 + (1 - appear) * .32 - .24 * leave;
      model.position.set(
        radius * (portrait ? short : long),
        radius * (portrait ? long : short),
        2.1 * depth,
      );
      model.rotation.set(.36 * Math.cos(t * 2), circle * ease(.5 + .78 * cross) + .46 * depth, .32 * Math.cos(t + index));
      model.scale.setScalar(Math.max(.0001, scale * (.81 + .06 * depth)));
    });
    stage.draw();
  };
}

type IntroProps = { onFinish: () => void; onReveal?: () => void };

export default function Intro({ onFinish, onReveal }: IntroProps) {
  const box = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const done = useEffectEvent(onFinish);
  const reveal = useEffectEvent(() => onReveal?.());

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) {
      done();
      return;
    }
    const dialog = box.current!;
    const surface = canvas.current!;
    const digits = count.current!;
    let alive = true;
    let stage: LogoScene | null = null;
    let frame = 0;
    let portrait = false;
    let start = 0;
    let paint: ReturnType<typeof choreography>;
    dialog.showModal();

    function end() {
      if (alive) done();
    }
    function resize() {
      const aspect = surface.clientWidth / surface.clientHeight;
      portrait = aspect < .95;
      stage?.resize(portrait ? Math.max(14.6, 7.6 / aspect) : Math.max(7.6, 12.4 / aspect));
    }
    function tick(now: number) {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      paint(progress, portrait);
      const fraction = Math.min(1, progress / .92);
      digits.textContent = String(Math.floor(fraction * 100)).padStart(2, "0");
      dialog.style.setProperty("--progress", String(fraction));
      if (progress > .91 && !dialog.dataset.leaving) {
        dialog.dataset.leaving = "true";
        reveal();
      }
      if (progress === 1) end();
      else frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(resize);
    async function init() {
      const { logoScene } = await import("./logos");
      if (!alive) return;
      stage = logoScene(surface);
      if (!stage) return end();
      paint = choreography(stage);
      resize();
      observer.observe(surface);
      dialog.dataset.ready = "true";
      frame = requestAnimationFrame(tick);
    }
    const timeout = window.setTimeout(end, duration + 3500);
    motion.addEventListener("change", end);
    surface.addEventListener("webglcontextlost", end);
    init().catch(end);
    return () => {
      alive = false;
      window.clearTimeout(timeout);
      motion.removeEventListener("change", end);
      surface.removeEventListener("webglcontextlost", end);
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage?.dispose();
      dialog.close();
    };
  }, []);

  return (
    <dialog className="arrival" aria-label="Portfolio introduction" ref={box} onCancel={onFinish}>
      <div className="arrival-inner">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="arrival-head">
          <span>Daniel Ikediashi<span className="period" /></span>
          <button type="button" onClick={onFinish}>Skip intro <ArrowUpRight size={18} /></button>
        </div>
        <div className="arrival-base" aria-hidden="true">
          <div className="arrival-track" />
          <div className="arrival-count"><span ref={count}>00</span><sup>%</sup></div>
        </div>
      </div>
    </dialog>
  );
}
