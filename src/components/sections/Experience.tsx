"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { experience } from "@/lib/portfolio";

function Artwork({ art, active }: { art: string; active?: boolean }) {
  return (
    <div className={`role-art role-${art}`} data-current={active} aria-hidden="true">
      <Image src={art === "fashion" ? "/work/sunburst.webp" : `/experience/${art}.webp`}
        alt="" fill unoptimized draggable={false} />
    </div>
  );
}

export default function Experience() {
  const section = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);
  const [preview, setPreview] = useState(0);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        scrollTrigger: { trigger: section.current, start: "top 78%", once: true },
        defaults: { ease: "power3.out" },
      })
        .from(".career-heading h2", { opacity: 0, y: 30, duration: .78 })
        .from(".role-frame", { clipPath: "inset(48% 0 48% 0)", duration: .95 }, .1)
        .from(".role", { y: 40, opacity: 0, stagger: .095, duration: .8 }, .04);
    });
    return () => mm.revert();
  }, { scope: section });

  return (
    <section className="wrap block-section career" id="experience" ref={section} aria-labelledby="experience-title">
      <div className="career-heading">
        <h2 id="experience-title">Experience<span className="period" /></h2>
        <div className="role-frame" aria-hidden="true">
          {experience.map(({ art }, index) => <Artwork key={art} art={art} active={preview === index} />)}
          <span className="role-position">{String(preview + 1).padStart(2, "0")} / {String(experience.length).padStart(2, "0")}</span>
        </div>
      </div>
      <div className="role-list" onPointerLeave={() => { if (open !== null) setPreview(open); }}>
        {experience.map(({ company, role, dates, description, art }, index) => (
          <article className="role" key={art} data-active={preview === index}
            onPointerMove={event => {
              if (event.pointerType === "mouse" && preview !== index) setPreview(index);
            }}>
            <h3>
              <button type="button" aria-expanded={open === index} aria-controls={`role-${art}`}
                onFocus={() => setPreview(index)}
                onClick={() => {
                  const opening = open !== index;
                  if (opening && matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    const row = section.current?.querySelectorAll(".role")[index];
                    requestAnimationFrame(() => row?.scrollIntoView({ block: "nearest" }));
                  }
                  setOpen(open === index ? null : index);
                  setPreview(index);
                }}>
                <span className="role-text">
                  <strong>{company}</strong>
                  <span>{role}</span>
                </span>
                <span className="role-dates">{dates}</span>
                <span className="role-toggle"><Plus aria-hidden="true" size={21} /></span>
              </button>
            </h3>
            <div id={`role-${art}`} className="role-info" aria-hidden={open !== index}
              onTransitionEnd={event => {
                if (open === index && event.propertyName === "grid-template-rows") {
                  event.currentTarget.parentElement?.scrollIntoView({ block: "nearest" });
                }
              }}>
              <div>
                <p>{description}</p>
                <Artwork art={art} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
