import { Download } from "lucide-react";
import Experience from "./Experience";
import Toolkit from "./Toolkit";

export default function About() {
  return (
    <>
      <section className="wrap block-section split" id="about" aria-labelledby="about-title">
        <div>
          <h2 id="about-title">About me<span className="period" /></h2>
          <a className="text-link" href="/Daniel-Ikediashi-Resume.pdf" download>
            Download résumé <Download size={17} />
          </a>
        </div>
        <div className="bio">
          <p>I’m Daniel Amechi Ikediashi, a full-stack developer, visual designer and <em>AI prompt engineer</em> based in Lagos, Nigeria.</p>
          <p>At AdirEssence, I design fashion campaigns and build the store people land on. I care as much about how a fabric looks on a small screen as I do about checking its stock before someone pays.</p>
          <p>I studied Computer Science at Trinity University in Lagos and graduated with upper second-class honours in 2026.</p>
        </div>
      </section>
      <Toolkit />
      <Experience />
    </>
  );
}
