import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";
import { Page } from "../components/Page.jsx";
import { PortraitHero } from "../components/PortraitHero.jsx";
import { Notes } from "../components/Notes.jsx";
import { Scramble } from "../components/Text.jsx";
import { home } from "../data/site.js";

export default function Home() {
  const statement = useRef(null);
  const entered = useStore((s) => s.entered);

  // DOM reveal for the headline. With WebGL running the DOM copy is transparent and the scene
  // plays its own reveal; without WebGL this is what people see.
  useEffect(() => {
    if (!entered || reducedMotion || document.documentElement.classList.contains("scene-text")) return;
    const t = gsap.from(statement.current.querySelectorAll(".SceneLine"), { yPercent: 110, duration: 1.4, ease: "expo", stagger: 0.12, delay: 0.3 });
    return () => t.kill();
  }, [entered]);

  return (
    <Page className="Home">
      <PortraitHero />

      <div className="Main">
        <p className="Main__id">
          {home.id.map((t, i) => <Scramble key={t} text={t} delay={0.9 + i * 0.1} />)}
        </p>

        <Notes notes={home.notes} />

        <h1 ref={statement} className="Main__statement" aria-label={home.statement.map(([t]) => t).join(" ")}>
          {home.statement.map(([text, col], i) => (
            <span key={text} className="SceneLine__mask" style={{ "--col": col, "--t": (col - 1) / 11 }} aria-hidden="true">
              <span className="SceneLine" data-scene-text data-index={i}>{text}</span>
            </span>
          ))}
        </h1>

        <p className="Main__intro" data-fade>{home.intro}</p>
        <p className="Main__hint" aria-hidden="true"><Scramble text={home.hint} delay={1.6} /></p>
      </div>
    </Page>
  );
}
