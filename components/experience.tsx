"use client";

import { useRef } from "react";
import clsx from "clsx";
import { motion, useScroll, useSpring } from "framer-motion";
import { FiBookOpen, FiBriefcase } from "react-icons/fi";
import { experience, type ExperienceItem } from "@/lib/data";
import { EASE, useLiveWhileVisible, useSectionInView } from "@/lib/hooks";
import SectionHeading from "./section-heading";

function TimelineCard({ item }: { item: ExperienceItem }) {
  const Icon = item.kind === "education" ? FiBookOpen : FiBriefcase;
  const glowRef = useLiveWhileVisible<HTMLDivElement>();

  return (
    <div
      ref={item.current ? glowRef : undefined}
      className={clsx(
        "panel relative overflow-hidden p-6 sm:p-8",
        item.current && "glow-border rounded-[1.75rem]"
      )}
    >
      {item.current ? (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(45,226,196,0.16),transparent)]"
        />
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand-teal">
            <Icon />
          </span>
          <div>
            <p className="font-semibold text-ink-50">
              {item.org}
              {item.orgNote ? <span className="font-normal text-ink-500"> ({item.orgNote})</span> : null}
            </p>
            <p className="text-sm text-ink-400">{item.location}</p>
          </div>
        </div>
        {item.current ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-emerald-300">
            <span className="pulse-dot" />
            Now
          </span>
        ) : null}
      </div>

      <div className="mt-6 space-y-6">
        {item.roles.map((role, i) => (
          <div
            key={role.title}
            className={clsx(item.roles.length > 1 && "relative border-l border-white/10 pl-5")}
          >
            {item.roles.length > 1 ? (
              <span
                aria-hidden
                className={clsx(
                  "absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border-2 border-ink-900",
                  i === 0 ? "bg-brand-teal" : "bg-ink-400"
                )}
              />
            ) : null}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h3 className="text-lg font-semibold tracking-tight text-ink-50 sm:text-xl">{role.title}</h3>
              {role.note ? (
                <span className="rounded-full bg-brand-teal/10 px-2 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-brand-teal">
                  {role.note}
                </span>
              ) : null}
            </div>
            {role.period ? <p className="mt-1 font-mono text-xs text-ink-400">{role.period}</p> : null}
            {role.points.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {role.points.map((point) => (
                  <li key={point} className="flex gap-3 text-[0.95rem] leading-relaxed text-ink-300">
                    <span aria-hidden className="mt-[0.7rem] h-1 w-1 shrink-0 rounded-full bg-ink-400" />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ))}
      </div>

      {item.tags && item.tags.length > 0 ? (
        <ul className="mt-6 flex flex-wrap gap-2">
          {item.tags.map((tag) => (
            <li key={tag} className="chip">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function Experience() {
  const { ref } = useSectionInView<HTMLElement>("Experience");
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 0.75", "end 0.55"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section ref={ref} id="experience" className="container-site relative py-24 sm:py-32">
      <SectionHeading
        index="06"
        eyebrow="Experience"
        title={
          <>
            Operations → analytics →{" "}
            <span className="font-serif font-normal italic tracking-[-0.02em] text-gradient">engineering.</span>
          </>
        }
        intro="Every step added a lens. Together they're why I build data products people actually use."
      />

      <div className="relative mt-16">
        <span
          aria-hidden
          className="absolute bottom-2 left-[7px] top-2 w-px bg-white/[0.08] md:left-[calc(11rem+2.5rem+7px)]"
        />
        <motion.span
          aria-hidden
          style={{ scaleY }}
          className="absolute bottom-2 left-[7px] top-2 w-px origin-top bg-gradient-to-b from-brand-teal via-brand-cyan to-brand-amber md:left-[calc(11rem+2.5rem+7px)]"
        />

        <ol ref={listRef} className="relative flex flex-col gap-8 md:gap-10">
          {experience.map((item) => (
            <li key={item.org} className="relative grid gap-4 pl-10 md:grid-cols-[11rem_1fr] md:gap-10 md:pl-0">
              <div className="font-mono text-xs leading-relaxed text-ink-400 md:pt-8 md:text-right">
                <p className={clsx(item.current ? "text-brand-teal" : "text-ink-200")}>{item.period}</p>
                <p className="mt-1 hidden md:block">{item.type}</p>
              </div>
              <div className="relative md:pl-10">
                <motion.span
                  aria-hidden
                  className="absolute -left-10 top-8 grid h-[15px] w-[15px] place-items-center rounded-full border border-white/20 bg-ink-950 md:left-0"
                  initial={{ scale: 0.6, opacity: 0.4 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-30% 0px" }}
                  transition={{ duration: 0.5, ease: EASE }}
                >
                  <span
                    className={clsx(
                      "h-[7px] w-[7px] rounded-full",
                      item.current ? "bg-brand-teal shadow-[0_0_14px_rgba(45,226,196,0.9)]" : "bg-brand-cyan/80"
                    )}
                  />
                </motion.span>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10% 0px" }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <TimelineCard item={item} />
                </motion.div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
