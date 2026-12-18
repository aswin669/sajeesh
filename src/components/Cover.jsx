import { useMemo } from "react";

// Generated placeholder artwork: a halftone dot field tinted by `hue`.
// Pass `src` (a real image path) to show your own image instead.
export function Cover({ hue = 60, variant = 0, src, alt = "", className = "" }) {
  const dots = useMemo(() => {
    const out = [], cols = 16, rows = 20, k = variant * 1.7 + hue * 0.01;
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const u = x / cols - 0.5, v = y / rows - 0.5;
        const w = Math.sin(u * (6 + variant) + k) * Math.cos(v * (5 + variant * 0.5) - k) + Math.sin(Math.hypot(u, v) * 14 - k * 2);
        const r = Math.max(0.4, (w + 2) * 3.1);
        out.push(<circle key={`${x}-${y}`} cx={x * 25 + 12.5} cy={y * 25 + 12.5} r={r} />);
      }
    return out;
  }, [hue, variant]);

  if (src) return <img className={`Cover ${className}`} src={src} alt={alt} loading="lazy" decoding="async" />;

  return (
    <svg className={`Cover ${className}`} viewBox="0 0 400 500" role="img" aria-label={alt} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g-${hue}-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 30% 14%)`} />
          <stop offset="1" stopColor={`hsl(${(hue + 40) % 360} 25% 6%)`} />
        </linearGradient>
      </defs>
      <rect width="400" height="500" fill={`url(#g-${hue}-${variant})`} />
      <g fill={`hsl(${hue} 85% 68%)`} opacity="0.85">{dots}</g>
    </svg>
  );
}
