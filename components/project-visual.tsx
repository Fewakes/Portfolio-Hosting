"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { motion, useInView } from "framer-motion";
import { FiCheck, FiLock, FiRefreshCw, FiWifiOff } from "react-icons/fi";
import type { ProjectVisualKind } from "@/lib/data";
import { EASE } from "@/lib/hooks";

/* Illustrations of each product, drawn in code. They are stylised, not
   screenshots: set `image` on a project in lib/data.ts to show a real one. */

function useCycle(length: number, every: number, active: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % length), every);
    return () => clearInterval(id);
  }, [length, every, active]);
  return index;
}

function BrowserFrame({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]">
      <div className="flex items-center gap-3 border-b border-white/[0.06] bg-white/[0.03] px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </span>
        <span className="mx-auto flex h-6 w-[62%] min-w-0 items-center justify-center gap-1.5 rounded-md bg-white/[0.05] px-2 font-mono text-[0.6rem] text-ink-400">
          <FiLock className="shrink-0 text-[0.55rem]" />
          <span className="truncate">{url}</span>
        </span>
        <span className="w-[2.6rem]" />
      </div>
      {children}
    </div>
  );
}

/* ── Counselling platform ─────────────────────────────────────────────── */

const COUNTRIES = [
  { code: "QA", sessions: 18, util: 82, clients: 4 },
  { code: "UK", sessions: 24, util: 88, clients: 6 },
  { code: "PL", sessions: 12, util: 71, clients: 3 },
];

const SLOTS: { day: number; row: number; span: number; tone: string }[][] = [
  [
    { day: 0, row: 0, span: 1, tone: "teal" },
    { day: 1, row: 2, span: 2, tone: "violet" },
    { day: 3, row: 1, span: 1, tone: "amber" },
    { day: 4, row: 3, span: 1, tone: "teal" },
    { day: 2, row: 4, span: 1, tone: "violet" },
  ],
  [
    { day: 0, row: 1, span: 2, tone: "violet" },
    { day: 1, row: 0, span: 1, tone: "teal" },
    { day: 2, row: 2, span: 1, tone: "amber" },
    { day: 3, row: 3, span: 2, tone: "teal" },
    { day: 4, row: 0, span: 1, tone: "violet" },
    { day: 2, row: 4, span: 1, tone: "teal" },
  ],
  [
    { day: 0, row: 3, span: 1, tone: "amber" },
    { day: 2, row: 0, span: 2, tone: "teal" },
    { day: 4, row: 2, span: 1, tone: "violet" },
    { day: 1, row: 4, span: 1, tone: "teal" },
  ],
];

const SLOT_TONES: Record<string, string> = {
  teal: "border-brand-teal/40 bg-brand-teal/[0.14] text-brand-teal",
  violet: "border-brand-violet/40 bg-brand-violet/[0.16] text-[#c4b9ff]",
  amber: "border-brand-amber/40 bg-brand-amber/[0.14] text-brand-amber",
};

