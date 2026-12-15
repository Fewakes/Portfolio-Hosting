"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import ActiveSectionContextProvider from "@/context/active-section-context";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ActiveSectionContextProvider>{children}</ActiveSectionContextProvider>
    </MotionConfig>
  );
}
