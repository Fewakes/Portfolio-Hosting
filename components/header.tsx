"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { FiArrowUpRight, FiMenu, FiX } from "react-icons/fi";
import { links, site } from "@/lib/data";
import type { SectionName } from "@/lib/types";
import { useActiveSectionContext } from "@/context/active-section-context";

const navLinks = links.filter((link) => link.name !== "Home");

export default function Header() {
  const { activeSection, setActiveSection, setTimeOfLastClick } = useActiveSectionContext();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (name: SectionName) => {
    setActiveSection(name);
    setTimeOfLastClick(Date.now());
    setOpen(false);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-brand-teal via-brand-cyan to-brand-amber"
      />
      <div
        className={clsx(
          "header-glass pointer-events-none absolute inset-0 -z-10 border-b transition-all duration-500",
          scrolled
            ? "border-white/[0.06] bg-ink-950/70 backdrop-blur-xl"
            : "border-transparent bg-transparent"
        )}
      />

      <div
        className={clsx(
          "container-site flex items-center justify-between gap-4 transition-[padding] duration-500",
          scrolled ? "py-3" : "py-5"
        )}
      >
        <a
          href="#home"
          onClick={() => go("Home")}
          className="flex items-center gap-3"
          aria-label={`${site.name}, back to top`}
        >
          <span className="logo-mark">{site.initials}</span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-sm font-medium text-ink-50">{site.name}</span>
            <span className="block font-mono text-[0.64rem] uppercase tracking-[0.16em] text-ink-400">
              {site.title}
            </span>
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="header-pill hidden rounded-full border border-white/[0.08] bg-ink-900/60 p-1 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl lg:block"
        >
          <ul className="flex items-center">
            {navLinks.map((link) => {
              const active = activeSection === link.name;
              return (
                <li key={link.hash}>
                  <a
                    href={link.hash}
                    onClick={() => go(link.name)}
                    className={clsx(
                      "relative isolate block rounded-full px-4 py-2 text-sm transition-colors duration-300",
                      active ? "text-ink-50" : "text-ink-300 hover:text-ink-100"
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-white/10 bg-white/[0.08]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    {link.name}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#contact"
            onClick={() => go("Contact")}
            className="btn btn-ghost hidden h-10 px-4 text-sm sm:inline-flex"
          >
            Let&apos;s talk <FiArrowUpRight />
          </a>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="btn btn-ghost btn-icon h-10 w-10 lg:hidden"
          >
            <FiMenu />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="container-site flex items-center justify-between py-5">
              <span className="logo-mark">{site.initials}</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="btn btn-ghost btn-icon h-10 w-10"
              >
                <FiX />
              </button>
            </div>
            <motion.ul
              className="container-site mt-6 flex-1"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }}
            >
              {navLinks.map((link, i) => (
                <motion.li
                  key={link.hash}
                  variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.45 }}
                >
                  <a
                    href={link.hash}
                    onClick={() => go(link.name)}
                    className="flex items-baseline gap-4 border-b border-white/[0.06] py-4 text-3xl font-semibold tracking-tight text-ink-50"
                  >
                    <span className="font-mono text-xs text-brand-teal">0{i + 1}</span>
                    {link.name}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <div className="container-site pb-10 font-mono text-xs text-ink-400">
              {site.email} · {site.location}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
