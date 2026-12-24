"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Rotate3D } from "lucide-react";
import type { createPuzzle } from "./puzzle";

type Puzzle = ReturnType<typeof createPuzzle>;

export default function Cube({ waiting }: { waiting: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const playback = useRef({ paused: false, request: () => {} });

  useEffect(() => {
    if (waiting) return;
    const surface = canvas.current!;
    const button = surface.parentElement!;
    const hero = surface.closest("section")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const controls = playback.current;
    let active = true;
    let visible = false;
    let painted = false;
    let lost = false;
    let frame = 0;
    let puzzle: Puzzle | undefined;
    let time = 0;
    let previous = 0;
    let yaw = -.54;
    let pitch = .46;
    let turn = 0;
    let targetYaw = yaw;
    let targetPitch = pitch;
    let targetTurn = 0;
    let scrollTurn = 0;
    let sway = 0;
    let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null;
    let moved = false;

    function request() {
      if (visible && !lost && puzzle && !frame && !document.hidden) {
        frame = requestAnimationFrame(render);
      }
    }

    function render(now: number) {
      frame = 0;
      if (!puzzle || !visible || lost || document.hidden) return;
      const dt = Math.min(.06, (now - previous) / 1000);
      previous = now;
      const playing = !motion.matches && !controls.paused && !drag;
      if (playing) time += dt;
      const easing = motion.matches ? 1 : 1 - Math.exp(-dt * (drag ? 30 : 10));
      const desiredYaw = targetYaw + (playing ? sway : 0);
      yaw += (desiredYaw - yaw) * easing;
      pitch += (targetPitch - pitch) * easing;
      turn += (targetTurn + scrollTurn - turn) * easing;
      puzzle.draw(
        pitch + .045 * Math.sin(time * .69),
        yaw + .115 * Math.sin(time * .53),
        -.16 + .04 * Math.sin(time * .78),
        turn + .08 * Math.sin(time * .82),
      );
      if (!painted) {
        painted = true;
        setReady(true);
      }
      const remaining = Math.abs(desiredYaw - yaw) + Math.abs(targetPitch - pitch) + Math.abs(targetTurn + scrollTurn - turn);
      if (playing || remaining > .001) request();
    }

    function start(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return;
      button.setPointerCapture(event.pointerId);
      moved = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch };
    }
    function move(event: PointerEvent) {
      if (drag?.id === event.pointerId) {
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        moved ||= Math.abs(dx) + Math.abs(dy) > 5;
        targetYaw = drag.yaw + dx * 5 / button.clientWidth;
        targetPitch = drag.pitch + dy * 5 / button.clientWidth;
        request();
      } else if (event.pointerType === "mouse") {
        sway = (event.clientX / window.innerWidth - .5) * .26;
      }
    }
    function end(event: PointerEvent) {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      request();
    }
    function twist(event: MouseEvent) {
      if (!moved || event.detail === 0) {
        targetTurn += Math.PI / 2;
        request();
      }
    }
    function key(event: KeyboardEvent) {
      switch (event.key) {
        case "ArrowLeft": targetYaw -= Math.PI / 4; break;
        case "ArrowRight": targetYaw += Math.PI / 4; break;
        case "ArrowUp": targetPitch -= Math.PI / 4; break;
        case "ArrowDown": targetPitch += Math.PI / 4; break;
        case "Home": targetYaw = -.54; targetPitch = .46; targetTurn = 0; break;
        default: return;
      }
      event.preventDefault();
      request();
    }
    // Turn the outer layers together as the introduction leaves the screen.
    function followScroll() {
      if (motion.matches || controls.paused || !visible) return;
      const progress = Math.min(1, Math.max(0, window.scrollY / (hero.offsetHeight * .78)));
      scrollTurn = progress * progress * (3 - 2 * progress) * Math.PI / 2;
    }
    function updateMotion() {
      setReduced(motion.matches);
      if (motion.matches) scrollTurn = 0;
      else followScroll();
      request();
    }
    function resize() {
      puzzle?.resize();
      request();
    }
    function onLost(event: Event) {
      event.preventDefault();
      lost = true;
      painted = false;
      setReady(false);
    }
    function onRestore() {
      lost = false;
      resize();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      followScroll();
      request();
    });
    const resizer = new ResizeObserver(resize);
    const abort = new AbortController();
    const options = { signal: abort.signal };
    async function init() {
      const context = surface.getContext("webgl2", { alpha: true, antialias: true });
      if (!context) return;
      const { createPuzzle } = await import("./puzzle");
      if (!active) return;
      puzzle = createPuzzle(surface, context);
      controls.request = () => {
        followScroll();
        request();
      };
      observer.observe(surface);
      resizer.observe(surface);
      surface.addEventListener("webglcontextlost", onLost, options);
      surface.addEventListener("webglcontextrestored", onRestore, options);
      button.addEventListener("pointerdown", start, options);
      window.addEventListener("pointermove", move, options);
      window.addEventListener("scroll", followScroll, { ...options, passive: true });
      button.addEventListener("lostpointercapture", end, options);
      button.addEventListener("click", twist, options);
      button.addEventListener("keydown", key, options);
      document.addEventListener("visibilitychange", request, options);
      motion.addEventListener("change", updateMotion, options);
      updateMotion();
      resize();
    }
    init().catch(() => {
      // Keep the pre-rendered model visible if the WebGL module cannot load.
      if (active) setReady(false);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      abort.abort();
      observer.disconnect();
      resizer.disconnect();
      puzzle?.dispose();
    };
  }, [waiting]);

  function toggle() {
    playback.current.paused = !paused;
    setPaused(!paused);
    playback.current.request();
  }

  return (
    <figure className="sculpture" data-ready={ready} data-playing={!paused && !reduced}>
      <div className="sculpture-shadow" />
      <button
        type="button"
        className="puzzle"
        aria-label="Twist the 3D cube"
        aria-describedby="cube-help"
        aria-hidden={!ready}
        disabled={!ready}
      >
        <canvas aria-hidden="true" ref={canvas} />
      </button>
      <figcaption>
        <span id="cube-help">
          <Rotate3D size={19} aria-hidden="true" /> Drag to rotate
          <span className="sr-only"> or use arrow keys. Press Enter to twist the layers and Home to reset.</span>
        </span>
        {!reduced && (
          <button type="button" onClick={toggle} aria-label={paused ? "Play cube animation" : "Pause cube animation"}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        )}
      </figcaption>
    </figure>
  );
}
