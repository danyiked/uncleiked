"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download, Globe2 } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import Cube from "../three/Cube";
import Intro from "../three/Intro";
import Socials from "../Socials";

function LagosTime() {
  const clock = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", timeStyle: "medium" });
    const update = () => {
      const now = new Date();
      clock.current!.dateTime = now.toISOString();
      clock.current!.textContent = format.format(now);
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="location">
      <Globe2 size={18} aria-hidden="true" /> Lagos, NG
      <span><time ref={clock} /> WAT</span>
    </div>
  );
}

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const [intro, setIntro] = useState<"playing" | "leaving" | "done">("playing");
  const waiting = intro === "playing";
  useGSAP(() => {
    if (waiting) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power4.out" } })
        .from(".name-line > span", { yPercent: 108, rotation: 4, transformOrigin: "0% 100%", stagger: .09, duration: .92 })
        .from(".sculpture", { scale: .84, rotate: 8, opacity: 0, duration: 1.12 }, 0)
        .from(".hero-intro, .hero-actions", { opacity: 0, y: 15, stagger: .08, duration: .65 }, .25);
    });
    return () => mm.revert();
  }, { scope: hero, dependencies: [waiting] });

  return (
    <section id="home" ref={hero} className="hero" aria-label="Introduction">
      {intro !== "done" && <Intro onReveal={() => setIntro("leaving")} onFinish={() => setIntro("done")} />}
      <div className="wrap hero-inner">
        <div className="hero-stage">
          <div className="hero-copy">
            <div className="availability">Available for work</div>
            <h1 aria-label="Daniel Ikediashi">
              <span className="name-line"><span>Daniel</span></span>
              <span className="name-line"><span>Ikediashi<span className="period" /></span></span>
            </h1>
            <p className="hero-intro">Full-stack developer and visual designer building interactive experiences for the web.</p>
            <div className="hero-actions">
              <a className="pill primary" href="#work">View my work <ArrowDown size={19} /></a>
              <a className="pill secondary" href="/Daniel-Ikediashi-Resume.pdf" download>Résumé <Download size={17} /></a>
            </div>
          </div>
          <Cube waiting={waiting} />
        </div>
        <div className="hero-base">
          <Socials />
          <LagosTime />
        </div>
      </div>
    </section>
  );
}
