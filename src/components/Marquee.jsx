import React from "react";
import { site } from "../data/site";

/** Infinite horizontal ticker of the stack, between hero and first section. */
const WORDS = [
  "React", "Next.js", "TypeScript", "Java", "Spring Boot", "Node.js", "MySQL",
  "MongoDB", "Tailwind CSS", "Python", "Docker", "Express",
];

const Marquee = () => {
  const row = [...WORDS, ...WORDS];
  return (
    <div
      className="no-print group overflow-hidden border-y border-ink/15 bg-neon py-4 text-ink"
      aria-label={`${site.name}'s stack`}
    >
      {/* edge-faded, and pauses while hovered so a word can actually be read */}
      <div className="mask-fade-x">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap text-2xl font-medium tracking-tight group-hover:[animation-play-state:paused] md:text-4xl">
          {row.map((w, i) => (
            <span key={i} className="inline-flex items-center gap-10" aria-hidden={i >= WORDS.length ? "true" : undefined}>
              {w}
              <span className="inline-block h-3 w-3 rotate-45 bg-ink" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Marquee;
