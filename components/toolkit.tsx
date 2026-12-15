"use client";

import { useRef } from "react";
import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { FiActivity, FiBarChart2, FiCode, FiDatabase, FiLayers, FiServer, FiTrendingUp } from "react-icons/fi";
import { certifications, toolkit } from "@/lib/data";
import { EASE, useSectionInView } from "@/lib/hooks";
import CodeConsole from "./code-console";
import SectionHeading from "./section-heading";
import Reveal from "./ui/reveal";
import Spotlight from "./ui/spotlight";

const ICONS = {
  fabric: FiLayers,
  powerbi: FiBarChart2,
  sqlbi: FiServer,
  engineering: FiDatabase,
  diagnostics: FiActivity,
  product: FiCode,
  analytics: FiTrendingUp,
} as const;

/** Bronze → silver → gold bars that fill in when the card appears. */
function MedallionBars() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const layers = [
    { name: "Bronze", note: "raw", width: "92%", color: "from-[#e0995e] to-[#e0995e]/30" },
    { name: "Silver", note: "cleansed", width: "74%", color: "from-[#d5dbe6] to-[#d5dbe6]/25" },
    { name: "Gold", note: "curated", width: "56%", color: "from-brand-amber to-brand-amber/25" },
    { name: "Model", note: "semantic", width: "40%", color: "from-brand-violet to-brand-violet/25" },
  ];

  return (
    <div ref={ref} className="mt-7 space-y-2.5" aria-hidden>
      {layers.map((layer, i) => (
        <div key={layer.name} className="flex items-center gap-3 font-mono text-[0.68rem]">
          <span className="w-14 shrink-0 text-ink-300">{layer.name}</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.05]">
            <motion.div
              className={clsx("h-full rounded-full bg-gradient-to-r", layer.color)}
              initial={{ width: "0%" }}
              animate={{ width: inView ? layer.width : "0%" }}
              transition={{ duration: 1.2, delay: 0.2 + i * 0.15, ease: EASE }}
            />
          </div>
          <span className="w-16 shrink-0 text-right text-ink-500">{layer.note}</span>
        </div>
      ))}
    </div>
  );
}

/** A tiny bar chart that grows on view. */
function MiniBars() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const values = [38, 52, 44, 66, 58, 74, 69, 88];

  return (
    <div ref={ref} className="mt-6 flex h-16 items-end gap-1.5" aria-hidden>
      {values.map((v, i) => (
        <motion.span
          key={i}
          className="flex-1 rounded-t-[4px] bg-gradient-to-t from-brand-amber/20 to-brand-amber/80"
          initial={{ height: "0%" }}
          animate={{ height: inView ? `${v}%` : "0%" }}
          transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: EASE }}
        />
      ))}
    </div>
  );
}

/** A small build log, because shipping is part of the job. */
function MiniTerminal() {
  const lines = [
    { t: "$ npm run build", c: "text-ink-300" },
    { t: "✓ Compiled successfully", c: "text-brand-teal" },
    { t: "$ npm run test:e2e", c: "text-ink-300" },
    { t: "✓ 32 passed · 3 consecutive runs", c: "text-brand-teal" },
  ];
  return (
    <div className="mt-6 rounded-xl border border-white/[0.07] bg-ink-950/70 p-4 font-mono text-[0.72rem] leading-6" aria-hidden>
      {lines.map((line, i) => (
        <motion.p
          key={line.t}
          className={line.c}
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.25 + i * 0.35, duration: 0.4 }}
        >
          {line.t}
        </motion.p>
      ))}
    </div>
  );
}

export default function Toolkit() {
  const { ref } = useSectionInView<HTMLElement>("Toolkit");

  return (
    <section ref={ref} id="toolkit" className="container-site relative py-24 sm:py-32">
      <SectionHeading
        index="04"
        eyebrow="Toolkit"
        title={
          <>
            A full-stack <span className="font-serif font-normal italic tracking-[-0.02em]">data</span>{" "}
            toolkit.
          </>
        }
        intro="From the source system to the semantic model to the app on top, I'm comfortable at every layer, and I know how each one fails."
      />

      <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {toolkit.map((group, i) => {
          const Icon = ICONS[group.id];
          return (
            <Reveal
              key={group.id}
              delay={0.04 * i}
              className={clsx(
                group.wide && "md:col-span-2",
                group.id === "analytics" && "md:col-span-2 lg:col-span-1"
              )}
            >
              <Spotlight className="panel flex h-full flex-col p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-brand-teal">
                      <Icon />
                    </span>
                    <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink-50">{group.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-400">{group.blurb}</p>
                  </div>
                  <span className="font-mono text-xs text-ink-500">0{i + 1}</span>
                </div>

                <div className={clsx(group.wide && "md:grid md:grid-cols-2 md:items-end md:gap-8")}>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li key={item} className="chip">
                        {item}
                      </li>
                    ))}
                  </ul>
                  {group.id === "fabric" ? <MedallionBars /> : null}
                  {group.id === "product" ? <MiniTerminal /> : null}
                </div>
                {group.id === "powerbi" ? <MiniBars /> : null}
              </Spotlight>
            </Reveal>
          );
        })}
      </div>

      {certifications.length > 0 ? (
        <Reveal className="mt-10">
          <div className="panel flex flex-wrap items-center gap-3 p-6">
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-ink-400">Certifications</span>
            {certifications.map((cert) => (
              <a
                key={cert.name}
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="chip transition-colors hover:border-white/25 hover:text-ink-50"
              >
                {cert.name}
                {cert.year ? <span className="text-ink-500">· {cert.year}</span> : null}
              </a>
            ))}
          </div>
        </Reveal>
      ) : null}

      <div className="mt-24">
        <CodeConsole />
      </div>
    </section>
  );
}
