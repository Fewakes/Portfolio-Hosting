"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion, useScroll, useSpring } from "framer-motion";
import { dataStory } from "@/lib/data";
import { morphFromProgress } from "@/lib/story";

type SceneState = "waiting" | "ready" | "failed";

/**
 * Scroll story: a sticky Three.js scene where data points reorganise from a raw
 * cloud into lakehouse layers, a star schema and finally a bar chart.
 * Three.js is fetched once the page has loaded and the browser is idle, or as
 * soon as the visitor heads for this section, so it never competes with the
 * first paint or with a scroll in progress.
 */
export default function DataStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const detailRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [stage, setStage] = useState(0);
  const [scene, setScene] = useState<SceneState>("waiting");
  const [detailHeights, setDetailHeights] = useState<number[] | null>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // The current step, and a flag the header reads to drop its blur while this section fills the screen.
  useEffect(() => {
    const root = document.documentElement;
    let pinned = false;
    const update = (value: number) => {
      setStage(Math.round(morphFromProgress(value)));
      const next = value > 0 && value < 1;
      if (next !== pinned) {
        pinned = next;
        root.toggleAttribute("data-immersive", next);
      }
    };
    update(scrollYProgress.get());
    const unsubscribe = scrollYProgress.on("change", update);
    return () => {
      unsubscribe();
      root.removeAttribute("data-immersive");
    };
  }, [scrollYProgress]);

  // Step details are positioned absolutely. Measuring them lets later steps slide down by
  // transform alone, so changing step never triggers layout in the middle of a scroll.
  useEffect(() => {
    const nodes = detailRefs.current;
    const measure = () => {
      const next = nodes.map((node) => (node ? node.offsetHeight : 0));
      setDetailHeights((prev) =>
        prev && prev.length === next.length && prev.every((height, i) => height === next[i]) ? prev : next
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    nodes.forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const panel = panelRef.current;
    const container = canvasRef.current;
    if (!section || !panel || !container) return;
    const controller = new AbortController();
    let cleanup: (() => void) | undefined;
    let started = false;
    let timer = 0;
    let idleId = 0;

    const getProgress = () => {
      const rect = section.getBoundingClientRect();
      const range = rect.height - panel.offsetHeight;
      return range > 0 ? -rect.top / range : 0;
    };

    // Load straight away if the visitor heads for this section...
    const near = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) start();
    });

    const start = () => {
      if (started) return;
      started = true;
      near.disconnect();
      import("./data-story-scene")
        .then(({ createDataStoryScene }) =>
          createDataStoryScene(container, {
            getProgress,
            reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            signal: controller.signal,
          })
        )
        .then((dispose) => {
          if (controller.signal.aborted) {
            dispose();
          } else {
            cleanup = dispose;
            setScene("ready");
          }
        })
        .catch(() => {
          if (!controller.signal.aborted) setScene("failed");
        });
    };

    near.observe(section);

    // ...otherwise once the page has loaded and the browser has a quiet moment.
    const whenIdle = () => {
      timer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(start, { timeout: 2500 });
        else start();
      }, 1200);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      controller.abort();
      near.disconnect();
      window.removeEventListener("load", whenIdle);
      window.clearTimeout(timer);
      if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
      if (cleanup) cleanup();
    };
  }, []);

  const shift = detailHeights ? detailHeights[stage] : 0;
  const reserve = detailHeights ? Math.max(...detailHeights) : 0;

  return (
    <section ref={sectionRef} id="approach" aria-labelledby="approach-title" className="relative h-[280vh] lg:h-[320vh]">
      <div ref={panelRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          ref={canvasRef}
          aria-hidden
          className={clsx("absolute inset-0 transition-opacity duration-700", scene === "ready" ? "opacity-100" : "opacity-0")}
        />
        {scene === "failed" ? (
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_55%,rgba(45,226,196,0.14),transparent)]"
          />
        ) : null}

        {/* Until the scene is running (or if it can't run) these keep the text readable and blend
            the section into the page. Once it runs, the scene paints the same shading itself. */}
        {scene !== "ready" ? (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/90 via-ink-950/20 to-transparent lg:bg-gradient-to-r lg:from-ink-950/80 lg:via-ink-950/10 lg:to-transparent"
            />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink-950 to-transparent" />
            <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ink-950 to-transparent" />
          </>
        ) : null}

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

            <ol className="relative mt-8 flex flex-col gap-1 pl-6 sm:mt-10" style={{ paddingBottom: reserve }}>
              <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-white/10" />
              <motion.span
                aria-hidden
                style={{ scaleY: bar }}
                className="absolute bottom-1 left-0 top-1 w-px origin-top bg-gradient-to-b from-brand-teal via-brand-cyan to-brand-amber"
              />
              {dataStory.map((item, i) => {
                const active = i === stage;
                return (
                  <li
                    key={item.step}
                    className="story-step relative py-1.5"
                    style={{ transform: `translate3d(0, ${i > stage ? shift : 0}px, 0)` }}
                    aria-current={active ? "step" : undefined}
                  >
                    <span
                      aria-hidden
                      className={clsx(
                        "absolute -left-[1.84rem] top-[0.9rem] h-2 w-2 rounded-full transition-[background-color,box-shadow] duration-500",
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
                    <div
                      ref={(node) => {
                        detailRefs.current[i] = node;
                      }}
                      aria-hidden
                      className={clsx(
                        "story-detail absolute inset-x-0 top-[calc(100%-0.375rem)] pl-[1.9rem]",
                        active && "is-active"
                      )}
                    >
                      <p className="pt-2 text-[0.95rem] leading-relaxed text-ink-300">{item.body}</p>
                      <ul className="flex flex-wrap gap-1.5 pb-2 pt-3">
                        {item.tags.map((tag) => (
                          <li key={tag} className="chip">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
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
