import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Scene3D from "./Scene3D";
import Tilt from "./Tilt";
import { Link } from "react-router-dom";
import { ArrowRight, Download, Briefcase, GraduationCap } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { site } from "../data/site";
import { scrollToSection } from "../hooks/useNavigation";
import { CountUp, EASE, Magnetic, Stagger, StaggerItem } from "./motion";

/**
 * Types → holds → deletes → next role. Respects prefers-reduced-motion by
 * rendering the first role statically (no animation at all).
 */
function useTypewriter(words, { typeMs = 65, deleteMs = 35, holdMs = 1700 } = {}) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("typing"); // typing | holding | deleting
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) {
      setText(words[0]);
      return undefined;
    }
    const word = words[index % words.length];
    const delay =
      phase === "typing" ? typeMs : phase === "holding" ? holdMs : deleteMs;

    const timer = setTimeout(() => {
      if (phase === "typing") {
        const next = word.slice(0, text.length + 1);
        setText(next);
        if (next === word) setPhase("holding");
      } else if (phase === "holding") {
        setPhase("deleting");
      } else {
        const next = word.slice(0, text.length - 1);
        setText(next);
        if (next === "") {
          setPhase("typing");
          setIndex((i) => i + 1);
        }
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, phase, index, words, reduced, typeMs, deleteMs, holdMs]);

  return text;
}

