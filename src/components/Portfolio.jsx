import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { AiOutlineGithub, AiOutlineLink } from "react-icons/ai";
import { ChevronLeft, ChevronRight, Pause } from "lucide-react";
import Tilt from "./Tilt";
import SectionHead from "./SectionHead";
import { EASE } from "./motion";

const imagesFirst = [
  "https://github.com/user-attachments/assets/b03a310e-4238-4c11-a038-254607cc616c",
  "https://github.com/user-attachments/assets/a870cbd5-4e50-4ee9-a0b2-848fe9705752",
  "https://github.com/user-attachments/assets/686e7bed-5248-418f-8331-af6284a7a8e9",
  "https://github.com/user-attachments/assets/b32b8a0a-ecc8-417a-9c85-fd894fee42bf",
];

const imagesSecond = [
  "https://image2url.com/images/1754030458454-fcd6be93-749d-4719-98c2-3d7c32befaa7.png",
  "https://image2url.com/images/1754030542377-823b6452-1c34-475a-b81e-cde2c0829f2b.png",
  "https://image2url.com/images/1754030565507-c2c3af9a-a27b-4265-9974-f0c48079ce68.png",
  "https://image2url.com/images/1754030585510-912ad539-3104-4b07-84da-6e4b5966e270.png",
  "https://image2url.com/images/1754030603698-edd3e82f-f7a0-414c-92c2-7e47745c3eae.png",
  "https://image2url.com/images/1754030623609-56959ec6-607c-415b-aad5-d50e0c55aca7.png",
  "https://image2url.com/images/1754030642182-d976743f-2a0c-459a-a417-3b2b281dcf46.png",
  "https://image2url.com/images/1754030662057-f49c905f-76c3-4497-8b9c-b1bf36dfc2d5.png",
  "https://image2url.com/images/1754030678378-56a151be-4b70-470e-bb1e-c64e798d1d1b.png",
  "https://image2url.com/images/1754030693647-fb9aff43-d28a-41ed-b512-140e89593cee.png",
];

const imagesThird = [
  "https://github.com/user-attachments/assets/67cf4df6-6fd7-4f29-ac9c-6f15fc95c627",
  "https://github.com/user-attachments/assets/d64c04ba-8429-439b-ae19-fe38a6e69622",
  "https://github.com/user-attachments/assets/c1f73f86-803c-4674-b77a-9c92fbc5bd8a",
  "https://github.com/user-attachments/assets/d32de42a-4479-46ed-a865-eab11095f7f9",
  "https://github.com/user-attachments/assets/ac048772-0a42-4e20-92e6-9c72f28da985",
  "https://github.com/user-attachments/assets/aa053c7e-0f66-4490-b6db-860c189f4f8a",
  "https://github.com/user-attachments/assets/265c8560-d708-4112-a9e1-f993b91fb9dc",
  "https://github.com/user-attachments/assets/ad47cd8d-7d2c-43d2-bfb2-6eeeb605634f",
];

const imagesFourth = [
  "https://image2url.com/images/1754031199982-ae91512c-b86b-4a1c-be0d-30eb8110240c.png",
  "https://image2url.com/images/1754031220046-ee80ab30-0a2c-44c5-9b90-fe3571b056ae.png",
  "https://image2url.com/images/1754031233051-dcc30fe3-7dc0-48b5-80e8-787df2965ca7.png",
  "https://image2url.com/images/1754031248588-51d0aa72-cbe0-4e82-83ea-8b7f292b40ab.png",
  "https://image2url.com/images/1754031261862-61530556-1bb3-45ee-937e-2f4bc0d0060a.png",
  "https://image2url.com/images/1754031279225-8391bd44-4084-447f-bd3c-760e2fbc9c37.png",
];

const SLIDE_MS = 5000;

/**
 * One project panel. Owns its own slide state (it used to live in Portfolio
 * and the card was declared inside it, so every tick re-created the component
 * and remounted all four cards). The carousel now:
 *  - only advances while the card is on screen and not hovered/focused,
 *  - cross-fades between screenshots instead of swapping them,
 *  - shows a segmented progress bar so the timing is legible.
 */
