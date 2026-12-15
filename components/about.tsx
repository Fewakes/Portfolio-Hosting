"use client";

import { useRef } from "react";
import clsx from "clsx";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { FiBarChart2, FiCpu, FiTruck } from "react-icons/fi";
import { aboutStatement, lenses, offTheClock } from "@/lib/data";
import { useSectionInView } from "@/lib/hooks";
import Reveal from "./ui/reveal";
import Spotlight from "./ui/spotlight";

const ICONS = { ops: FiTruck, analyst: FiBarChart2, engineer: FiCpu } as const;

type Word = { text: string; em?: boolean; accent?: boolean };

const words: Word[] = aboutStatement.reduce<Word[]>((all, part) => {
  part.text.split(" ").forEach((text) => {
    if (text) all.push({ text, em: part.em, accent: part.accent });
  });
  return all;
}, []);

function ScrollWord({
  word,
  progress,
  range,
}: {
  word: Word;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={clsx(
        "inline-block",
        word.em && "font-serif font-normal italic tracking-[-0.015em] text-ink-50",
        word.accent && "text-gradient"
      )}
    >
      {word.text}
    </motion.span>
  );
}

export default function About() {
  const { ref } = useSectionInView<HTMLElement>("About");
  const statementRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: statementRef,
    offset: ["start 0.85", "end 0.45"],
  });

  return (
    <section ref={ref} id="about" className="container-site relative py-24 sm:py-32">
      <motion.p
        className="eyebrow flex items-center gap-3"
        initial={{ opacity: 0, x: -16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        <span className="text-ink-400">01</span>
        <span aria-hidden className="h-px w-10 bg-gradient-to-r from-brand-teal to-transparent" />
        About
      </motion.p>
      <h2 className="sr-only">About Jacob</h2>

      <p
        ref={statementRef}
        className="mt-8 max-w-[62rem] text-[1.85rem] font-medium leading-[1.2] tracking-[-0.035em] text-ink-100 sm:text-[2.6rem] lg:text-[3.35rem]"
      >
        {words.map((word, i) => {
          const start = i / words.length;
          const end = Math.min(1, start + 1.5 / words.length);
          return (
            <span key={`${word.text}-${i}`}>
              <ScrollWord word={word} progress={scrollYProgress} range={[start, end]} />
              {i < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </p>

      <div className="mt-20 grid gap-4 md:grid-cols-3">
        {lenses.map((lens, i) => {
          const Icon = ICONS[lens.icon];
          return (
            <Reveal key={lens.title} delay={i * 0.1}>
              <Spotlight className="panel h-full p-7">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-brand-teal">
                    <Icon />
                  </span>
                  <span className="font-mono text-xs text-ink-500">0{i + 1}</span>
                </div>
                <p className="mt-7 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-400">
                  {lens.kicker}
                </p>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-ink-50">{lens.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-300">{lens.body}</p>
              </Spotlight>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.1}>
        <p className="mt-8 flex items-center gap-3 font-mono text-xs text-ink-400">
          <span className="h-px w-8 bg-white/15" aria-hidden />
          {offTheClock}
        </p>
      </Reveal>
    </section>
  );
}
