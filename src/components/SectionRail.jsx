import { useEffect, useState } from "react";
import { ScrollTrigger } from "../lib/motion.js";
import { Scramble } from "./Text.jsx";

/**
 * Fixed rail on the left edge: names the [data-section] in the middle of the screen
 * and fills as the page scrolls. `root` is the element holding the sections.
 */
export function SectionRail({ root, initial = "" }) {
  const [section, setSection] = useState(initial);
  const [fill, setFill] = useState(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !fill) return;
    const triggers = [...el.querySelectorAll("[data-section]")].map((s) =>
      ScrollTrigger.create({ trigger: s, start: "top 50%", end: "bottom 50%", onToggle: (self) => self.isActive && setSection(s.dataset.section) }));
    triggers.push(ScrollTrigger.create({
      trigger: el, start: "top top", end: "bottom bottom",
      onUpdate: (self) => { fill.style.transform = `scaleY(${self.progress.toFixed(4)})`; },
    }));
    return () => triggers.forEach((t) => t.kill());
  }, [root, fill]);

  return (
    <div className="SectionRail" aria-hidden="true">
      <span className="SectionRail__track"><span className="SectionRail__fill" ref={setFill} /></span>
      <span className="SectionRail__text"><Scramble key={section} text={section} /></span>
    </div>
  );
}
