"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MoveHorizontal, Pause, Play, RotateCcw } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { marks } from "@/lib/marks";
import { toolkit, tools } from "@/lib/portfolio";
import Intro from "../three/Intro";
import type { createReel } from "../three/reel";

const first = tools.indexOf("React");

export default function Toolkit() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reel = useRef<ReturnType<typeof createReel>>(null);
  const [selected, setSelected] = useState(first);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState(false);
  const [replay, setReplay] = useState(false);
  const name = tools[selected];
  const currentIndex = useEffectEvent(() => selected);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        scrollTrigger: { trigger: section.current, start: "top 84%", once: true },
        defaults: { ease: "power3.out" },
      })
        .from(".tool-heading", { y: 34, opacity: 0, duration: .8 })
        .from(".tool-stage", { scale: .72, y: 32, opacity: 0, duration: 1.25 }, .08)
        .from(".tool-group", { opacity: 0, y: 26, stagger: .08, duration: .69 }, .3);
    });
    return () => mm.revert();
  }, { scope: section });

  useEffect(() => {
    const surface = canvas.current!;
    let active = true;
    async function load() {
      const { createReel } = await import("../three/reel");
      if (!active) return;
      reel.current = createReel(surface, currentIndex(), setSelected);
      setReady(!!reel.current);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load().catch(() => setReady(false));
    }, { rootMargin: "550px" });
    observer.observe(surface);
    const lost = (event: Event) => { event.preventDefault(); setReady(false); };
    const restored = () => {
      reel.current?.dispose();
      load().catch(() => setReady(false));
    };
    surface.addEventListener("webglcontextlost", lost);
    surface.addEventListener("webglcontextrestored", restored);
    return () => {
      active = false;
      observer.disconnect();
      surface.removeEventListener("webglcontextlost", lost);
      surface.removeEventListener("webglcontextrestored", restored);
      reel.current?.dispose();
      reel.current = null;
    };
  }, []);

  useEffect(() => {
    reel.current?.pause(!playing || replay);
  }, [playing, replay, ready]);

  function select(index: number) {
    const next = (index + tools.length) % tools.length;
    if (!ready) setSelected(next);
    else if (next === selected) reel.current?.turn();
    else reel.current?.select(next);
  }

  return (
    <section className="toolkit" ref={section} aria-labelledby="tool-title" id="toolkit">
      <div className="wrap">
        <div className="tool-heading">
          <h2 id="tool-title">My toolkit<span className="period" /></h2>
          <button type="button" className="text-link replay" disabled={!ready} onClick={() => setReplay(true)}>
            <RotateCcw size={16} /> Replay intro
          </button>
        </div>

        <div className="tool-stage" data-ready={ready} role="group" aria-label="Browse tools"
          onKeyDown={event => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            select(selected + (event.key === "ArrowRight" ? 1 : -1));
          }}>
          <div className="reel">
            <canvas ref={canvas} aria-hidden="true" />
            {!ready && <svg key={name} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
              <path d={marks[name]} />
            </svg>}
          </div>
          <div className="reel-controls">
            <button className="icon" type="button" aria-label="Previous tool" onClick={() => select(selected - 1)}><ArrowLeft size={22} /></button>
            <div aria-live="polite" aria-atomic="true">
              <button type="button" disabled={!ready} aria-label={ready ? `Spin ${name} model` : name}
                onClick={() => reel.current?.turn()}>
                <span key={name}>{name}</span>
              </button>
            </div>
            <button className="icon" type="button" aria-label="Next tool" onClick={() => select(selected + 1)}><ArrowRight size={22} /></button>
          </div>
          {ready && <>
            <span className="reel-hint"><MoveHorizontal size={18} /> Drag to browse</span>
            <button type="button" className="reel-play icon" aria-label={playing ? "Pause logo motion" : "Play logo motion"}
              onClick={() => setPlaying(!playing)}>
              {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
          </>}
        </div>

        <div className="tool-index">
          {toolkit.map(group => (
            <div className="tool-group" key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.tools.map(tool => (
                  <li key={tool}>
                    <button type="button" aria-pressed={name === tool} onClick={() => select(tools.indexOf(tool))}>{tool}</button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      {replay && <Intro onFinish={() => setReplay(false)} />}
    </section>
  );
}
