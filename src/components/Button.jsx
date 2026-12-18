import { Link } from "react-router";
import { Scramble } from "./Text.jsx";

const ARROWS = { right: "M2.5 8H13.5M9 3.5L13.5 8L9 12.5", left: "M13.5 8H2.5M7 3.5L2.5 8L7 12.5", "up-right": "M4 12L12 4M5.5 4H12v6.5" };

/** A straight arrow pointing right, left or up-right. */
export const Dir = ({ to = "right", className = "" }) => (
  <svg className={`Dir ${className}`} viewBox="0 0 16 16" aria-hidden="true"><path d={ARROWS[to]} /></svg>
);

/**
 * Glass bar button with a left rule and a wipe on hover. Give `to` for an in-site link,
 * `href` for an outside link, or `onClick` for a plain button.
 */
export function Button({ href, to, onClick, label, meta, arrow = "right", className = "", ...rest }) {
  const Tag = to ? Link : href ? "a" : "button";
  const props = to ? { to } : href ? { href, target: "_blank", rel: "noopener noreferrer" } : { type: "button", onClick };
  return (
    <Tag className={`button ${className}`} {...props} {...rest}>
      <span className="button__body">
        <span className="button__label"><Scramble text={label} onMount={false} /></span>
        {meta && <span className="button__meta">{meta}</span>}
      </span>
      {arrow && <span className={`button__arrow button__arrow--${arrow}`} aria-hidden="true"><Dir to={arrow} /><Dir to={arrow} /></span>}
    </Tag>
  );
}
