import type { CSSProperties } from "react";
import clsx from "clsx";
import { marqueeRows } from "@/lib/data";

const DOTS = ["bg-brand-teal", "bg-brand-cyan", "bg-brand-amber", "bg-brand-violet"];

function Row({ items, reverse, duration }: { items: string[]; reverse?: boolean; duration: string }) {
  const track = (hidden: boolean) => (
    <ul className="marquee-track" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li
          key={item}
          className="flex items-center gap-2.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-4 py-2 font-mono text-[0.8rem] text-ink-200"
        >
          <span className={clsx("h-1.5 w-1.5 rounded-full", DOTS[i % DOTS.length])} />
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className={clsx("marquee", reverse && "marquee--reverse")}
      style={{ "--duration": duration } as CSSProperties}
    >
      {track(false)}
      {track(true)}
    </div>
  );
}

/** Two infinite rows of technologies, drifting in opposite directions. */
export default function TechMarquee() {
  return (
    <section aria-label="Technologies I work with" className="relative border-y border-white/[0.05] bg-white/[0.012] py-8">
      <div className="flex flex-col gap-3">
        <Row items={marqueeRows[0]} duration="70s" />
        <Row items={marqueeRows[1]} duration="80s" reverse />
      </div>
    </section>
  );
}
