"use client";

import { useEffect, useRef, useState } from "react";

// Shows a sign drawn at its design size (e.g. 864×1152) shrunk to fit the
// screen. When printing, globals.css swaps in `--print-scale` so the sign
// fills its real paper size exactly.
export function FitScale({
  width,
  height,
  printScale,
  page,
  children,
}: {
  width: number;
  height: number;
  printScale: number;
  page: string; // Matches an @page rule in globals.css
  children: React.ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    observer.observe(el);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div
      ref={frame}
      className={`sign-frame sign-page-${page} relative w-full overflow-hidden shadow-[0_20px_40px_rgba(31,58,46,0.18)] print:shadow-none`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="sign-inner absolute left-0 top-0 origin-top-left"
        style={
          {
            width,
            height,
            transform: `scale(${scale})`,
            "--print-scale": printScale,
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
}
