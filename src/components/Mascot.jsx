import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { THEME_EVENT } from "../utils/theme";

/**
 * Animated mascot ("Byte") with speech bubbles driven by events:
 * first visit, section scroll, theme change, copy, idle, click, hover on links.
 * Decorative: the bubble is aria-live=polite, the mascot can be dismissed
 * (remembered in localStorage) and animation stops for reduced-motion users.
 */
const HIDE_KEY = "vn-mascot-hidden";

// Explanations come from the portfolio's own content (Education, Internship,
// Portfolio and Achievement components). Keep them in sync when those change.
const SECTION_LINES = {
  hero: "Hi, I'm Byte! Vishnu built this place. Look around.",
  education:
    "Education. He did an MCA at Christ University, Bengaluru, from July 2023 to May 2025, with 73 percent. Before that, a BCA at Kristu Jayanti College, 83 percent, from 2020 to 2023.",
  github: "Live GitHub activity. Those green squares are commits.",
  services: "Skills: Java, Spring Boot, React, TypeScript, MySQL.",
  whyhireme: "Want to work together? Say hi below.",
};

// Work experience cards, in page order.
const WORK_LINES = [
  "Work experience, part one. Junior Software Development Intern at ICIER, remote, May to July 2024. He built MERN stack web apps: React front ends, Express and Node APIs, and MongoDB databases.",
  "Work experience, part two. Software Engineer at Shoffr, onsite, since February 2025. He built trip importance levels for admins, a co-passenger module for multi-traveler bookings, CSV data reconciliation for financial accuracy, and a dashcam view with front, rear and cabin tabs. Stack: Next.js, Spring Boot and MySQL.",
];

// Project headings (lowercase) mapped to what Byte says.
const PROJECT_LINES = {
  "my projects": "Projects. Four real builds. Scroll and I will explain each one.",
  unishare:
    "Project one, Unishare, a community sharing platform. Students borrow, lend and share resources inside a college, with data encryption and validation for security. Built with MongoDB, Express, React, Node and Tailwind.",
  cravemate:
    "Project two, CraveMate, a food ordering web app. It works on mobile, has search and filters, and an inventory system that updates stock in real time. React, Spring Boot, MongoDB and Tailwind.",
  intervo:
    "Project three, Intervo. It automates interview management, tracks progress, analyzes interviewer performance, and adds random question generation and proctoring. MERN plus Python and Flask.",
  "interactive learning with real-time polls":
    "Project four, a real-time classroom polling app. Teachers create polls, watch responses live and chat with students. Students answer and see results instantly. Socket.io streams the live data, with React, Node and Express.",
};

