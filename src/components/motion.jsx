import React, { useEffect, useLayoutEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

/**
 * Shared motion language for the whole site, so every section moves the same
 * way: one easing curve, one set of durations, one stagger rhythm.
 *
 * Reduced-motion is handled twice on purpose: <MotionConfig reducedMotion="user">
 * in App.js strips transform animations from every motion component, and the
 * helpers here that drive things by hand (CountUp, Magnetic) check it too.
 */
export const EASE = [0.22, 1, 0.36, 1];

/** Fade + rise when scrolled into view. */
export const Reveal = ({
  as = "div",
  delay = 0,
  y = 24,
  x = 0,
  duration = 0.8,
  once = true,
  className = "",
  children,
  ...rest
}) => {
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
      {...rest}
    >
      {children}
    </Comp>
  );
};

const containerVariants = (gap, delayChildren) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren } },
});

const itemVariants = (y, x) => ({
  hidden: { opacity: 0, y, x },
  show: { opacity: 1, y: 0, x: 0, transition: { duration: 0.7, ease: EASE } },
});

/**
 * Parent that staggers its <StaggerItem> children. Set `inView` (default) to
 * trigger on scroll, or `inView={false}` to play on mount (hero).
 */
export const Stagger = ({
  as = "div",
  gap = 0.08,
  delay = 0,
  inView = true,
  className = "",
  children,
  ...rest
}) => {
  const Comp = motion[as] || motion.div;
  const trigger = inView
    ? { whileInView: "show", viewport: { once: true, margin: "-60px" } }
    : { animate: "show" };
  return (
    <Comp
      variants={containerVariants(gap, delay)}
      initial="hidden"
      className={className}
      {...trigger}
      {...rest}
    >
      {children}
    </Comp>
  );
};

export const StaggerItem = ({ as = "div", y = 20, x = 0, className = "", children, ...rest }) => {
  const Comp = motion[as] || motion.div;
  return (
    <Comp variants={itemVariants(y, x)} className={className} {...rest}>
      {children}
    </Comp>
  );
};

/**
 * "2+", "44", "73%" -> counts the number up once when it scrolls into view,
 * keeping any prefix/suffix. Renders the final value if motion is reduced or
 * the string has no digits, so nothing is ever blank.
 */
export const CountUp = ({ value, duration = 1.6, className = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const text = String(value);

  // Paint the start value before the first frame so there is no flash of the
  // final number followed by a jump back to zero.
  useLayoutEffect(() => {
    const m = text.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!m || reduce || !ref.current) return;
    ref.current.textContent = `${m[1]}0${m[3]}`;
  }, [text, reduce]);

  useEffect(() => {
    const m = text.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    if (!m || reduce || !inView) return undefined;
    const controls = animate(0, parseFloat(m[2]), {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${m[1]}${Math.round(v)}${m[3]}`;
      },
    });
    return () => controls.stop();
  }, [inView, text, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      {text}
    </span>
  );
};

/** Pulls its child slightly toward the cursor. Fine pointers only. */
export const Magnetic = ({ strength = 0.22, className = "", children }) => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.4 });

  const onMove = (e) => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};
