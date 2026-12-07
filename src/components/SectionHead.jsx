import React from "react";
import { motion } from "framer-motion";
import ShapeBg from "./ShapeBg";
import { EASE } from "./motion";

/**
 * Section opener: a numbered tag row whose rule draws itself across, then a
 * large display title that rises word-by-word out of a mask when scrolled
 * into view. Words (not letters) keep it quick and keep the heading readable
 * to screen readers, which get the whole title via aria-label.
 */
const SectionHead = ({ n, tag, title, sub, dark = false }) => {
  const words = String(title).split(" ");
  const view = { once: true, margin: "-60px" };

  return (
    <div className="relative mb-10 md:mb-16">
      <ShapeBg kind={(parseInt(n, 10) || 0) % 4} dark={dark} className="right-0 top-6 h-56 w-56 lg:h-72 lg:w-72" />

      <div className="relative">
        {/* the rule draws left -> right */}
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={view}
          transition={{ duration: 1.1, ease: EASE }}
          className={`absolute inset-x-0 top-0 h-px origin-left ${dark ? "bg-white/20" : "bg-ink/20 dark:bg-white/20"}`}
        />
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={view}
          transition={{ duration: 0.6, delay: 0.15, ease: EASE }}
          className={`flex items-center gap-3 pt-4 text-xs font-medium uppercase tracking-[0.2em] ${
            dark ? "text-white/60" : "text-ink/60 dark:text-white/60"
          }`}
        >
          <span className="inline-block h-2.5 w-2.5 bg-neon" aria-hidden="true" />
          <span>{n}</span>
          <span aria-hidden="true">/</span>
          <span>{tag}</span>
        </motion.div>
      </div>

      <h2
        aria-label={title}
        className="cosmos-title relative z-10 mt-6 flex flex-wrap font-display text-[clamp(2.75rem,9vw,8rem)] font-medium leading-[0.92] tracking-[-0.05em]"
      >
        {words.map((w, i) => (
          // padding-bottom keeps descenders (g, y, p) inside the clip mask
          <span key={`${w}-${i}`} aria-hidden="true" className="inline-block overflow-hidden pb-[0.12em] pr-[0.22em]">
            <motion.span
              className="inline-block"
              initial={{ y: "110%" }}
              whileInView={{ y: 0 }}
              viewport={view}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.09, ease: EASE }}
            >
              {w}
            </motion.span>
          </span>
        ))}
      </h2>

      {sub && (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={view}
          transition={{ duration: 0.8, delay: 0.35 + words.length * 0.05, ease: EASE }}
          className={`mt-6 max-w-2xl text-lg ${dark ? "text-white/70" : "text-ink/65 dark:text-white/70"}`}
        >
          {sub}
        </motion.p>
      )}
    </div>
  );
};

export default SectionHead;
