"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";

/** Cycles through words with a quick "decoding" scramble between them. */
export default function ScrambleText({
  words,
  interval = 2600,
}: {
  words: readonly string[];
  interval?: number;
}) {
  const [display, setDisplay] = useState<string>(words[0]);
  const current = useRef<string>(words[0]);
  const index = useRef(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);

  useEffect(() => {
    // Pauses while off screen; picks up from a clean word when it comes back.
    if (words.length < 2 || !inView) return;
    setDisplay(current.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const show = (text: string) => {
      current.current = text;
      setDisplay(text);
    };

    const next = () => {
      index.current = (index.current + 1) % words.length;
      const target = words[index.current];

      if (reduce) {
        show(target);
        timer = setTimeout(next, interval);
        return;
      }

      const from = current.current;
      const length = Math.max(from.length, target.length);
      const start = performance.now();
      const duration = 720;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        let out = "";
        for (let i = 0; i < length; i++) {
          const settleAt = 0.25 + (i / length) * 0.75;
          const targetChar = i < target.length ? target.charAt(i) : "";
          if (progress >= settleAt) out += targetChar;
          else if (targetChar === " ") out += " ";
          else out += GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
        setDisplay(out);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          show(target);
          timer = setTimeout(next, interval);
        }
      };
      frame = requestAnimationFrame(tick);
    };

    timer = setTimeout(next, interval);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [words, interval, inView]);

  return (
    <>
      <span ref={ref} aria-hidden>
        {display}
      </span>
      <span className="sr-only">{words.join(", ")}</span>
    </>
  );
}
