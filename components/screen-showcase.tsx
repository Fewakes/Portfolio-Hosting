"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { EASE, usePrefersReducedMotion } from "@/lib/hooks";

type Screen = { src: string; label: string };

/** Where each phone sits relative to the one in front (offset 0). */
const SLOTS: Record<number, { x: string; y: string; scale: number; rotate: number; opacity: number; z: number }> = {
  [-2]: { x: "-118%", y: "-44%", scale: 0.72, rotate: -10, opacity: 0.45, z: 10 },
  [-1]: { x: "-66%", y: "-47%", scale: 0.86, rotate: -5, opacity: 0.85, z: 20 },
  0: { x: "0%", y: "-50%", scale: 1, rotate: 0, opacity: 1, z: 30 },
  1: { x: "66%", y: "-47%", scale: 0.86, rotate: 5, opacity: 0.85, z: 20 },
  2: { x: "118%", y: "-44%", scale: 0.72, rotate: 10, opacity: 0.45, z: 10 },
};

/**
 * Real app screenshots fanned out like phones. Advances on its own while on screen
 * (paused on hover and for reduced motion); click a phone or a dot to bring it forward.
 */
export default function ScreenShowcase({ screens, title }: { screens: Screen[]; title: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = screens.length;

  useEffect(() => {
    if (!inView || paused || reduced || count < 2) return;
    const id = window.setInterval(() => setActive((current) => (current + 1) % count), 3200);
    return () => window.clearInterval(id);
  }, [inView, paused, reduced, count]);

  return (
    <div
      ref={ref}
      className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-ink-900/70"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_45%,rgba(246,196,83,0.16),transparent_70%)]"
      />
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative aspect-[4/5] w-full sm:aspect-[5/4]">
        {screens.map((screen, i) => {
          let offset = (i - active + count) % count;
          if (offset > count / 2) offset -= count;
          const visible = Math.abs(offset) <= 2;
          const slot = SLOTS[visible ? offset : offset < 0 ? -2 : 2];
          return (
            <motion.button
              key={screen.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show the ${screen.label} screen`}
              aria-hidden={!visible}
              tabIndex={visible ? 0 : -1}
              className={clsx(
                "absolute left-[28%] top-1/2 w-[44%] cursor-pointer rounded-[1.25rem] sm:left-[34%] sm:w-[32%] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-amber",
                !visible && "pointer-events-none"
              )}
              style={{ zIndex: slot.z }}
              initial={false}
              animate={{
                x: slot.x,
                y: slot.y,
                scale: slot.scale,
                rotate: slot.rotate,
                opacity: visible ? slot.opacity : 0,
              }}
              transition={{ duration: reduced ? 0 : 0.75, ease: EASE }}
            >
              <span className="block rounded-[1.25rem] bg-black/70 p-[3px] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.9)] ring-1 ring-white/15">
                <span className="relative block aspect-[260/562] overflow-hidden rounded-[1.05rem] bg-ink-950">
                  <Image
                    src={screen.src}
                    alt={`${title}: ${screen.label} screen`}
                    fill
                    sizes="(min-width: 1024px) 200px, (min-width: 640px) 32vw, 44vw"
                    className="object-cover object-top"
                  />
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="relative flex items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3">
        <p className="font-mono text-xs text-ink-300">
          <span className="text-brand-amber">{String(active + 1).padStart(2, "0")}</span>
          <span className="text-ink-500"> / {String(count).padStart(2, "0")} · </span>
          {screens[active].label}
        </p>
        <div className="flex items-center gap-1.5">
          {screens.map((screen, i) => (
            <button
              key={screen.src}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show the ${screen.label} screen`}
              className={clsx(
                "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                i === active ? "w-5 bg-brand-amber" : "w-1.5 bg-white/20 hover:bg-white/40"
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
