"use client";

import { FiArrowUpRight, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { legal, links, site } from "@/lib/data";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="container-site relative pb-10 pt-8">
      <div className="grid gap-10 border-t border-white/[0.07] pt-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <a href="#home" className="inline-flex items-center gap-3">
            <span className="logo-mark">{site.initials}</span>
            <span className="leading-tight">
              <span className="block font-medium text-ink-50">{site.name}</span>
              <span className="block font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-400">
                {site.title}
              </span>
            </span>
          </a>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-400">
            {site.focus}. Based in {site.location}.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-500">Sections</p>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {links
              .filter((link) => link.name !== "Home")
              .map((link) => (
                <li key={link.hash}>
                  <a href={link.hash} className="text-ink-300 transition-colors hover:text-ink-50">
                    {link.name}
                  </a>
                </li>
              ))}
          </ul>
        </nav>

        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-500">Elsewhere</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
                <FiLinkedin /> LinkedIn <FiArrowUpRight className="text-ink-500 group-hover:text-ink-200" />
              </a>
            </li>
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
                <FiGithub /> GitHub <FiArrowUpRight className="text-ink-500 group-hover:text-ink-200" />
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-2 text-ink-300 transition-colors hover:text-ink-50">
                <FiMail /> Email
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p
        aria-hidden
        className="pointer-events-none mt-14 select-none text-center font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.09)] text-[15vw] lg:text-[11.5rem]"
      >
        {site.name.split(" ")[1]}
      </p>

      <div className="mt-8 flex flex-col gap-4 border-t border-white/[0.05] pt-6 text-xs leading-relaxed text-ink-400 md:flex-row md:items-start md:justify-between md:gap-10">
        <p className="shrink-0" suppressHydrationWarning>
          © {year} {site.name}. Designed and built with Next.js, Tailwind CSS and Framer Motion.
        </p>
        <p className="max-w-2xl md:text-right">
          {legal.trademarks} {legal.personal}
        </p>
      </div>
    </footer>
  );
}
