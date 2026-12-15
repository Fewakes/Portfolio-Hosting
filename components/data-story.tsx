"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { dataStory } from "@/lib/data";
import { EASE } from "@/lib/hooks";
import { morphFromProgress } from "@/lib/story";

/**
 * Scroll story: a sticky Three.js scene where data points reorganise from a raw
 * cloud into lakehouse layers, a star schema and finally a bar chart.
 * Three.js is only downloaded when the section is about to come into view.
 */
export default function DataStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(0);
  const [failed, setFailed] = useState(false);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const update = (value: number) => setStage(Math.round(morphFromProgress(value)));
    update(scrollYProgress.get());
    return scrollYProgress.on("change", update);
  }, [scrollYProgress]);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const load = async () => {
      try {
        const { createDataStoryScene } = await import("./data-story-scene");
        if (disposed) return;
        cleanup = createDataStoryScene(container, {
          getProgress: () => scrollYProgress.get(),
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
      } catch {
        container.replaceChildren();
        if (!disposed) setFailed(true);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void load();
        }
      },
      { rootMargin: "900px 0px" }
    );
    observer.observe(container);

    return () => {
      disposed = true;
      observer.disconnect();
      if (cleanup) cleanup();
    };
  }, [scrollYProgress]);

  return (
    <section ref={sectionRef} id="approach" aria-labelledby="approach-title" className="relative h-[280vh] lg:h-[320vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div ref={canvasRef} aria-hidden className="absolute inset-0" />
        {failed ? (
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_55%,rgba(45,226,196,0.14),transparent)]"
          />
        ) : null}

        {/* Keeps the text readable over the particles, and blends into the sections around it. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/90 via-ink-950/20 to-transparent lg:bg-gradient-to-r lg:from-ink-950/80 lg:via-ink-950/10 lg:to-transparent"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink-950 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-950 to-transparent" />

        <div className="container-site relative flex h-full flex-col justify-start pt-24 sm:pt-28 lg:justify-center lg:pt-0">
          <div className="max-w-[27rem]">
            <p className="eyebrow flex items-center gap-3">
              <span className="text-ink-400">01</span>
              <span aria-hidden className="h-px w-10 bg-gradient-to-r from-brand-teal to-transparent" />
              Approach
            </p>
            <h2
              id="approach-title"
              className="mt-4 text-balance text-[2rem] font-semibold leading-[1.05] tracking-[-0.04em] text-ink-50 sm:text-4xl lg:text-[2.9rem]"
            >
              How I turn raw data into{" "}
              <span className="font-serif font-normal italic tracking-[-0.02em] text-gradient">decisions.</span>
            </h2>

            <ol className="relative mt-8 flex flex-col gap-1 pl-6 sm:mt-10">
              <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-white/10" />
              <motion.span
                aria-hidden
                style={{ scaleY: bar }}
                className="absolute bottom-1 left-0 top-1 w-px origin-top bg-gradient-to-b from-brand-teal via-brand-cyan to-brand-amber"
              />
              {dataStory.map((item, i) => {
                const active = i === stage;
                return (
                  <li key={item.step} className="relative py-1.5" aria-current={active ? "step" : undefined}>
                    <span
                      aria-hidden
                      className={clsx(
                        "absolute -left-[1.84rem] top-[0.9rem] h-2 w-2 rounded-full transition-all duration-500",
                        active
                          ? "bg-brand-teal shadow-[0_0_12px_rgba(45,226,196,0.9)]"
                          : i < stage
                            ? "bg-brand-cyan/70"
                            : "bg-ink-600"
                      )}
                    />
                    <div className="flex items-baseline gap-3">
                      <span className={clsx("font-mono text-xs", active ? "text-brand-teal" : "text-ink-500")}>
                        {item.step}
                      </span>
                      <h3
                        className={clsx(
                          "text-lg font-semibold tracking-tight transition-colors duration-500 sm:text-xl",
                          active ? "text-ink-50" : "text-ink-500"
                        )}
                      >
                        {item.title}
                      </h3>
                    </div>
                    <AnimatePresence initial={false}>
                      {active ? (
                        <motion.div
                          key="detail"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.45, ease: EASE }}
                          className="overflow-hidden pl-[1.9rem]"
                        >
                          <p className="pt-2 text-[0.95rem] leading-relaxed text-ink-300">{item.body}</p>
                          <ul className="flex flex-wrap gap-1.5 pb-2 pt-3">
                            {item.tags.map((tag) => (
                              <li key={tag} className="chip">
                                {tag}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-6 right-5 flex items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-400 sm:right-8">
          <span className="text-ink-100">0{stage + 1}</span>
          <span aria-hidden className="h-px w-8 bg-white/20" />
          <span>04</span>
        </div>
      </div>

      <div className="sr-only">
        {dataStory.map((item) => (
          <p key={item.step}>
            {item.title}: {item.body}
          </p>
        ))}
      </div>
    </section>
  );
}
