"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { motion, useScroll, useTransform } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiGithub, FiPlay } from "react-icons/fi";
import { earlierProjects, featuredProjects, type FeaturedProject } from "@/lib/data";
import { EASE, useSectionInView } from "@/lib/hooks";
import ProjectVisual from "./project-visual";
import ScreenShowcase from "./screen-showcase";
import SectionHeading from "./section-heading";
import Reveal from "./ui/reveal";
import Tilt from "./ui/tilt";
import VideoModal from "./video-modal";

function StatusBadge({ status }: { status: string }) {
  const live = status.toLowerCase() === "live";
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[0.66rem] uppercase tracking-[0.14em]",
        live
          ? "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-300"
          : "border-brand-amber/25 bg-brand-amber/[0.08] text-brand-amber"
      )}
    >
      {live ? <span className="pulse-dot" /> : <span className="h-1.5 w-1.5 rounded-full bg-brand-amber" />}
      {status}
    </span>
  );
}

function FeaturedCard({ project, flip }: { project: FeaturedProject; flip: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [36, -36]);

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className="panel overflow-hidden rounded-[2rem]"
    >
      <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
        <div className={clsx(flip && "lg:order-2")}>
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="text-brand-teal">{project.index}</span>
            <span aria-hidden className="h-px w-8 bg-white/15" />
            <span className="uppercase tracking-[0.14em] text-ink-400">{project.category}</span>
          </div>
          <h3 className="mt-5 text-3xl font-semibold tracking-[-0.035em] text-ink-50 sm:text-4xl">
            {project.title}
          </h3>
          <p className="mt-4 text-pretty leading-relaxed text-ink-300">{project.summary}</p>

          {project.highlights.length > 0 ? (
            <ul className="mt-6 space-y-2.5">
              {project.highlights.map((item) => (
                <li key={item} className="flex gap-3 text-[0.95rem] text-ink-200">
                  <FiCheck className="mt-1 shrink-0 text-brand-teal" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}

          {project.stack.length > 0 ? (
            <ul className="mt-7 flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <li key={tech} className="chip">
                  {tech}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <StatusBadge status={project.status} />
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost h-10 px-4 text-sm"
              >
                Visit live site <FiArrowUpRight />
              </a>
            ) : null}
            {project.codeUrl ? (
              <a
                href={project.codeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost h-10 px-4 text-sm"
              >
                <FiGithub /> Source
              </a>
            ) : null}
          </div>
        </div>

        <motion.div style={{ y }} className={clsx("min-w-0", flip && "lg:order-1")}>
          {project.screens && project.screens.length > 0 ? (
            <ScreenShowcase screens={project.screens} title={project.title} />
          ) : (
            <Tilt>
              <ProjectVisual kind={project.visual} image={project.image} title={project.title} />
            </Tilt>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}

export default function Projects() {
  const { ref } = useSectionInView<HTMLElement>("Work");
  const [video, setVideo] = useState<{ title: string; videoId: string } | null>(null);
  const close = useCallback(() => setVideo(null), []);

  return (
    <section ref={ref} id="work" className="container-site relative py-24 sm:py-32">
      <SectionHeading
        index="05"
        eyebrow="Work"
        title={
          <>
            Things I&apos;ve <span className="font-serif font-normal italic tracking-[-0.02em]">built</span>{" "}
            <span className="text-gradient">end to end.</span>
          </>
        }
        intro="Full-stack apps where the data model is the product: booking, fitness and finance. Each one designed and built end to end by me."
      />

      <div className="mt-16 flex flex-col gap-8">
        {featuredProjects.map((project, i) => (
          <FeaturedCard key={project.id} project={project} flip={i % 2 === 1} />
        ))}
      </div>

      <div className="mt-28">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="text-2xl font-semibold tracking-tight text-ink-50 sm:text-3xl">Earlier builds</h3>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-ink-400">
              React · Next.js · Supabase · video demos
            </p>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {earlierProjects.map((project, i) => (
            <Reveal key={project.title} delay={i * 0.08}>
              <div className="panel group relative flex h-full w-full flex-col overflow-hidden transition-colors hover:border-white/15">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={project.imageUrl}
                    alt={`${project.title} screenshot`}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/25 to-transparent" />
                  <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink-950/60 px-3 py-1.5 text-xs text-ink-100 backdrop-blur transition-colors group-hover:border-brand-teal/50 group-hover:text-brand-teal">
                    <FiPlay /> Watch demo
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h4 className="text-lg font-semibold tracking-tight text-ink-50">{project.title}</h4>
                  <p className="mt-2 text-sm leading-relaxed text-ink-400">{project.description}</p>
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-5">
                    {project.tags.slice(0, 4).map((tag) => (
                      <li key={tag} className="chip">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setVideo({ title: project.title, videoId: project.videoId })}
                  aria-label={`Watch the ${project.title} demo video`}
                  className="absolute inset-0 z-10 cursor-pointer rounded-[inherit]"
                />
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      <VideoModal video={video} onClose={close} />
    </section>
  );
}