function BookingVisual({ active }: { active: boolean }) {
  const index = useCycle(COUNTRIES.length, 2600, active);
  const country = COUNTRIES[index];

  return (
    <BrowserFrame url="practice / staff / overview">
      <div className="grid h-[310px] grid-cols-1 sm:h-[340px] sm:grid-cols-[6.5rem_1fr]">
        <aside className="hidden border-r border-white/[0.06] bg-white/[0.015] p-3 sm:block">
          <div className="flex items-center gap-2">
            <span className="h-5 w-5 rounded-md bg-gradient-to-br from-brand-teal to-brand-violet" />
            <span className="h-2 w-12 rounded-full bg-white/20" />
          </div>
          <div className="mt-6 space-y-2.5">
            {["Overview", "Calendar", "Clients", "Notes", "Settings"].map((item, i) => (
              <div
                key={item}
                className={clsx(
                  "rounded-md px-2 py-1.5 font-mono text-[0.58rem]",
                  i === 0 ? "bg-white/[0.07] text-ink-100" : "text-ink-500"
                )}
              >
                {item}
              </div>
            ))}
          </div>
        </aside>
        <div className="flex min-w-0 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-ink-500">This week</p>
              <p className="text-sm font-semibold text-ink-50">Practice overview</p>
            </div>
            <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-0.5">
              {COUNTRIES.map((c, i) => (
                <span key={c.code} className="relative px-2.5 py-1 font-mono text-[0.58rem] text-ink-300">
                  {i === index ? (
                    <motion.span
                      layoutId="booking-country"
                      className="absolute inset-0 rounded-full bg-brand-teal/20 ring-1 ring-inset ring-brand-teal/40"
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  ) : null}
                  <span className={clsx("relative", i === index && "text-brand-teal")}>{c.code}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: "Sessions", value: String(country.sessions) },
              { label: "Utilisation", value: `${country.util}%` },
              { label: "New clients", value: String(country.clients) },
            ].map((kpi) => (
              <div key={kpi.label} className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-2">
                <p className="font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink-500">{kpi.label}</p>
                <motion.p
                  key={`${kpi.label}-${country.code}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="mt-0.5 text-sm font-semibold tabular-nums text-ink-50"
                >
                  {kpi.value}
                </motion.p>
              </div>
            ))}
          </div>

          <div className="mt-3 grid flex-1 grid-cols-5 gap-1.5">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, d) => (
              <div key={day} className="flex flex-col">
                <p className="mb-1 text-center font-mono text-[0.5rem] uppercase text-ink-500">{day}</p>
                <div className="relative flex-1 rounded-md border border-white/[0.05] bg-white/[0.015]">
                  {[1, 2, 3, 4].map((line) => (
                    <span
                      key={line}
                      className="absolute inset-x-0 border-t border-white/[0.04]"
                      style={{ top: `${line * 20}%` }}
                    />
                  ))}
                  {SLOTS[index]
                    .filter((slot) => slot.day === d)
                    .map((slot, i) => (
                      <motion.span
                        key={`${country.code}-${slot.row}-${i}`}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.45, delay: 0.05 * slot.row, ease: EASE }}
                        className={clsx(
                          "absolute inset-x-1 rounded-[5px] border px-1 py-0.5 font-mono text-[0.45rem] leading-tight",
                          SLOT_TONES[slot.tone]
                        )}
                        style={{ top: `calc(${slot.row * 20}% + 2px)`, height: `calc(${slot.span * 20}% - 4px)` }}
                      >
                        {9 + slot.row * 2}:00
                      </motion.span>
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </BrowserFrame>
  );
}

/* ── Gryf ─────────────────────────────────────────────────────────────── */

const SETS = [
  { kg: 60, reps: 8 },
  { kg: 70, reps: 8 },
  { kg: 75, reps: 6 },
  { kg: 75, reps: 6 },
];

function FitnessVisual({ active }: { active: boolean }) {
  const step = useCycle(6, 1300, active);
  const done = Math.min(step, SETS.length);
  const offline = step < 5;
  const queued = offline ? done : 0;
  const progress = 0.48 + done * 0.07;

  return (
    <div className="relative mx-auto flex w-full max-w-[30rem] items-center justify-center py-4">
      <div className="relative w-[14.5rem] rounded-[2.5rem] border border-white/[0.12] bg-ink-950 p-2.5 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]">
        <div className="relative h-[29rem] overflow-hidden rounded-[2rem] bg-gradient-to-b from-ink-850 to-ink-900">
          <div className="flex items-center justify-between px-6 pt-3 font-mono text-[0.55rem] text-ink-300">
            <span>18:42</span>
            <span className="h-4 w-16 rounded-full bg-ink-950" />
            <span>{offline ? "No signal" : "5G"}</span>
          </div>

          <div className="mt-4 px-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[0.5rem] uppercase tracking-[0.16em] text-ink-500">Today</p>
                <p className="text-base font-semibold text-ink-50">Push day</p>
              </div>
              <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[0.5rem] text-ink-300">
                EN · <span className="text-brand-teal">PL</span>
              </span>
            </div>

            <motion.div
              key={offline ? "offline" : "synced"}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx(
                "mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.52rem]",
                offline
                  ? "border-brand-amber/30 bg-brand-amber/10 text-brand-amber"
                  : "border-brand-teal/30 bg-brand-teal/10 text-brand-teal"
              )}
            >
              {offline ? <FiWifiOff /> : <FiRefreshCw />}
              {offline
                ? queued === 0
                  ? "Offline · logging locally"
                  : `Offline · ${queued} set${queued === 1 ? "" : "s"} queued`
                : "Back online · all synced"}
            </motion.div>

            <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[0.72rem] font-semibold text-ink-50">Bench press</p>
                <p className="font-mono text-[0.5rem] text-ink-500">4 × 6–8</p>
              </div>
              <div className="mt-2.5 space-y-1.5">
                {SETS.map((set, i) => {
                  const isDone = i < done;
                  return (
                    <div
                      key={i}
                      className={clsx(
                        "flex items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-[0.58rem] transition-colors duration-500",
                        isDone ? "bg-brand-teal/[0.1] text-ink-100" : "bg-white/[0.03] text-ink-500"
                      )}
                    >
                      <span>Set {i + 1}</span>
                      <span>
                        {set.kg} kg × {set.reps}
                      </span>
                      <span
                        className={clsx(
                          "grid h-4 w-4 place-items-center rounded-full transition-all duration-500",
                          isDone ? "bg-brand-teal text-ink-950" : "border border-white/15"
                        )}
                      >
                        {isDone ? <FiCheck className="text-[0.55rem]" /> : null}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3">
              <svg viewBox="0 0 40 40" className="h-12 w-12 -rotate-90">
                <circle cx="20" cy="20" r="16" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
                <motion.circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="#2de2c4"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: active ? progress : 0 }}
                  transition={{ duration: 0.9, ease: EASE }}
                />
              </svg>
              <div>
                <p className="font-mono text-[0.5rem] uppercase tracking-[0.14em] text-ink-500">Weekly volume</p>
                <p className="text-sm font-semibold tabular-nums text-ink-50">{Math.round(progress * 100)}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        className="absolute right-0 top-20 hidden rounded-xl border border-white/10 bg-ink-900/90 px-3 py-2 font-mono text-[0.58rem] text-ink-300 shadow-2xl backdrop-blur sm:block"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-ink-500">queue</span>
        <span className={clsx("ml-2", queued > 0 ? "text-brand-amber" : "text-brand-teal")}>
          {queued > 0 ? `${queued} pending` : "synced ✓"}
        </span>
      </motion.div>
      <motion.div
        className="absolute bottom-20 left-0 hidden rounded-xl border border-white/10 bg-ink-900/90 px-3 py-2 font-mono text-[0.58rem] text-ink-300 shadow-2xl backdrop-blur sm:block"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        e2e <span className="text-brand-teal">32/32 ✓</span>
      </motion.div>
    </div>
  );
}

/* ── Finance tracker ──────────────────────────────────────────────────── */

const CHART = [30, 42, 38, 55, 49, 61, 58, 72, 66, 80, 76, 88];

function chartPath(values: number[], w: number, h: number) {
  const max = 100;
  const step = w / (values.length - 1);
  return values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(h - (v / max) * h).toFixed(1)}`)
    .join(" ");
}

function FinanceVisual({ active }: { active: boolean }) {
  const line = chartPath(CHART, 300, 110);
  const area = `${line} L300,110 L0,110 Z`;
  const categories = [
    { name: "Housing", pct: 38, color: "#8f7cff" },
    { name: "Food", pct: 22, color: "#2de2c4" },
    { name: "Transport", pct: 14, color: "#47c6ff" },
    { name: "Other", pct: 26, color: "#f6c453" },
  ];
  let offset = 0;

  return (
    <BrowserFrame url="finance / dashboard">
      <div className="p-4">
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Balance", value: "PLN 24,380", tone: "text-ink-50" },
            { label: "Spent · Dec", value: "PLN 3,412", tone: "text-brand-rose" },
            { label: "Saved", value: "18.4%", tone: "text-brand-teal" },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-2">
              <p className="font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink-500">{kpi.label}</p>
              <p className={clsx("mt-0.5 text-sm font-semibold tabular-nums", kpi.tone)}>{kpi.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-[1fr_7.5rem] gap-3">
          <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
            <p className="font-mono text-[0.5rem] uppercase tracking-[0.12em] text-ink-500">Net worth · 12 months</p>
            <svg viewBox="0 0 300 110" className="mt-2 h-auto w-full overflow-visible">
              <defs>
                <linearGradient id="finance-area" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2de2c4" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#2de2c4" stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d={area}
                fill="url(#finance-area)"
                initial={{ opacity: 0 }}
                animate={{ opacity: active ? 1 : 0 }}
                transition={{ duration: 1, delay: 0.6 }}
              />
              <motion.path
                d={line}
                fill="none"
                stroke="#2de2c4"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: active ? 1 : 0 }}
                transition={{ duration: 1.6, ease: EASE }}
              />
            </svg>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.02] p-2">
            <svg viewBox="0 0 42 42" className="h-[4.5rem] w-[4.5rem] -rotate-90">
              {categories.map((cat, i) => {
                const dash = `${cat.pct} ${100 - cat.pct}`;
                const el = (
                  <motion.circle
                    key={cat.name}
                    cx="21"
                    cy="21"
                    r="15.915"
                    fill="none"
                    stroke={cat.color}
                    strokeWidth="5"
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: active ? 1 : 0 }}
                    transition={{ duration: 0.5, delay: 0.3 + i * 0.15 }}
                  />
                );
                offset += cat.pct;
                return el;
              })}
            </svg>
            <div className="mt-2 w-full space-y-0.5">
              {categories.map((cat) => (
                <p key={cat.name} className="flex items-center justify-between font-mono text-[0.48rem] text-ink-400">
                  <span className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
                    {cat.name}
                  </span>
                  <span>{cat.pct}%</span>
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-3 space-y-1.5">
          {[
            { name: "Salary", amount: "+9,800.00", tone: "text-brand-teal" },
            { name: "Rent", amount: "−3,200.00", tone: "text-ink-200" },
            { name: "Groceries", amount: "−184.20", tone: "text-ink-200" },
          ].map((tx, i) => (
            <motion.div
              key={tx.name}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: active ? 1 : 0, x: active ? 0 : 10 }}
              transition={{ duration: 0.5, delay: 0.8 + i * 0.12 }}
              className="flex items-center justify-between rounded-lg bg-white/[0.025] px-3 py-1.5 font-mono text-[0.58rem]"
            >
              <span className="text-ink-300">{tx.name}</span>
              <span className={clsx("tabular-nums", tx.tone)}>{tx.amount}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  );
}

/* ── Wrapper ──────────────────────────────────────────────────────────── */

export default function ProjectVisual({
  kind,
  image,
  title,
}: {
  kind: ProjectVisualKind;
  image?: string;
  title: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const active = useInView(ref, { margin: "-15% 0px" });

  return (
    <div ref={ref} className="relative">
      <div
        aria-hidden
        className={clsx(
          "pointer-events-none absolute inset-[-12%] -z-10 rounded-full blur-2xl",
          kind === "booking" && "bg-[radial-gradient(closest-side,rgba(143,124,255,0.22),transparent)]",
          kind === "fitness" && "bg-[radial-gradient(closest-side,rgba(45,226,196,0.2),transparent)]",
          kind === "finance" && "bg-[radial-gradient(closest-side,rgba(246,196,83,0.16),transparent)]"
        )}
      />
      {image ? (
        <BrowserFrame url={title.toLowerCase()}>
          <div className="relative aspect-[16/10]">
            <Image src={image} alt={`${title} screenshot`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-top" />
          </div>
        </BrowserFrame>
      ) : (
        <div aria-hidden>
          {kind === "booking" ? <BookingVisual active={active} /> : null}
          {kind === "fitness" ? <FitnessVisual active={active} /> : null}
          {kind === "finance" ? <FinanceVisual active={active} /> : null}
        </div>
      )}
    </div>
  );
}
