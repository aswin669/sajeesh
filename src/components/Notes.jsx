import { useEffect, useRef } from "react";
import { gsap, SCRAMBLE_CHARS, reducedMotion } from "../lib/motion.js";
import { useStore } from "../lib/store.js";

const LINES = 3;
const NOTE_H = 48;
const isMobile = () => window.innerWidth <= 768;
const layout = () => (isMobile() ? { columns: [0, 6], span: 6 } : { columns: [0, 3, 6, 9], span: 3 });

/** Normalise a note: either ["l1","l2","l3"] (drifts) or { lines, col, band, pos } (pinned). */
const norm = (n) => (Array.isArray(n) ? { lines: n } : n);

/**
 * Small three-line mono notes around the headline, in the free bands above and below it.
 * Pinned notes (with `col`) scramble in at a fixed spot and stay; the others scramble in at a
 * random free column, linger, scramble out and reappear elsewhere.
 */
export function Notes({ notes }) {
  const ref = useRef(null);
  const entered = useStore((s) => s.entered);
  const items = notes.map(norm);

  useEffect(() => {
    const root = ref.current;
    if (!entered || !root) return;
    const { columns, span } = layout();
    const els = [...root.querySelectorAll(".Notes__note")];
    const taken = new Set();

    const bands = () => {
      const box = root.getBoundingClientRect();
      const st = root.parentElement.querySelector(".Main__statement")?.getBoundingClientRect();
      const list = st ? [[0, st.top - box.top - NOTE_H - 16], [st.bottom - box.top + 16, box.height - NOTE_H]] : [[0, box.height - NOTE_H]];
      return list.map(([a, b]) => [Math.max(0, a), Math.max(0, a, b)]);
    };
    const mobileCol = (c) => (c < 6 ? 0 : 6);
    const write = (el, lines) => el.querySelectorAll("span").forEach((s, i) => (s.textContent = lines[i] ?? ""));
    const position = (el, col, band, pos) => {
      const [a, b] = bands()[Math.min(band, bands().length - 1)];
      el.style.setProperty("--col", col);
      el.style.setProperty("--span", span);
      el.style.setProperty("--top", `${a + (b - a) * pos}px`);
    };
    const scrambleIn = (tl, el, lines, at = 0) =>
      el.querySelectorAll("span").forEach((s, i) => tl.to(s, { duration: 1, scrambleText: { text: lines[i] ?? "", chars: SCRAMBLE_CHARS, speed: 0.6 } }, at + i * 0.12));

    const ctx = gsap.context(() => {
      const floating = items.filter((n) => n.col === undefined);

      items.forEach((note, i) => {
        const el = els[i];
        if (!el) return;

        // pinned: fixed spot, appears once
        if (note.col !== undefined) {
          // on phones a note can sit somewhere else: { mobile: { band, pos } }
          const m = isMobile() ? note.mobile ?? {} : {};
          const col = isMobile() ? mobileCol(note.col) : note.col;
          const band = m.band ?? note.band ?? 0, pos = m.pos ?? note.pos ?? 0.5;
          taken.add(`${col}:${band}`);
          position(el, col, band, pos);
          if (reducedMotion) { write(el, note.lines); gsap.set(el, { autoAlpha: 1 }); return; }
          write(el, ["", "", ""]);
          const tl = gsap.timeline({ delay: 1.4 + i * 0.35 });
          tl.set(el, { autoAlpha: 1 });
          scrambleIn(tl, el, note.lines);
          return;
        }

        // drifting: random free spot, cycles
        const cycle = () => {
          const free = [];
          bands().forEach((band, bi) => columns.forEach((c) => !taken.has(`${c}:${bi}`) && free.push({ key: `${c}:${bi}`, col: c, bi })));
          if (!free.length) return gsap.delayedCall(1, cycle);
          const slot = gsap.utils.random(free);
          const lines = gsap.utils.random(floating).lines;
          taken.add(slot.key);
          position(el, slot.col, slot.bi, Math.random());
          if (reducedMotion) { write(el, lines); gsap.set(el, { autoAlpha: 1 }); return; }
          write(el, ["", "", ""]);
          const tl = gsap.timeline({ onComplete: () => { taken.delete(slot.key); gsap.delayedCall(gsap.utils.random(0.6, 1.8), cycle); } });
          tl.set(el, { autoAlpha: 1 });
          scrambleIn(tl, el, lines);
          tl.to({}, { duration: gsap.utils.random(4.5, 8) });
          tl.addLabel("out");
          el.querySelectorAll("span").forEach((s, j) => tl.to(s, { duration: 0.6, scrambleText: { text: " ", chars: SCRAMBLE_CHARS, speed: 0.8 } }, `out+=${j * 0.08}`));
          tl.set(el, { autoAlpha: 0 });
        };
        gsap.delayedCall(1.6 + i * gsap.utils.random(0.8, 1.6), cycle);
      });
    }, root);
    return () => ctx.revert();
  }, [entered]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="Notes" ref={ref} aria-hidden="true">
      {items.map((_, i) => (
        <p className="Notes__note" key={i}>
          {Array.from({ length: LINES }, (_, j) => <span key={j} />)}
        </p>
      ))}
    </div>
  );
}
