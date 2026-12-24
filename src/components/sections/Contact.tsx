"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";
import { email } from "@/lib/portfolio";
import Socials from "../Socials";

export default function Contact() {
  const [feedback, setFeedback] = useState("");
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback("Email copied");
    } catch {
      setFeedback("Select the address to copy it");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFeedback(""), 2600);
  }

  return (
    <footer id="contact">
      <div className="wrap">
        <h2><a href={`mailto:${email}`}>Let’s talk <ArrowUpRight strokeWidth={1.45} /></a></h2>
        <div className="email">
          <a href={`mailto:${email}`}>{email}</a>
          <button className="icon" type="button" title="Copy email address" aria-label="Copy email address" onClick={copyEmail}>
            {feedback === "Email copied" ? <Check size={20} /> : <Copy size={19} />}
          </button>
          <span role="status">{feedback}</span>
        </div>
        <div className="foot">
          <Socials />
          <span>© {new Date().getFullYear()} Daniel Ikediashi</span>
          <a className="text-link" href="#home">Back to top <ArrowUp size={18} /></a>
        </div>
      </div>
    </footer>
  );
}
