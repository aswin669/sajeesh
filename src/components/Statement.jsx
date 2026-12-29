import { useEffect, useRef } from "react";
import { gsap, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";

/**
 * Big glowing uppercase statement. `lines` is [[text, column], …]: each line starts at its own
 * column of the 12-column grid. Lines rise in once, then tilt back and blur as they scroll in and out,
 * as if printed on a curved sheet. `opening`: already on screen when the page loads, so it is sharp from
 * the start and only tilts away on the way out.
 */
export function Statement({ lines, as: Tag = "h2", size = "headline", className = "", delay = 0, opening = false }) {
  const ref = useRef(null);
  const entered = useStore((s) => s.entered);

  useEffect(() => {
    const el = ref.current;
    if (!entered || !el) return;
    const inner = el.querySelectorAll(".Statement__line");
    const ctx = gsap.context(() => {
      gsap.set(el, { visibility: "visible" });
      if (reducedMotion) return void el.classList.add("is-risen");
      gsap.from(inner, {
        yPercent: 110, duration: 1.3, ease: "expo", stagger: 0.09, delay,
        onComplete: () => el.classList.add("is-risen"),
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
      inner.forEach((line, i) => {
        const tilt = i % 2 ? -1 : 1;
        gsap.timeline({ scrollTrigger: { trigger: line, start: "top bottom", end: "bottom top", scrub: 0.6 } })
          .fromTo(line.parentElement,
            opening ? { rotateX: 0, rotateY: 0, z: 0, filter: "blur(0px) brightness(1)" }
              : { rotateX: 38, rotateY: tilt * 10, z: -160, filter: "blur(9px) brightness(0.55)" },
            { rotateX: 0, rotateY: 0, z: 0, filter: "blur(0px) brightness(1)", ease: "power2.out", duration: 0.45 })
          .to(line.parentElement, { duration: 0.15 })
          .to(line.parentElement, { rotateX: -42, rotateY: -tilt * 12, z: -200, filter: "blur(12px) brightness(0.5)", ease: "power2.in", duration: 0.4 });
      });
    }, el);
    return () => ctx.revert();
  }, [entered, delay, opening]);

  return (
    <Tag ref={ref} className={`Statement Statement--${size} ${className}`} aria-label={lines.map(([t]) => t).join(" ")}>
      {lines.map(([text, col = 1], i) => (
        <span key={i} className="Statement__mask" style={{ "--col": col }} aria-hidden="true">
          <span className="Statement__line">{text}</span>
        </span>
      ))}
    </Tag>
  );
}
