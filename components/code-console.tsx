"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { FiCheck, FiCopy } from "react-icons/fi";
import { highlightLine, snippets, type Token } from "@/lib/snippets";

/**
 * Editor-style window that "types" real DAX, SQL, M and PySpark.
 * Phones get a swipeable row of tabs and wrapped code; larger screens get the
 * side-by-side list and a horizontally scrollable editor.
 */
export default function CodeConsole() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState(false);

  const snippet = snippets[active];
  const lines = useMemo(
    () => snippet.code.split("\n").map((line) => highlightLine(line, snippet.lang)),
    [snippet]
  );
  const total = snippet.code.length;

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(total);
      return;
    }
    setShown(0);
    let frame = 0;
    const start = performance.now();
    const duration = Math.min(1500, 260 + total * 3.2);
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(progress * total));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, inView, total]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  // Render tokens up to the number of characters "typed" so far.
  let budget = shown;
  const rendered = lines.map((tokens, lineIndex) => {
    const parts: Token[] = [];
    for (const token of tokens) {
      if (budget <= 0) break;
      const text = token.text.slice(0, budget);
      budget -= text.length;
      parts.push({ text, cls: token.cls });
    }
    if (lineIndex < lines.length - 1) budget -= 1; // the newline
    return parts;
  });
  const typing = shown < total;
  let caretLine = 0;
  rendered.forEach((parts, i) => {
    if (parts.length > 0) caretLine = i;
  });

  return (
    <div ref={ref} className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div className="min-w-0 lg:col-span-5">
        <h3 className="text-balance text-2xl font-semibold tracking-tight text-ink-50 sm:text-3xl">
          Fluent in the languages of the platform
        </h3>
        <p className="mt-3 text-ink-300">
          The code I write and read every week, from measures and models to the pipelines that feed them.
        </p>
        <ul
          className="-mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-7 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="Code samples"
        >
          {snippets.map((item, i) => (
            <li key={item.id} role="presentation" className="shrink-0 lg:shrink">
              <button
                type="button"
                role="tab"
                aria-selected={active === i}
                onClick={() => setActive(i)}
                className={clsx(
                  "relative flex cursor-pointer items-start gap-4 rounded-full border px-4 py-2 text-left transition-colors lg:w-full lg:rounded-2xl lg:border-0 lg:py-3",
                  active === i
                    ? "border-transparent text-ink-50"
                    : "border-white/10 text-ink-300 hover:bg-white/[0.03] hover:text-ink-100"
                )}
              >
                {active === i ? (
                  <motion.span
                    layoutId="console-tab"
                    className="absolute inset-0 rounded-full border border-brand-teal/30 bg-white/[0.06] lg:rounded-2xl lg:border-white/10 lg:bg-white/[0.05]"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                ) : null}
                <span
                  className={clsx(
                    "relative whitespace-nowrap font-mono text-[0.8rem] lg:mt-0.5 lg:w-24 lg:shrink-0 lg:text-sm",
                    active === i ? "text-brand-teal" : "text-ink-400"
                  )}
                >
                  {item.label}
                </span>
                <span className="relative hidden text-sm leading-relaxed lg:block">{item.purpose}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-ink-300 lg:hidden">{snippet.purpose}</p>
      </div>

      <div className="min-w-0 lg:col-span-7">
        <div className="panel overflow-hidden rounded-[1.5rem] bg-ink-900/80">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span aria-hidden className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]/80" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]/80" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
              </span>
              <span className="truncate font-mono text-xs text-ink-300">{snippet.file}</span>
            </div>
            <button
              type="button"
              onClick={copy}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 font-mono text-[0.7rem] text-ink-300 transition-colors hover:border-white/20 hover:text-ink-50"
              aria-label="Copy code"
            >
              {copied ? <FiCheck className="text-brand-teal" /> : <FiCopy />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <pre
            aria-hidden
            className="min-h-[14rem] overflow-x-auto px-0 py-4 font-mono text-[0.72rem] leading-[1.7] sm:min-h-[19rem] sm:py-5 sm:text-[0.82rem] sm:leading-[1.75]"
          >
            <code>
              {rendered.map((parts, i) => (
                <span key={i} className="flex">
                  <span className="w-9 shrink-0 select-none pr-3 text-right text-ink-600 sm:w-12 sm:pr-4">{i + 1}</span>
                  <span className="min-w-0 flex-1 whitespace-pre-wrap pr-4 [overflow-wrap:anywhere] sm:flex-none sm:whitespace-pre sm:pr-6 sm:[overflow-wrap:normal]">
                    {parts.map((part, j) =>
                      part.cls ? (
                        <span key={j} className={part.cls}>
                          {part.text}
                        </span>
                      ) : (
                        <span key={j}>{part.text}</span>
                      )
                    )}
                    {(typing && i === caretLine) || (!typing && i === lines.length - 1) ? (
                      <span className="caret" />
                    ) : null}
                  </span>
                </span>
              ))}
            </code>
          </pre>
          <pre className="sr-only">{snippet.code}</pre>

          <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2.5 font-mono text-[0.68rem] text-ink-400">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
              {snippet.label}
            </span>
            <span>
              {lines.length} lines · UTF-8
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
