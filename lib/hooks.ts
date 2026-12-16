import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useActiveSectionContext } from "@/context/active-section-context";
import type { SectionName } from "./types";

/**
 * Marks a section as "active" in the header while it crosses the middle of
 * the viewport. Works for sections of any height.
 */
export function useSectionInView<T extends HTMLElement = HTMLElement>(
  sectionName: SectionName
) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { margin: "-45% 0px -50% 0px" });
  const { setActiveSection, timeOfLastClick } = useActiveSectionContext();

  useEffect(() => {
    if (inView && Date.now() - timeOfLastClick > 1000) {
      setActiveSection(sectionName);
    }
  }, [inView, setActiveSection, timeOfLastClick, sectionName]);

  return { ref };
}

/** True when the visitor asked the OS for less motion. */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return reduced;
}

/**
 * Sets `data-live` on the element while it is on screen, so CSS can pause
 * decorative animations (such as the spinning glow border) when it is not.
 */
export function useLiveWhileVisible<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver((entries) => {
      element.toggleAttribute("data-live", entries.some((entry) => entry.isIntersecting));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return ref;
}

/** Shared easing: a soft, confident ease-out. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
