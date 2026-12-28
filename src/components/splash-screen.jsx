import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { MessageCircleHeart } from "../components/icons";
import { PawPrint, PetPhoto, PET_PHOTOS } from "../components/pet-photo";
import { SPLASH_QUESTIONS } from "../content/landing";

const FLOATERS = [
  { left: "8%", top: "18%", size: 26, delay: 0.2 },
  { left: "86%", top: "14%", size: 20, delay: 0.6 },
  { left: "14%", top: "78%", size: 22, delay: 0.9 },
  { left: "80%", top: "72%", size: 28, delay: 1.2 },
];

/** Warm orange welcome card shown once per browser session. */
export function SplashScreen({ onDone }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(() => {
      const next = Math.min(100, ((Date.now() - start) / 2200) * 100);
      setProgress(next);
      if (next >= 100) {
        window.clearInterval(timer);
        onDone();
      }
    }, 40);
    return () => window.clearInterval(timer);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--clay-orange)] px-5"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
      role="dialog"
      aria-label="Welcome to Pet Wellness Guide"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-20 -left-16 size-80 rounded-full bg-[var(--clay-sun)] opacity-60 blur-3xl" />
        <div className="absolute -right-20 bottom-0 size-96 rounded-full bg-[var(--clay-pink)] opacity-50 blur-3xl" />
      </div>

      {FLOATERS.map((paw, index) => (
        <motion.div
          key={index}
          className="absolute text-white/50"
          style={{ left: paw.left, top: paw.top }}
          initial={{ opacity: 0, y: 16, rotate: -12 }}
          animate={{ opacity: 1, y: [0, -14, 0], rotate: [-12, 8, -12] }}
          transition={{
            opacity: { duration: 0.5, delay: paw.delay },
            y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: paw.delay },
            rotate: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: paw.delay },
          }}
        >
          <PawPrint style={{ width: paw.size, height: paw.size }} />
        </motion.div>
      ))}

      <div className="relative flex w-full max-w-2xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="clay w-full px-6 py-10 sm:px-12 sm:py-12"
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="clay-pill mx-auto inline-flex items-center gap-2 bg-[var(--clay-butter)] px-4 py-1.5 text-[11px] font-black tracking-widest text-[var(--clay-deep)] uppercase"
          >
            <MessageCircleHeart className="size-3.5" /> Your pet's personal guide
          </motion.p>

          <div className="mt-6 flex items-end justify-center gap-2 sm:gap-4">
            <PetPhoto src={PET_PHOTOS.catGreen} alt="" className="size-24 sm:size-28" />
            <PetPhoto src={PET_PHOTOS.dogGolden} alt="" className="clay-float size-32 sm:size-40" />
            <PetPhoto src={PET_PHOTOS.catWhite} alt="" className="size-24 sm:size-28" />
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.4 }}
            className="mt-4 text-3xl font-black tracking-tight text-[var(--clay-deep)] sm:text-5xl"
          >
            Pet Wellness Guide
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55, delay: 0.55 }}
            className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--clay-deep)]/75 sm:text-base"
          >
            Vaccinations, health records and trusted answers for every dog and cat you love — in one soft, friendly
            place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.75 }}
            className="mx-auto mt-6 flex max-w-lg flex-wrap justify-center gap-2"
          >
            {SPLASH_QUESTIONS.map((question, index) => (
              <motion.span
                key={question}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.85 + index * 0.12 }}
                className="clay-pill bg-white/70 px-3.5 py-2 text-xs font-bold text-[var(--clay-deep)]"
              >
                {question}
              </motion.span>
            ))}
          </motion.div>

          <div className="mx-auto mt-8 max-w-xs">
            <div className="clay-inset h-3 w-full overflow-hidden">
              <motion.div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${progress}%` }} />
            </div>
            <motion.button
              type="button"
              onClick={onDone}
              className="clay-btn clay-peach mt-5 px-7 py-6 text-sm font-black tracking-wide text-primary-foreground"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Enter the hub →
            </motion.button>
            <p className="mt-3 text-[11px] font-semibold text-[var(--clay-deep)]/60">
              Educational information only · not veterinary advice
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
