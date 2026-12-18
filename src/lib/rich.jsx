import { Fragment } from "react";

const parts = (text) => text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);

/** "**bold** plain" → [<b>bold</b>, " plain"] */
export const rich = (text) => parts(text).map((part, i) =>
  part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <Fragment key={i}>{part}</Fragment>);

/** Same as rich(), with every word in a .Word span so text can light up word by word on scroll. */
export const words = (text) => parts(text).map((part, i) => {
  const bold = part.startsWith("**");
  const ws = (bold ? part.slice(2, -2) : part).split(/(\s+)/).map((w, j) => (!w || /^\s+$/.test(w) ? w : <span key={j} className="Word">{w}</span>));
  return bold ? <b key={i}>{ws}</b> : <Fragment key={i}>{ws}</Fragment>;
});
