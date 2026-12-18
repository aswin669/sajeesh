import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Observer } from "gsap/Observer";
import { CustomEase } from "gsap/CustomEase";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Observer, CustomEase);
gsap.config({ nullTargetWarn: false });
CustomEase.create("expo", "0.16, 1, 0.3, 1");
CustomEase.create("inout", "0.76, 0, 0.24, 1");

export const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;

// Lenis smooth scroll driven by the GSAP ticker so ScrollTrigger stays in sync.
export const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: !reducedMotion });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

export const SCRAMBLE_CHARS = "▖▗▘▙▚▛▜▝▞▟░▒▓/\\<>_-+=*#";

export { gsap, ScrollTrigger, SplitText, Observer };