// Certificate slides in the Achievements carousel, in order.
const ACHIEVEMENT_INTRO = "Achievements. Four competition wins, representing Christ University.";
const ACHIEVEMENT_LINES = [
  "Third place in the Hackathon at Gyanith 2024, held at NIT Puducherry on March first and second, 2024.",
  "Third place in Code Hunt, also at Gyanith 2024, NIT Puducherry.",
  "Third place in Electro Enigma Escape at Gyanith 2024, NIT Puducherry.",
  "First place in the Treasure Hunt at Shells 2024, an intercollegiate IT fest at Kristu Jayanti College, on February ninth, 2024.",
];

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
  const [side, setSide] = useState("right"); // which side the bubble opens on
  const [facing, setFacing] = useState(1);
  const [tilt, setTilt] = useState(0);
  const [bw, setBw] = useState(256);
  const px = useMotionValue(20);
  const py = useMotionValue(120);
  const x = useSpring(px, { stiffness: 70, damping: 18, mass: 0.8 });
  const y = useSpring(py, { stiffness: 70, damping: 18, mass: 0.8 });
  const lastX = useRef(20);
  const tiltTimer = useRef(null);
  const [sound, setSound] = useState(false); // off until the user taps the speaker
  const soundRef = useRef(false);
  const lastSpoken = useRef("");

  const speak = useCallback((text) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
    if (!synth || !soundRef.current) return;
    synth.cancel();
    setTimeout(() => {
      if (!soundRef.current) return;
      const u = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices ? synth.getVoices() : [];
      const v =
        voices.find((x) => /en[-_]IN/i.test(x.lang)) ||
        voices.find((x) => /^en/i.test(x.lang));
      if (v) u.voice = v;
      u.lang = (v && v.lang) || "en-US";
      u.rate = 1;
      synth.speak(u);
    }, 60);
  }, []);

  const say = useCallback((text, nextMood = "happy", ms, voice = false) => {
    if (voice) lastSpoken.current = text;
    if (voice) speak(text);
    const words = text.split(/\s+/).length;
    if (!ms) ms = Math.min(16000, Math.max(4200, words * 420 + 2000));
    setMsg({ text, id: Date.now() });
    setMood(nextMood);
    setBounce((b) => b + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setMsg(null);
      setMood("idle");
    }, ms);
  }, [speak]);

  const toggleSound = (e) => {
    e.stopPropagation();
    const next = !soundRef.current;
    soundRef.current = next;
    setSound(next);
    const synth = window.speechSynthesis;
    if (!next) {
      if (synth) synth.cancel();
      return;
    }
    if (!synth) {
      say("This browser can't speak, sorry. I'll keep the text.", "sleepy", 4000);
      soundRef.current = false;
      setSound(false);
      return;
    }
    speak(lastSpoken.current || "Sound on. I will explain each section as you scroll.");
  };

  const resetIdle = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(
      () => say("Still there? I'll nap here.", "sleepy", 5000),
      45000
    );
  }, [say]);

  // Travel: the mascot walks across the screen as the page scrolls.
  useEffect(() => {
    if (hidden) return undefined;
    let raf = 0;
    const SIZE = 90;
    const update = () => {
      raf = 0;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - vh);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      const bottomPad = vw < 640 ? 150 : 40;
      const top = 80;
      const bottom = Math.max(top + 40, vh - SIZE - bottomPad);
      const span = Math.max(0, vw - SIZE - 24);
      // Zig-zag across the width: about 3 full left-right sweeps per page.
      const wave = (1 - Math.cos(p * Math.PI * 6)) / 2;
      const nx = 12 + wave * span;
      const ny = top + p * (bottom - top);
      px.set(nx);
      py.set(ny);
      const dx = nx - lastX.current;
      if (Math.abs(dx) > 1) {
        setFacing(dx > 0 ? 1 : -1);
        setTilt(dx > 0 ? 8 : -8);
        clearTimeout(tiltTimer.current);
        tiltTimer.current = setTimeout(() => setTilt(0), 250);
      }
      lastX.current = nx;
      const rightSpace = vw - nx - 98;
      const leftSpace = nx - 8;
      const sd = rightSpace >= leftSpace ? "right" : "left";
      setSide(sd);
      setBw(Math.min(256, Math.max(110, (sd === "right" ? rightSpace : leftSpace) - 8)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(tiltTimer.current);
    };
  }, [hidden, px, py]);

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
      () => say(seen ? "Welcome back!" : "Hey! I'm Byte. Scroll and I'll explain things. Tap the speaker to hear me."),
      1200
    );
    return () => clearTimeout(t);
  }, [hidden, say]);

  // Section scroll events. Each target fires when it crosses the middle of
  // the viewport, so tall sections and cards work too.
  useEffect(() => {
    if (hidden || typeof IntersectionObserver === "undefined") return undefined;
    const targets = new Map(); // element -> { key, text, prio }
    const io = new IntersectionObserver(
      (entries) => {
        let best = null;
        entries.forEach((e) => {
          const info = targets.get(e.target);
          if (!e.isIntersecting || !info || info.key === lastSection.current) return;
          if (!best || info.prio >= best.prio) best = info;
        });
        if (best) {
          lastSection.current = best.key;
          say(best.text, "happy", undefined, true);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    const scan = () => {
      const found = new Map();
      Object.keys(SECTION_LINES).forEach((id) => {
        const el = document.getElementById(id);
        if (el) found.set(el, { key: id, text: SECTION_LINES[id], prio: 1 });
      });
      document.querySelectorAll("#internship article").forEach((el, i) => {
        if (WORK_LINES[i]) found.set(el, { key: "work" + i, text: WORK_LINES[i], prio: 2 });
      });
      document.querySelectorAll("#portfolio h1, #portfolio h2, #portfolio h3, #portfolio h4").forEach((el) => {
        const t = (el.textContent || "").trim().toLowerCase();
        if (PROJECT_LINES[t]) found.set(el, { key: "proj:" + t, text: PROJECT_LINES[t], prio: 2 });
      });
      // Drop elements React has replaced, observe new ones.
      targets.forEach((_, el) => {
        if (!found.has(el)) {
          io.unobserve(el);
          targets.delete(el);
        }
      });
      found.forEach((info, el) => {
        if (!targets.has(el)) io.observe(el);
        targets.set(el, info);
      });
    };
    scan();
    const rescan = setInterval(scan, 1000);

    return () => {
      clearInterval(rescan);
      io.disconnect();
    };
  }, [hidden, say]);

  // Achievements: follow the certificate carousel and explain each slide.
  useEffect(() => {
    if (hidden || typeof IntersectionObserver === "undefined") return undefined;
    const sec = document.getElementById("achievements");
    if (!sec) return undefined;
    let active = false;
    let lastSlide = null;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          active = e.isIntersecting;
          if (active) lastSlide = null;
          else lastSection.current = lastSection.current === "ach" ? null : lastSection.current;
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    io.observe(sec);
    const poll = setInterval(() => {
      if (!active) return;
      const img = sec.querySelector('img[alt^="Certificate"]');
      const n = img ? parseInt(img.alt.replace(/\D/g, ""), 10) : NaN;
      if (!n || n === lastSlide || !ACHIEVEMENT_LINES[n - 1]) return;
      const first = lastSlide === null;
      lastSlide = n;
      lastSection.current = "ach";
      const line = ACHIEVEMENT_LINES[n - 1];
      say(first ? ACHIEVEMENT_INTRO + " " + line : line, "happy", undefined, true);
    }, 400);
    return () => {
      io.disconnect();
      clearInterval(poll);
    };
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
    soundRef.current = false;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setHidden(true);
  };

  const toggleBtn = (
    <button
      type="button"
      onClick={(e) => {
        if (hidden) {
          try {
            window.localStorage.setItem(HIDE_KEY, "0");
          } catch {
            /* ignore */
          }
          setHidden(false);
          setTimeout(() => say("Hi, I'm back! Click me for a fun fact.", "happy"), 400);
        } else {
          hide(e);
        }
      }}
      aria-label={hidden ? "Show Byte the mascot" : "Hide Byte the mascot"}
      aria-pressed={!hidden}
      title={hidden ? "Show Byte" : "Hide Byte"}
      className="fixed bottom-20 right-4 z-50 rounded-full border-2 border-[#c8f64a] bg-ink px-3 py-2 text-xs font-semibold text-white shadow-lg hover:opacity-90 md:bottom-4 dark:bg-white dark:text-ink"
    >
      {hidden ? "Show Byte" : "Hide Byte"}
    </button>
  );

  if (hidden) return toggleBtn;

  return (
    <>
    {toggleBtn}
    <motion.div
      style={{ x, y }}
      className="pointer-events-none fixed left-0 top-0 z-40"
    >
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
          <div style={{ transform: `scaleX(${facing}) rotate(${tilt * facing}deg)`, transition: "transform 0.25s" }}>
            <Face mood={mood} />
          </div>
        </motion.div>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={sound ? "Mute Byte" : "Let Byte speak"}
          aria-pressed={sound}
          title={sound ? "Mute Byte" : "Let Byte speak"}
          className="absolute -left-2 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white opacity-80 hover:opacity-100 dark:bg-white dark:text-ink"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
            {sound ? (
              <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />
            ) : (
              <path d="M17 9l5 6M22 9l-5 6" />
            )}
          </svg>
        </button>
        <button
          type="button"
          onClick={hide}
          aria-label="Hide mascot"
          className="absolute -right-2 -top-1 h-5 w-5 rounded-full bg-ink text-[11px] leading-5 text-white opacity-70 hover:opacity-100 dark:bg-white dark:text-ink"
        >
          x
        </button>
      </motion.div>
      <div
        aria-live="polite"
        style={{ maxWidth: bw, width: "max-content" }}
        className={`absolute top-0 ${side === "left" ? "right-full mr-2" : "left-full ml-2"}`}
      >
        <AnimatePresence mode="wait">
          {msg && (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.85, x: side === "left" ? 10 : -10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
              className="rounded-2xl border-2 border-ink bg-white px-3 py-2 text-sm font-medium text-ink shadow-lg dark:border-[#c8f64a] dark:bg-[#15171a] dark:text-slate-100"
            >
              {msg.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
    </>
  );
}
