"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX } from "react-icons/fi";

type VideoModalProps = {
  video: { title: string; videoId: string } | null;
  onClose: () => void;
};

/** Full-screen Vimeo player for the earlier project demos. */
export default function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [video, onClose]);

  return (
    <AnimatePresence>
      {video ? (
        <motion.div
          key="video-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${video.title} demo video`}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-ink-950/85 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="absolute right-5 top-5 grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-xl text-ink-100 transition-colors hover:bg-white/10"
          >
            <FiX />
          </button>
          <motion.div
            className="relative aspect-video w-full max-w-5xl overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
            initial={{ scale: 0.94, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
          >
            <iframe
              src={`https://player.vimeo.com/video/${video.videoId}?autoplay=1`}
              title={`${video.title} demo`}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
