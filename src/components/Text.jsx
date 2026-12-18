import { useEffect, useRef } from "react";
import { gsap, SplitText, SCRAMBLE_CHARS, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";

/**
 * Masked line reveal. Splits its text into lines (re-splitting on resize) and slides them up
 * once the preloader is done; with `scroll` it waits until it scrolls into view.
 */
export function Stagger({ as: Tag = "div", className = "", delay = 0, scroll = false, children, ...rest }) {
  const ref = useRef(null);
  const entered = useStore((s) => s.entered);

  useEffect(() => {
    if (!entered) return;
    const el = ref.current;
    let split, alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { visibility: "visible" });
          if (reducedMotion) return;
          return gsap.from(self.lines, {
            yPercent: 115,
            duration: 1.3,
            ease: "expo",
            stagger: 0.085,
            delay: scroll ? 0 : delay,
            scrollTrigger: scroll ? { trigger: el, start: "top 88%", once: true } : undefined,
          });
        },
      });
    });
    return () => { alive = false; split?.revert(); };
  }, [entered, delay, scroll]);

  return <Tag ref={ref} className={`Stagger ${className}`} {...rest}>{children}</Tag>;
}

/** Text that scrambles into place on mount and again whenever its closest link/button is hovered. */
export function Scramble({ text, className = "", onMount = true, delay = 0 }) {
  const ref = useRef(null);
  const entered = useStore((s) => s.entered);

  useEffect(() => {
    const el = ref.current;
    const play = (d = 0) => {
      if (reducedMotion) return;
      gsap.to(el, { duration: 0.7, delay: d, scrambleText: { text, chars: SCRAMBLE_CHARS, speed: 0.6, revealDelay: 0.15 }, overwrite: true });
    };
    if (entered && onMount) play(delay);
    const host = el.closest("a, button, [data-scramble-host]");
    const onEnter = () => play();
    host?.addEventListener("pointerenter", onEnter);
    return () => host?.removeEventListener("pointerenter", onEnter);
  }, [text, entered, onMount, delay]);

  return (
    <span className={`Scramble ${className}`}>
      <span className="Scramble__sizer" aria-hidden="true">{text}</span>
      <span className="Scramble__text" ref={ref} aria-label={text}>{text}</span>
    </span>
  );
}

/** A small mono label, e.g. "(01)" or "Index". */
export const Label = ({ children, className = "", ...rest }) => (
  <span className={`Label ${className}`} {...rest}>{children}</span>
);

export const Arrow = ({ className = "" }) => (
  <svg className={`Arrow ${className}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);
