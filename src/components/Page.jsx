import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";
import { site } from "../data/site.js";

/**
 * Wraps a route. Sets the title and fades in every [data-fade] child once the site has been entered;
 * [data-fade="scroll"] children wait until they scroll into view.
 */
export function Page({ title, className = "", children }) {
  const ref = useRef(null);
  const entered = useStore((s) => s.entered);

  useEffect(() => {
    document.title = title ? `${title} · ${site.name}` : `${site.name} · ${site.role}`;
  }, [title]);

  useEffect(() => {
    const root = ref.current;
    if (!entered || !root) return;
    const ctx = gsap.context(() => {
      const now = gsap.utils.toArray('[data-fade]:not([data-fade="scroll"])');
      const later = gsap.utils.toArray('[data-fade="scroll"]');
      if (reducedMotion) return gsap.set([...now, ...later], { autoAlpha: 1 });
      gsap.fromTo(now, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo", stagger: 0.06, delay: 0.35 });
      later.forEach((el) =>
        gsap.fromTo(el, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: "expo", scrollTrigger: { trigger: el, start: "top 90%", once: true } })
      );
    }, root);
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { clearTimeout(refresh); ctx.revert(); };
  }, [entered]);

  return <main ref={ref} className={`Page ${className}`}>{children}</main>;
}