const ProjectCard = ({ title, description, technologies, images, caseStudyText, githubLink, deployedLink, n }) => {
  const [slide, setSlide] = useState(0);
  const [held, setHeld] = useState(false);
  const ref = useRef(null);
  const onScreen = useInView(ref, { margin: "-20% 0px -20% 0px" });
  const playing = onScreen && !held;
  const count = images.length;

  useEffect(() => {
    if (!playing) return undefined;
    const t = setTimeout(() => setSlide((p) => (p + 1) % count), SLIDE_MS);
    return () => clearTimeout(t);
  }, [playing, slide, count]);

  const go = (dir) => setSlide((p) => (p + dir + count) % count);

  return (
    <motion.div
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE }}
      className="mx-auto mt-6 max-w-[1400px]"
    >
      <Tilt as="article" max={2.5} className="overflow-hidden rounded-[2rem] bg-ink p-5 text-white md:p-10">
        <div ref={ref} className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-white/60">
                <span className="inline-block h-2.5 w-2.5 bg-neon" aria-hidden="true" />
                Project {n}
              </div>
              <h3 className="mt-5 font-display text-4xl font-medium leading-[0.98] tracking-tight md:text-6xl">{title}</h3>
              <p className="mt-4 text-xl font-medium text-neon md:text-2xl">{description}</p>
              <div className="my-6 flex flex-wrap gap-2">
                {technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-white/25 px-4 py-1.5 text-xs font-medium transition-colors duration-300 hover:border-neon hover:text-neon md:text-sm"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <ul className="space-y-3 text-base text-white/75 md:text-lg">
                {caseStudyText.map((text) => (
                  <li key={text} className="flex items-start">
                    <span className="mr-3 mt-2.5 inline-block h-2 w-2 flex-shrink-0 bg-neon" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex gap-3">
              <a
                href={githubLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} on GitHub`}
                className="group inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 font-medium transition-colors hover:bg-neon hover:text-ink"
              >
                <AiOutlineGithub className="text-xl" /> Code
              </a>
              <a
                href={deployedLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${title} live link`}
                className="group inline-flex items-center gap-2 rounded-full bg-neon px-5 py-3 font-medium text-ink transition-colors hover:bg-white"
              >
                <AiOutlineLink className="text-xl transition-transform duration-300 group-hover:rotate-45" /> Live
              </a>
            </div>
          </div>

          {/* Browser-window device mockup */}
          <div
            className="group lg:col-span-7"
            onMouseEnter={() => setHeld(true)}
            onMouseLeave={() => setHeld(false)}
            onFocus={() => setHeld(true)}
            onBlur={() => setHeld(false)}
          >
            <div className="overflow-hidden rounded-3xl bg-white/5 ring-1 ring-white/15 transition-shadow duration-500 group-hover:ring-neon/50">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                <span className="h-3 w-3 rounded-full bg-ember" />
                <span className="h-3 w-3 rounded-full bg-neon" />
                <span className="h-3 w-3 rounded-full bg-white/40" />
                <span className="ml-3 truncate rounded-full bg-white/10 px-4 py-1 text-xs text-white/60">
                  {deployedLink.replace(/^https?:\/\//, "")}
                </span>
                {held && (
                  <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-widest text-white/50">
                    <Pause className="h-3 w-3" aria-hidden="true" /> Paused
                  </span>
                )}
              </div>
              <div className="relative aspect-[16/10] overflow-hidden bg-white">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={slide}
                    src={images[slide]}
                    alt={`${title} screenshot ${slide + 1} of ${count}`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (!e.currentTarget.src.endsWith("/img-placeholder.svg")) {
                        e.currentTarget.src = "/img-placeholder.svg";
                      }
                    }}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="absolute inset-0 h-full w-full object-contain p-2"
                  />
                </AnimatePresence>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous screenshot"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-ink p-2 text-white opacity-0 transition-all duration-300 hover:bg-neon hover:text-ink focus:opacity-100 group-hover:opacity-100"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next screenshot"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-ink p-2 text-white opacity-0 transition-all duration-300 hover:bg-neon hover:text-ink focus:opacity-100 group-hover:opacity-100"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>
              {/* segmented progress: past = filled, current = filling, future = empty */}
              <div className="flex gap-1.5 bg-ink px-4 py-3" role="tablist" aria-label="Screenshots">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={slide === i}
                    aria-label={`Screenshot ${i + 1}`}
                    onClick={() => setSlide(i)}
                    className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15"
                  >
                    <span
                      key={slide === i ? `on-${slide}` : `off-${i}`}
                      className={`absolute inset-0 origin-left rounded-full bg-neon ${
                        i < slide ? "scale-x-100" : slide === i ? (playing ? "animate-progress-fill" : "scale-x-100") : "scale-x-0"
                      }`}
                      style={slide === i && playing ? { animationDuration: `${SLIDE_MS}ms` } : undefined}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Tilt>
    </motion.div>
  );
};

const Portfolio = () => {
  return (
    <div className="relative overflow-hidden bg-paper px-4 py-20 sm:px-6 md:py-28 lg:px-10 dark:bg-black">
      <div className="mx-auto max-w-[1400px]">
        <SectionHead
          n="03"
          tag="Selected work"
          title="My Projects"
          sub="Explore my latest work and projects that showcase my skills in web development and design."
        />
      </div>

      <ProjectCard
        title="Unishare"
        n="01"
        description="Community Sharing Platform"
        technologies={["MongoDb", "ExpressJs", "React", "NodeJs","Tailwind CSS",]}
        images={imagesSecond}
        githubLink="https://github.com/Vishnu-comp/UNISHARE"
        deployedLink="https://unishare-ten.vercel.app/"
        caseStudyText={[
          "Developed a web app for borrowing, lending, and sharing resources within a college community",
          "Implemented data encryption and validation to ensure user data security.",
          "Designed a user-friendly interface to enhance communication and efficiency",
        ]}
      />

      <ProjectCard
        title="CraveMate"
        n="02"
        description="Food Ordering Web App"
        technologies={["React", "SpringBoot", "MongoDb", "Tailwind CSS"]}
        images={imagesFirst}
        githubLink="https://github.com/Vishnu-comp/CraveMate_frontend"
        deployedLink="https://vishnunairakasaairfd.vercel.app/"
        caseStudyText={[
          "Developed a responsive web app for food ordering with mobile compatibility.",
          "Added advanced search and filter options for better user experience.",
          "Built an inventory system with real-time stock updates to manage item availability.",
        ]}
      />

      <ProjectCard
        title="Intervo"
        n="03"
        description="Simplify Hiring Amplify Talent"
        technologies={[
          "MongoDb",
          "ExpressJs",
          "React",
          "NodeJs",
          "Python",
          "Flask",
          "Tailwind CSS",
        ]}
        images={imagesThird}
        githubLink="https://github.com/Vishnu-comp/intervo-backend"
        deployedLink="https://intervoproject.com"
        caseStudyText={[
          "Automated interview management to replace manual processes.",
          "Tracked interview progress and analyzed interviewer performance.",
          "Implemented random question generation and proctoring features",
        ]}
      />
    <ProjectCard
      title="Interactive Learning with Real-Time Polls"
      n="04"
      description="A real-time classroom polling app for interactive learning"
      technologies={[
        "React.js",
        "Tailwind CSS",
        "Socket.io",
        "Node.js",
        "Express.js"
      ]}
      images={imagesFourth}
      githubLink="https://github.com/Vishnu-comp/Intervue"
      deployedLink="https://intervue-six.vercel.app/"
      caseStudyText={[
        "Built a real-time polling system to enhance classroom engagement.",
        "Enabled teachers to create polls, monitor responses live, and chat with students.",
        "Allowed students to respond to polls, view results instantly, and participate in real-time discussions.",
        "Implemented socket-based architecture to support efficient live data streaming.",
        "Emphasized usability with a smooth, intuitive UI for both teachers and students."
      ]}
    />

    </div>
  );
};

export default Portfolio;
