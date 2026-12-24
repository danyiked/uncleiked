"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, GalleryHorizontal, Grid2X2, List, Plus, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { projects, type Project } from "@/lib/portfolio";

const layouts = [
  { name: "Showcase", Icon: GalleryHorizontal },
  { name: "Grid", Icon: Grid2X2 },
  { name: "List", Icon: List },
] as const;
type Layout = (typeof layouts)[number]["name"];
const number = (index: number) => String(index + 1).padStart(2, "0");
const exploreLabel = (project: Project) => `Explore ${project.name}${project.inDevelopment ? ", in development" : ""}`;

function Preview({ project }: { project: Project }) {
  return (
    <span className={`work-art art-${project.id}`} aria-hidden="true">
      <span className="art-backdrop" />
      <span className="devices">
        <span className="desktop">
          <Image src={project.image} alt="" unoptimized width={1440} height={950} draggable={false} />
        </span>
        <span className="phone">
          <Image src={`/work/${project.id}-phone.webp`} alt="" unoptimized width={400} height={840} draggable={false} />
        </span>
      </span>
    </span>
  );
}

function Visit({ project }: { project: Project }) {
  return (
    <a className="visit" href={project.url} target="_blank" rel="noreferrer" aria-label={`Visit ${project.name} site`}>
      <span>Visit site</span> <ArrowUpRight size={20} />
    </a>
  );
}

function Category({ project }: { project: Project }) {
  return (
    <span className="project-category">
      {project.category}
      {project.inDevelopment && <span className="stage-status">In development</span>}
    </span>
  );
}

function Showcase({ onExplore }: { onExplore: (project: Project) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [slide, setSlide] = useState({ current: 0, previous: -1, direction: 1 });
  const [visible, setVisible] = useState(false);
  const project = projects[slide.current];

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= .5);
    }, { threshold: .5 });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  function advance(direction: number) {
    setSlide(({ current }) => ({
      current: (current + direction + projects.length) % projects.length,
      previous: current,
      direction,
    }));
  }

  return (
    <div
      className="showcase"
      ref={stage}
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      data-direction={slide.direction}
      data-running={visible}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          advance(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div className="slide-art" aria-hidden="true">
        {projects.map((item, index) => (
          <div key={item.id} className={index === slide.current ? "current" : index === slide.previous ? "previous" : ""}>
            <Preview project={item} />
          </div>
        ))}
      </div>

      <button
        type="button"
        className="explore"
        aria-label={exploreLabel(project)}
        aria-haspopup="dialog"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          swiped.current = false;
          drag.current = { x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (!event.isPrimary || !drag.current) return;
          const dx = event.clientX - drag.current.x;
          const dy = event.clientY - drag.current.y;
          drag.current = null;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
            swiped.current = true;
            advance(dx < 0 ? 1 : -1);
          }
        }}
        onPointerCancel={() => { drag.current = null; }}
        onClick={(event) => {
          if (swiped.current && event.detail) return;
          onExplore(project);
        }}
      >
        <span className="slide-caption" key={project.id}>
          <span className="slide-name">{project.name} <Plus aria-hidden="true" /></span>
          <Category project={project} />
        </span>
      </button>

      <button type="button" className="change-project prev" aria-label="Previous project" onClick={() => advance(-1)}>
        <ArrowLeft size={20} /> <span>Prev</span>
      </button>
      <button type="button" className="change-project next" aria-label="Next project" onClick={() => advance(1)}>
        <span>Next</span> <ArrowRight size={20} />
      </button>

      <div className="slide-counter">
        <span className="sr-only" aria-live="off">
          {project.name}, project {slide.current + 1} of {projects.length}
        </span>
        <span aria-hidden="true">{number(slide.current)}</span>
        <span className="slide-progress" aria-hidden="true">
          <span key={project.id} onAnimationEnd={() => advance(1)} />
        </span>
        <span aria-hidden="true">{number(projects.length - 1)}</span>
      </div>
      <Visit project={project} />
    </div>
  );
}

export default function Work() {
  const work = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [layout, setLayout] = useState<Layout>("Showcase");
  const [selected, setSelected] = useState<Project | null>(null);

  useGSAP(() => {
    if (layout !== "Showcase") return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: work.current,
          start: "top 94%",
          end: "top 78px",
          scrub: .38,
          invalidateOnRefresh: true,
        },
      });
      reveal
        .fromTo(".showcase", { scale: .54, borderRadius: 64 }, { scale: 1, borderRadius: 16 }, 0)
        .from(".slide-art", { scale: 1.28 }, 0);
    });
    return () => mm.revert();
  }, { scope: work, dependencies: [layout], revertOnUpdate: true });

  useEffect(() => {
    if (selected && dialog.current) {
      dialog.current.showModal();
      dialog.current.scrollTo(0, 0);
    }
  }, [selected]);

  function changeLayout(next: Layout) {
    if (next === layout) return;
    // Keep the toolbar in view when the sticky showcase releases.
    if (layout === "Showcase" && work.current && work.current.getBoundingClientRect().top < 76) {
      work.current.scrollIntoView({ behavior: "instant" });
    }
    setLayout(next);
  }

  return (
    <section id="work" ref={work} className="work" data-layout={layout} aria-labelledby="work-title">
      <div className="work-content">
        <div className="work-toolbar wrap">
          <h2 id="work-title">Selected work<span className="period" /></h2>
          <div role="group" aria-label="Work layout" className="view-options">
            {layouts.map(({ name, Icon }) => (
              <button type="button" key={name} aria-label={name} aria-pressed={name === layout} onClick={() => changeLayout(name)}>
                <Icon size={17} aria-hidden="true" /> <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
        {layout === "Showcase" ? (
          <Showcase onExplore={setSelected} />
        ) : (
          <div className="work-index wrap" key={layout}>
            {projects.map((project, index) => (
              <article className="entry" key={project.id}>
                <button className="entry-open" type="button" aria-haspopup="dialog"
                  aria-label={exploreLabel(project)} onClick={() => setSelected(project)}>
                  <Preview project={project} />
                  <span className="entry-number">{number(index)}</span>
                  <span className="entry-name">{project.name}<Plus size={22} aria-hidden="true" /></span>
                  <Category project={project} />
                </button>
                <Visit project={project} />
              </article>
            ))}
          </div>
        )}
      </div>

      <dialog ref={dialog} className="project-dialog" aria-labelledby="story-title"
        onClose={() => setSelected(null)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="story">
          <button className="icon close-story" type="button" aria-label="Close project"
            onClick={() => dialog.current?.close()}><X size={21} /></button>
          {selected && (
            <>
              <Preview project={selected} />
              <div className="story-content">
                <Category project={selected} />
                <h3 id="story-title">{selected.name}</h3>
                <h4>{selected.heading}</h4>
                {selected.story.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                <ul>{selected.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                <Visit project={selected} />
              </div>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
