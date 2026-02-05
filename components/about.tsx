"use client";
import React from "react";
import SectionHeading from "./section-heading";
import { motion } from "framer-motion";

import { useSectionInView } from "@/lib/hooks";

export default function About() {
  const { ref } = useSectionInView("About");

  return (
    <motion.section
      ref={ref}
      className="mb-28 max-w-[45rem] text-center leading-8 sm:mb-40 scroll-mt-28"
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.175 }}
      id="about"
    >
      <SectionHeading>About me</SectionHeading>
      <p className="mb-3 text-base">
        I started my career with a background in{" "}
        <span className="font-medium">management and analytics</span>, where I
        developed a strong passion for problem-solving and data-driven thinking.
        Over time, that interest naturally expanded into{" "}
        <span className="font-medium">software development</span> — I wanted not
        only to analyse systems, but also to build them.
      </p>

      <p className="mb-3 text-base">
        Today, I focus on{" "}
        <span className="font-medium">front-end development</span> and
        continuing to strengthen my{" "}
        <span className="font-medium">data analysis </span>skills. This
        combination helps me create applications that are clean, scalable, and
        aligned with real business needs. My core stack includes{" "}
        <span className="font-medium">React, Next.js, and TypeScript</span>, and
        I’m always exploring new tools that improve the way I build.
      </p>

      <p className="text-base">
        When I&apos;m not coding, I&apos;m usually watching{" "}
        <span className="font-medium">F1</span>, go-karting, or doing anything{" "}
        <span className="font-medium">motorsports</span> related.
      </p>
    </motion.section>
  );
}
