"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { FiArrowUpRight, FiCheck, FiCopy, FiGithub, FiLinkedin, FiMail, FiMapPin, FiSend } from "react-icons/fi";
import { sendEmail } from "@/actions/sendEmail";
import { contactIntro, site } from "@/lib/data";
import { EASE, useSectionInView } from "@/lib/hooks";
import Magnetic from "./ui/magnetic";

function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: site.timeZone,
    });
    const update = () => setTime(format.format(new Date()));
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  return <span className="tabular-nums">{time ?? "--:--"}</span>;
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      toast.success("Email address copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-2 pl-4">
      <FiMail className="shrink-0 text-brand-teal" />
      <a href={`mailto:${site.email}`} className="min-w-0 flex-1 truncate text-ink-100 hover:text-white">
        {site.email}
      </a>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 px-3 font-mono text-[0.7rem] text-ink-300 transition-colors hover:border-white/25 hover:text-ink-50"
      >
        {copied ? <FiCheck className="text-brand-teal" /> : <FiCopy />}
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

export default function Contact() {
  const { ref } = useSectionInView<HTMLElement>("Contact");
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    try {
      const { error } = await sendEmail(new FormData(form));
      if (error) {
        toast.error(error);
        return;
      }
      toast.success("Thanks! Your message is on its way.");
      form.reset();
    } catch {
      toast.error(`Something went wrong. Please email me at ${site.email}.`);
    } finally {
      setPending(false);
    }
  };

  return (
    <section ref={ref} id="contact" className="container-site relative pb-24 pt-10 sm:pb-28 sm:pt-16">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9, ease: EASE }}
        className="panel relative overflow-hidden rounded-[2.25rem] px-6 py-14 sm:px-12 lg:px-16 lg:py-20"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-48 left-1/2 h-96 w-[56rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(45,226,196,0.16),transparent)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-56 -right-40 h-96 w-[40rem] rounded-full bg-[radial-gradient(closest-side,rgba(143,124,255,0.14),transparent)]"
        />

        <div className="relative grid gap-14 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="eyebrow flex items-center gap-3">
              <span className="text-ink-400">06</span>
              <span aria-hidden className="h-px w-10 bg-gradient-to-r from-brand-teal to-transparent" />
              Contact
            </p>
            <h2 className="mt-6 text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.045em] text-ink-50 sm:text-6xl lg:text-7xl">
              Let&apos;s talk <span className="font-serif font-normal italic tracking-[-0.02em] text-gradient">data.</span>
            </h2>
            <p className="mt-6 max-w-md text-pretty text-lg leading-relaxed text-ink-300">{contactIntro}</p>

            <div className="mt-10 flex flex-col gap-3">
              <CopyEmail />
              <div className="grid gap-3 sm:grid-cols-2">
                <a
                  href={site.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-ink-200 transition-colors hover:border-white/20 hover:text-white"
                >
                  <FiLinkedin className="text-brand-teal" /> LinkedIn
                  <FiArrowUpRight className="ml-auto text-ink-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
                <a
                  href={site.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5 text-ink-200 transition-colors hover:border-white/20 hover:text-white"
                >
                  <FiGithub className="text-brand-teal" /> GitHub
                  <FiArrowUpRight className="ml-auto text-ink-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1 pt-2 text-sm text-ink-400">
                <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-white/15">
                  <Image src={site.photoUrl} alt="" fill sizes="36px" className="object-cover" />
                </span>
                <FiMapPin className="shrink-0 text-ink-500" />
                {site.location}
                <span className="text-ink-600">·</span>
                <span className="font-mono text-xs text-ink-300">
                  <LocalTime /> local time
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-[1.75rem] border border-white/[0.07] bg-ink-950/40 p-5 sm:p-7">
            <div>
              <label htmlFor="senderEmail" className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-400">
                Your email
              </label>
              <input
                id="senderEmail"
                name="senderEmail"
                type="email"
                required
                maxLength={500}
                autoComplete="email"
                placeholder="you@company.com"
                className="field"
              />
            </div>
            <div className="flex flex-1 flex-col">
              <label htmlFor="message" className="mb-2 block font-mono text-[0.68rem] uppercase tracking-[0.16em] text-ink-400">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                maxLength={5000}
                rows={7}
                placeholder="Tell me about your data platform, your team or your idea…"
                className="field min-h-[11rem] flex-1 resize-y"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <p className="text-xs text-ink-500">Messages go straight to my inbox.</p>
              <Magnetic>
                <button type="submit" disabled={pending} className="btn btn-primary min-w-[10rem] disabled:cursor-wait disabled:opacity-70">
                  {pending ? (
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" />
                  ) : (
                    <>
                      Send message <FiSend />
                    </>
                  )}
                </button>
              </Magnetic>
            </div>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