const Hero = () => {
  const [headshotFailed, setHeadshotFailed] = useState(false);
  const typedRole = useTypewriter(site.roles);

  /** Click-to-chat link; hidden entirely if no number is configured. */
  const waHref = site.whatsapp
    ? `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(
        site.whatsappMessage
      )}`
    : null;

  return (
    <div className="relative overflow-hidden bg-paper px-4 pb-10 pt-24 dark:bg-black sm:px-3 md:px-6 md:pt-28">
      {/* ---------- Black panel with the intro ---------- */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="relative mx-auto flex md:min-h-[calc(100vh-8rem)] max-w-[1400px] flex-col-reverse items-center justify-between gap-10 overflow-hidden rounded-[2rem] bg-ink px-6 pb-24 pt-10 text-white md:flex-row md:gap-14 md:px-14 md:pb-28 md:pt-14 md:rounded-[2.5rem]"
      >
        {/* quiet engineering grid + two slow-drifting glows (replaces the old blinking pixels) */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] bg-grid" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] animate-blob rounded-full bg-neon/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 left-1/4 h-[24rem] w-[24rem] animate-delay-4000 rounded-full bg-white/5 blur-3xl"
          aria-hidden="true"
        />

        {/* ---------------- Left: copy ---------------- */}
        <Stagger inView={false} delay={0.45} gap={0.1} className="relative z-10 flex-1 space-y-8 text-left">
        <StaggerItem className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-[0.18em]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-white/80">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-neon" />
              </span>
              Open to work
            </span>
            <span className="hidden text-white/50 sm:inline">Bengaluru, India</span>
          </div>
          <h1 className="text-sm font-medium uppercase tracking-[0.18em] text-neon">
            Hi, I am Vishnu Nair
          </h1>

          {/* Typewriter role line — fixed height so nothing shifts while typing */}
          <div className="grid min-h-[5.75rem] items-start md:min-h-0" aria-live="off">
            {site.roles.map((r) => (
              <span key={r} aria-hidden="true" className="invisible col-start-1 row-start-1 hidden text-4xl font-semibold leading-[1.05] tracking-tight md:block md:text-5xl lg:text-6xl">
                {r}
                <span className="ml-1 inline-block w-[4px]" />
              </span>
            ))}
            <p className="col-start-1 row-start-1 text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {typedRole}
              <span
                className="ml-1 inline-block h-9 md:h-14 w-[4px] translate-y-1 rounded-full bg-neon animate-caret"
                aria-hidden="true"
              />
            </p>
          </div>
        </StaggerItem>

        <StaggerItem as="p" className="text-base md:text-lg text-white/70 leading-relaxed max-w-xl">
          Building scalable, high-performance web applications with{" "}
          <span className="font-medium text-neon">React, Next.js & TypeScript</span>{" "}
          on the front end and{" "}
          <span className="font-medium text-neon">
            Java, Spring Boot Python & Node.js
          </span>{" "}
          behind it — currently engineering ride workflows at Shoffr.
        </StaggerItem>

        {/* CTAs */}
        <StaggerItem className="flex flex-wrap items-center gap-4">
          <Magnetic>
            <button
              type="button"
              onClick={() => scrollToSection("#portfolio")}
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-neon px-7 py-3.5 font-semibold text-ink transition-colors duration-300 hover:bg-white focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300/60"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-1/4 -translate-x-[120%] bg-white/60 group-hover:animate-shine"
              />
              <span className="relative">View My Work</span>
              <ArrowRight className="relative h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </Magnetic>
          <Magnetic>
            <Link
              to="/resume"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 font-semibold text-white transition-colors duration-300 hover:border-neon hover:text-neon focus:outline-none focus-visible:ring-4 focus-visible:ring-neon/40"
            >
              <Download className="h-5 w-5" aria-hidden="true" />
              Download Resume
            </Link>
          </Magnetic>
        </StaggerItem>

        {/* Social icons */}
        <StaggerItem className="flex space-x-4 pt-2">
          <a
            href={`mailto:${site.email}`}
            aria-label="Email Vishnu Nair"
            title="Email"
            className="p-3 bg-white/10 text-white rounded-xl hover:-translate-y-1 hover:bg-neon hover:text-ink transition-all duration-300"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </a>

          <a
            href="https://github.com/Vishnu-comp"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vishnu Nair on GitHub"
            title="GitHub"
            className="p-3 bg-white/10 text-white rounded-xl hover:-translate-y-1 hover:bg-neon hover:text-ink transition-all duration-300"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"
              />
            </svg>
          </a>

          <a
            href="https://www.linkedin.com/in/vishnu-nair-aa462b245/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Vishnu Nair on LinkedIn"
            title="LinkedIn"
            className="p-3 bg-white/10 text-white rounded-xl hover:-translate-y-1 hover:bg-neon hover:text-ink transition-all duration-300"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69s-1.69.76-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
            </svg>
          </a>

          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Vishnu Nair on WhatsApp"
              title="WhatsApp"
              className="p-3 bg-white/10 text-white rounded-xl hover:-translate-y-1 hover:bg-neon hover:text-ink transition-all duration-300"
            >
              <FaWhatsapp className="w-6 h-6" aria-hidden="true" />
            </a>
          )}
        </StaggerItem>

        {/* Stat strip */}
        <StaggerItem as="dl" className="flex divide-x divide-white/15 border-t border-white/10 pt-6">
          {site.stats.map((stat, i) => (
            <div key={stat.label} className={`flex flex-col ${i === 0 ? "pr-6 md:pr-10" : "px-6 md:px-10"}`}>
              <dt className="order-2 text-xs font-medium uppercase tracking-wider text-white/60">
                {stat.label}
              </dt>
              <dd className="order-1 text-2xl md:text-3xl font-bold tabular-nums text-white">
                <CountUp value={stat.value} />
              </dd>
            </div>
          ))}
        </StaggerItem>
        </Stagger>

      {/* ---------------- Right: headshot ---------------- */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.6, ease: EASE }}
        className="flex-1 flex justify-center items-center relative z-10"
      >
        <Tilt max={10} className="relative w-60 sm:w-72 md:w-[24rem] aspect-[4/5] rounded-[2rem]">
          <Scene3D className="absolute left-1/2 top-1/2 z-0 h-[190%] w-[190%] -translate-x-1/2 -translate-y-1/2" />
          {/* slow conic ring behind the portrait */}
          <span
            aria-hidden="true"
            className="absolute -inset-3 z-0 animate-spin-slow rounded-[2.4rem] opacity-70"
            style={{ background: "conic-gradient(from 0deg, transparent 0 55%, #c8f64a 85%, transparent 100%)" }}
          />
          <span aria-hidden="true" className="absolute -inset-1 z-0 rounded-[2.1rem] bg-ink" />
          {headshotFailed ? (
            /* Local monogram — the hero never shows an empty column again */
            <div
              role="img"
              aria-label={`${site.name} monogram`}
              className="relative z-10 flex w-full h-full items-center justify-center rounded-[2rem] bg-neon"
            >
              <span className="text-7xl md:text-8xl font-extrabold tracking-tight text-ink select-none">
                VN
              </span>
            </div>
          ) : (
            <img
              src="https://image2url.com/images/1758396995163-658d63fc-b4c6-4667-b54c-7a2f456cb3fe.jpg"
              decoding="async"
              onError={() => setHeadshotFailed(true)}
              alt="Professional headshot of Vishnu Nair"
              className="relative z-10 w-full h-full object-cover rounded-[2rem] border-4 border-neon"
            />
          )}

          {/* floating credential chips */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 1.3, ease: EASE }}
            className="absolute -left-4 bottom-10 z-20 hidden md:block"
          >
            <div className="flex animate-float items-center gap-3 rounded-2xl border border-white/15 bg-ink/80 px-4 py-3 shadow-2xl backdrop-blur-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neon text-ink"><Briefcase className="h-4 w-4" aria-hidden="true" /></span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold text-white">{site.currentRole.title}</span>
                <span className="block text-xs text-white/60">{site.currentRole.org}</span>
              </span>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 1.5, ease: EASE }}
            className="absolute -right-4 top-10 z-20 hidden md:block"
          >
            <div className="flex animate-float-delayed items-center gap-3 rounded-2xl border border-white/15 bg-ink/80 px-4 py-3 shadow-2xl backdrop-blur-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink"><GraduationCap className="h-4 w-4" aria-hidden="true" /></span>
              <span className="text-sm font-semibold text-white">{site.educationChip}</span>
            </div>
          </motion.div>
        </Tilt>
      </motion.div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollToSection("#education")}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        aria-label="Scroll to education section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-white/50 transition-colors hover:text-neon"
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.2em]">Scroll</span>
        <span className="flex h-9 w-6 items-start justify-center rounded-full border-2 border-current p-1">
          <span className="h-2 w-1 rounded-full bg-current animate-bounce" />
        </span>
      </motion.button>
    </motion.div>
    </div>
  );
};

export default Hero;
