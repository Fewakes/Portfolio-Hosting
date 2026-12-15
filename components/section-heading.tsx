"use client";

import type { ReactNode } from "react";
import clsx from "clsx";
import { motion } from "framer-motion";
import { EASE } from "@/lib/hooks";

type SectionHeadingProps = {
  index: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  className?: string;
};

export default function SectionHeading({
  index,
  eyebrow,
  title,
  intro,
  className,
}: SectionHeadingProps) {
  return (
    <div className={clsx("max-w-3xl", className)}>
      <motion.p
        className="eyebrow flex items-center gap-3"
        initial={{ opacity: 0, x: -16 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <span className="text-ink-400">{index}</span>
        <span aria-hidden className="h-px w-10 bg-gradient-to-r from-brand-teal to-transparent" />
        {eyebrow}
      </motion.p>
      <motion.h2
        className="mt-5 text-balance text-[2.35rem] font-semibold leading-[1.04] tracking-[-0.04em] text-ink-50 sm:text-5xl lg:text-[3.6rem]"
        initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9, delay: 0.05, ease: EASE }}
      >
        {title}
      </motion.h2>
      {intro ? (
        <motion.p
          className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-ink-300"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        >
          {intro}
        </motion.p>
      ) : null}
    </div>
  );
}
