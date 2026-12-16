"use client";

import Image from "next/image";
import clsx from "clsx";
import { motion } from "framer-motion";
import { FiArrowDown, FiArrowRight, FiDownload, FiGithub, FiLinkedin } from "react-icons/fi";
import { currentRole, heroFocus, heroStats, site } from "@/lib/data";
import { EASE, useSectionInView } from "@/lib/hooks";
import PipelineCard from "./pipeline-canvas";
import Counter from "./ui/counter";
import Magnetic from "./ui/magnetic";
import ScrambleText from "./ui/scramble-text";

const headline: { text: string; style?: "serif" | "gradient" }[] = [
  { text: "Engineering" },
  { text: "the" },
  { text: "path" },
  { text: "from" },
  { text: "raw data", style: "serif" },
  { text: "to" },
  { text: "real decisions.", style: "gradient" },
];

export default function Hero() {
  const { ref } = useSectionInView<HTMLElement>("Home");

  return (
    <section ref={ref} id="home" className="relative isolate overflow-hidden">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem]" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-18rem] -z-10 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(45,226,196,0.16),transparent)]"
      />

      <div className="container-site grid items-center gap-14 pb-20 pt-32 sm:pt-36 lg:min-h-[100svh] lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-28">
        <div className="min-w-0 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="inline-flex max-w-full items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-4 backdrop-blur"
          >
            <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-white/20">
              <Image
                src={site.photoUrl}
                alt={`${site.name}, portrait`}
                fill
                sizes="32px"
                priority
                className="object-cover"
              />
            </span>
            <span className="pulse-dot" aria-hidden />
            <span className="truncate text-[0.8rem] text-ink-200">
              <span className="font-medium text-ink-50">Now</span>
              <span className="text-ink-500"> · </span>
              {currentRole.title}
              <span className="hidden sm:inline">, {currentRole.domain}</span>
              <span className="hidden text-ink-400 sm:inline"> at {currentRole.company}</span>
            </span>
          </motion.div>

          <h1 className="mt-8 text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.045em] text-ink-50 sm:text-6xl lg:text-[4.3rem] xl:text-[4.6rem]">
            {headline.map((word, i) => (
              <span key={word.text}>
                <span
                  className={clsx(
                    "-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-top",
                    word.style === "serif" && "pr-[0.06em]"
                  )}
                >
                  <motion.span
                    className={clsx(
                      "inline-block",
                      word.style === "serif" && "font-serif font-normal italic tracking-[-0.02em] text-ink-100",
                      word.style === "gradient" && "text-gradient"
                    )}
                    initial={{ y: "110%", opacity: 0, filter: "blur(10px)" }}
                    animate={{ y: "0%", opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                    transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: EASE }}
                  >
                    {word.text}
                  </motion.span>
                </span>
                {i < headline.length - 1 ? " " : null}
              </span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: EASE }}
            className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.82rem] text-ink-400"
          >
            <span>{"// specialised in"}</span>
            <span className="rounded-md border border-brand-teal/25 bg-brand-teal/[0.08] px-2.5 py-1 text-brand-teal">
              <ScrambleText words={heroFocus} />
            </span>
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8, ease: EASE }}
            className="mt-6 max-w-[38rem] text-pretty text-lg leading-relaxed text-ink-300"
          >
            I&apos;m {site.firstName}, a data platform engineer in {site.location.split(",")[0]}. I work
            full-time on the <span className="text-ink-100">Microsoft data platform</span>, solving
            complex, enterprise-scale problems across Fabric, Power BI and SQL Server BI. Before that I
            built Power BI reporting for a nationwide logistics operation, taught statistics and shipped
            full-stack products.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Magnetic>
              <a href="#work" className="btn btn-primary group">
                Explore my work
                <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </Magnetic>
            <Magnetic>
              <a href={site.cvUrl} download="Jacob-Slojkowski-CV.pdf" className="btn btn-ghost group">
                Download CV
                <FiDownload className="transition-transform duration-300 group-hover:translate-y-0.5" />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.cvUrlPl}
                download="Jakub-Slojkowski-CV-PL.pdf"
                aria-label="Download CV in Polish"
                title="CV po polsku"
                className="btn btn-ghost btn-icon text-xs font-semibold tracking-[0.14em]"
              >
                PL
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="btn btn-ghost btn-icon"
              >
                <FiLinkedin />
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="btn btn-ghost btn-icon"
              >
                <FiGithub />
              </a>
            </Magnetic>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.05 }}
            className="mt-12 grid max-w-xl grid-cols-3 gap-5 border-t border-white/[0.07] pt-6"
          >
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-semibold tracking-tight text-ink-50 sm:text-4xl">
                  <Counter value={stat.value} />
                  <span className="text-brand-teal">{stat.suffix}</span>
                </p>
                <p className="mt-1.5 text-xs leading-snug text-ink-400 sm:text-[0.8rem]">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          className="min-w-0 lg:col-span-5"
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.35, ease: EASE }}
        >
          <PipelineCard />
          <p className="mt-4 text-center font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-500">
            Interactive lineage · hover or tap a node
          </p>
        </motion.div>
      </div>

      <motion.a
        href="#approach"
        aria-label="Scroll to the approach"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.2em] text-ink-500 transition-colors hover:text-ink-200 lg:flex"
      >
        <FiArrowDown className="animate-bounce" />
        Scroll
      </motion.a>
    </section>
  );
}
