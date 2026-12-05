import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { THEME_EVENT } from "../utils/theme";

/**
 * Animated mascot ("Byte") with speech bubbles driven by events:
 * first visit, section scroll, theme change, copy, idle, click, hover on links.
 * Decorative: the bubble is aria-live=polite, the mascot can be dismissed
 * (remembered in localStorage) and animation stops for reduced-motion users.
 */
const HIDE_KEY = "vn-mascot-hidden";

const SECTION_LINES = {
  hero: "Hi, I'm Byte! Vishnu built this place. Look around.",
  education: "BCA, then MCA at Christ University. Learning never stopped.",
  internship: "Real work at Shoffr: Java, Spring Boot, React.",
  portfolio: "Projects! Tap a card, they are all real builds.",
  github: "Live GitHub activity. Those green squares are commits.",
  achievements: "Some wins worth a look.",
  services: "Skills: Java, Spring Boot, React, TypeScript, MySQL.",
  whyhireme: "Want to work together? Say hi below.",
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function Face({ mood }) {
  return (
    <svg viewBox="0 0 80 90" width="72" height="81" aria-hidden="true">
      <line x1="40" y1="8" x2="40" y2="20" stroke="#0f1011" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="7" r="4.5" fill="#c8f64a" stroke="#0f1011" strokeWidth="2.5" />
      <rect x="10" y="20" width="60" height="50" rx="18" fill="#c8f64a" stroke="#0f1011" strokeWidth="3" />
      <rect x="18" y="70" width="44" height="14" rx="7" fill="#0f1011" />
      <g className="vn-eyes">
        <ellipse cx="29" cy="42" rx="5" ry={mood === "happy" ? 2.5 : 6} fill="#0f1011" />
        <ellipse cx="51" cy="42" rx="5" ry={mood === "happy" ? 2.5 : 6} fill="#0f1011" />
      </g>
      {mood === "sleepy" ? (
        <line x1="32" y1="57" x2="48" y2="57" stroke="#0f1011" strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M30 54 Q40 63 50 54" fill="none" stroke="#0f1011" strokeWidth="3" strokeLinecap="round" />
      )}
      <circle cx="21" cy="53" r="3.5" fill="#ff9aa8" opacity="0.8" />
      <circle cx="59" cy="53" r="3.5" fill="#ff9aa8" opacity="0.8" />
    </svg>
  );
}

export default function Mascot() {
  const [hidden, setHidden] = useState(() => {
    try {
      return window.localStorage.getItem(HIDE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [msg, setMsg] = useState(null);
  const [mood, setMood] = useState("idle");
  const [bounce, setBounce] = useState(0);
  const timer = useRef(null);
  const idleTimer = useRef(null);
  const lastSection = useRef(null);
  const clicks = useRef(0);

  const say = useCallback((text, nextMood = "happy", ms = 4200) => {
    setMsg({ text, id: Date.now() });
    setMood(nextMood);
    setBounce((b) => b + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setMsg(null);
      setMood("idle");
    }, ms);
  }, []);

  const resetIdle = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(
      () => say("Still there? I'll nap here.", "sleepy", 5000),
      45000
    );
  }, [say]);

  // Welcome, once per tab session.
  useEffect(() => {
    if (hidden) return undefined;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem("vn-mascot-welcomed") === "1";
      window.sessionStorage.setItem("vn-mascot-welcomed", "1");
    } catch {
      /* ignore */
    }
    const t = setTimeout(
      () => say(seen ? "Welcome back!" : "Hey! I'm Byte. Scroll and I'll point things out."),
      1200
    );
    return () => clearTimeout(t);
  }, [hidden, say]);

  // Section scroll events.
  useEffect(() => {
    if (hidden || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const id = e.target.id;
          if (id === lastSection.current || !SECTION_LINES[id]) return;
          lastSection.current = id;
          say(SECTION_LINES[id]);
        });
      },
      { threshold: 0.45 }
    );
    const els = Object.keys(SECTION_LINES)
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [hidden, say]);

  // Theme, copy, link hover and activity events.
  useEffect(() => {
    if (hidden) return undefined;
    const onTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      say(dark ? "Lights off. Easy on the eyes." : "Lights on!", "happy", 3000);
    };
    const onCopy = () => say("Copied! Paste it anywhere.", "happy", 3000);
    const onOver = (e) => {
      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (href.includes("github.com")) say("GitHub, good pick.", "happy", 2500);
      else if (href.includes("linkedin.com")) say("Say hi on LinkedIn!", "happy", 2500);
      else if (href.startsWith("mailto:")) say("Email is the fastest way to reach him.", "happy", 3000);
    };
    window.addEventListener(THEME_EVENT, onTheme);
    document.addEventListener("copy", onCopy);
    document.addEventListener("mouseover", onOver);
    ["scroll", "pointermove", "keydown", "touchstart"].forEach((ev) =>
      window.addEventListener(ev, resetIdle, { passive: true })
    );
    resetIdle();
    return () => {
      window.removeEventListener(THEME_EVENT, onTheme);
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("mouseover", onOver);
      ["scroll", "pointermove", "keydown", "touchstart"].forEach((ev) =>
        window.removeEventListener(ev, resetIdle)
      );
      clearTimeout(idleTimer.current);
      clearTimeout(timer.current);
    };
  }, [hidden, say, resetIdle]);

  const onClick = () => {
    clicks.current += 1;
    if (clicks.current % 5 === 0) say("Okay okay, you found my ticklish spot!", "happy");
    else
      say(
        pick([
          "Beep boop. Vishnu is open to full-time roles.",
          "Fun fact: this site is React and three.js.",
          "Ask AI about me is further down. Try it.",
          "I run on pure CSS and good vibes.",
        ])
      );
  };

  const hide = (e) => {
    e.stopPropagation();
    try {
      window.localStorage.setItem(HIDE_KEY, "1");
    } catch {
      /* ignore */
    }
    setHidden(true);
  };

  if (hidden) return null;

  return (
    <div className="pointer-events-none fixed bottom-24 left-3 z-40 flex items-end gap-2 sm:bottom-6 sm:left-5">
      <motion.div
        key={bounce}
        initial={{ y: 0 }}
        animate={{ y: [0, -14, 0, -5, 0] }}
        transition={{ duration: 0.7 }}
        className="pointer-events-auto relative cursor-pointer select-none"
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-label="Byte the mascot. Click for a fun fact."
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onClick()}
      >
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Face mood={mood} />
        </motion.div>
        <button
          type="button"
          onClick={hide}
          aria-label="Hide mascot"
          className="absolute -right-2 -top-1 h-5 w-5 rounded-full bg-ink text-[11px] leading-5 text-white opacity-70 hover:opacity-100 dark:bg-white dark:text-ink"
        >
          x
        </button>
      </motion.div>
      <div aria-live="polite" className="max-w-[13rem] sm:max-w-[16rem]">
        <AnimatePresence mode="wait">
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.85, x: -10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              className="mb-8 rounded-2xl rounded-bl-sm border-2 border-ink bg-white px-3 py-2 text-sm font-medium text-ink shadow-lg dark:border-[#c8f64a] dark:bg-[#15171a] dark:text-slate-100"
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
