"use client";

import { useRef } from "react";
import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { caseProcess, coverage, currentRole, platformProducts, troubleshootAreas } from "@/lib/data";
import { EASE, useLiveWhileVisible, useSectionInView } from "@/lib/hooks";
import SectionHeading from "./section-heading";
import Reveal from "./ui/reveal";
import Spotlight from "./ui/spotlight";

const TONES: Record<string, string> = {
  teal: "text-brand-teal border-brand-teal/25 bg-brand-teal/[0.08]",
  cyan: "text-brand-cyan border-brand-cyan/25 bg-brand-cyan/[0.08]",
  amber: "text-brand-amber border-brand-amber/25 bg-brand-amber/[0.08]",
  rose: "text-brand-rose border-brand-rose/25 bg-brand-rose/[0.08]",
  violet: "text-brand-violet border-brand-violet/25 bg-brand-violet/[0.1]",
};

function CaseProcess() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });

  return (
    <div ref={ref} className="mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h3 className="text-2xl font-semibold tracking-tight text-ink-50 sm:text-3xl">
          How I work a hard problem
        </h3>
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-400">
          Same discipline, every case
        </p>
      </div>

      <ol className="relative mt-10 grid gap-8 md:grid-cols-5 md:gap-6">
        <span aria-hidden className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-white/[0.08] md:block" />
        <motion.span
          aria-hidden
          className="absolute left-0 right-0 top-[1.15rem] hidden h-px origin-left bg-gradient-to-r from-brand-teal via-brand-cyan to-brand-amber md:block"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: inView ? 1 : 0 }}
          transition={{ duration: 1.8, ease: EASE }}
        />
        {caseProcess.map((step, i) => (
          <motion.li
            key={step.step}
            className="relative pl-14 md:pl-0"
            initial={{ opacity: 0, y: 18 }}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
            transition={{ duration: 0.6, delay: 0.2 + i * 0.25, ease: EASE }}
          >
            <span className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-ink-900 font-mono text-[0.7rem] text-brand-teal shadow-[0_0_0_6px_#05060b] md:relative">
              {step.step}
            </span>
            <h4 className="font-medium text-ink-50 md:mt-5">{step.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-ink-400">{step.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}

export default function Expertise() {
  const { ref } = useSectionInView<HTMLElement>("Expertise");
  const glowRef = useLiveWhileVisible<HTMLDivElement>();

  return (
    <section ref={ref} id="expertise" className="container-site relative py-24 sm:py-32">
      <SectionHeading
        index="03"
        eyebrow="Expertise"
        title={
          <>
            Deep inside the <span className="font-serif font-normal italic tracking-[-0.02em]">Microsoft</span>{" "}
            data platform, <span className="text-gradient">every day.</span>
          </>
        }
        intro="My day job is the hard end of BI: enterprise semantic models that won't refresh, reports that crawl, pipelines that fail overnight, and finding exactly why."
      />

      <div className="mt-16 grid gap-5 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div ref={glowRef} className="panel glow-border flex h-full flex-col overflow-hidden rounded-[1.75rem] p-7 sm:p-9">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(45,226,196,0.18),transparent)]"
            />
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-emerald-300">
                <span className="pulse-dot" />
                Current role
              </span>
              <span className="font-mono text-xs text-ink-400">since {currentRole.since}</span>
            </div>

            <h3 className="mt-7 text-[1.75rem] font-semibold leading-tight tracking-[-0.03em] text-ink-50 sm:text-3xl">
              {currentRole.title}
              <span className="block font-serif text-[1.15em] font-normal italic tracking-[-0.01em] text-gradient">
                {currentRole.domain}
              </span>
            </h3>
            <p className="mt-3 text-sm text-ink-400">
              {currentRole.company}{" "}
              <span className="text-ink-500">({currentRole.companyNote})</span> · {currentRole.location}
            </p>

            <p className="mt-6 leading-relaxed text-ink-200">{currentRole.summary}</p>

            <div className="mb-8 mt-8">
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-400">
                What I troubleshoot
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {troubleshootAreas.map((area) => (
                  <li key={area} className="chip">
                    {area}
                  </li>
                ))}
              </ul>
            </div>

            <dl className="mt-auto grid grid-cols-3 gap-3 border-t border-white/[0.07] pt-6">
              {coverage.map((item) => (
                <div key={item.label}>
                  <dt className="font-mono text-[0.66rem] uppercase tracking-[0.16em] text-brand-teal">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 text-xs leading-relaxed text-ink-400">{item.products}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
          {platformProducts.map((product, i) => (
            <Reveal key={product.code} delay={0.05 * i} className={clsx(i === 0 && "sm:col-span-2")}>
              <Spotlight className={clsx("panel group h-full p-6", i === 0 && "sm:p-7")}>
                <div className="flex items-center justify-between">
                  <span
                    className={clsx(
                      "rounded-md border px-2 py-1 font-mono text-[0.66rem] font-medium tracking-[0.12em]",
                      TONES[product.tone]
                    )}
                  >
                    {product.code}
                  </span>
                  <FiArrowUpRight className="text-ink-500 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink-200" />
                </div>
                <h4
                  className={clsx(
                    "mt-5 font-semibold tracking-tight text-ink-50",
                    i === 0 ? "text-2xl" : "text-lg"
                  )}
                >
                  {product.name}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-ink-400">{product.scope}</p>
                {i === 0 ? (
                  <div className="mt-6 flex flex-wrap gap-2" aria-hidden>
                    {["OneLake", "Lakehouse", "Warehouse", "Direct Lake", "Notebooks", "Capacities"].map((tag) => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}
              </Spotlight>
            </Reveal>
          ))}
        </div>
      </div>

      <CaseProcess />
    </section>
  );
}
