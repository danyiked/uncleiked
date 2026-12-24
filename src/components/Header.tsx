"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";

const links = [
  ["home", "Home"],
  ["work", "Work"],
  ["about", "About"],
  ["toolkit", "Toolkit"],
  ["experience", "Experience"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("home");
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const sections = [...links, ["contact"]].map(([id]) => document.getElementById(id)!);
    function update() {
      header.current?.toggleAttribute("data-scrolled", window.scrollY > 16);
      const active = sections.filter((section) => section.getBoundingClientRect().top < innerHeight * .34);
      setCurrent(active.at(-1)?.id ?? "home");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    if (menu.current?.matches(":focus-visible")) {
      header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus();
    }
    function closeOutside(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    }
    const desktop = matchMedia("(min-width: 801px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [open]);

  return (
    <header className="site-header" data-open={open} ref={header}>
      <div className="wrap header-inner">
        <a href="#home" aria-label="Daniel Ikediashi home" className="wordmark" onClick={() => setOpen(false)}>
          <svg width="59" height="36" viewBox="0 0 59 36" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M1 2h13.5a16 16 0 1 1 0 32H1zm8.5 7.5v17H14a8.5 8.5 0 0 0 0-17z" />
            <path d="M33 2h8.5v32H33z" />
            <circle cx="50.7" cy="29.3" r="4.9" fill="var(--accent)" />
          </svg>
        </a>
        <nav id="site-menu" aria-label="Main">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? "location" : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-tools">
          <button className="theme-switch icon" type="button" aria-label="Switch light and dark theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <Moon className="moon" size={20} /><Sun className="sun" size={21} />
          </button>
          <a className="pill talk" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight size={18} />
          </a>
          <button className="menu icon" type="button" ref={menu} aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
