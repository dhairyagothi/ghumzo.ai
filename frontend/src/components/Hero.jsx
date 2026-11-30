"use client";

import { useRef } from "react";
import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from "framer-motion";
import {
    MapPin,
    CalendarDays,
    Users,
    Search,
    Compass,
    BedDouble,
    Landmark,
    Star,
    Plane,
    Luggage,
    Sparkles,
} from "lucide-react";
import { IMG } from "../Lib/image";
import { EASE, Scribble } from "./bits";

const strip = [
    { icon: Compass, title: "Personalised", sub: "Travel Plans" },
    { icon: BedDouble, title: "Best Stay", sub: "Recommendations" },
    { icon: Landmark, title: "Top Attractions", sub: "Near You" },
    { icon: Star, title: "Budget-Friendly", sub: "Options" },
];

const stripContainer = {
    hidden: { opacity: 0, y: 22 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { delayChildren: 0.82, staggerChildren: 0.13 },
    },
};

const stripItem = {
    hidden: { opacity: 0, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, ease: EASE },
    },
};



export default function Hero() {
    const ref = useRef(null);
    const reduceMotion = Boolean(useReducedMotion());
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });
    const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
    const bgScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.16]);
    const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "38%"]);
    const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

    return (
        <section
            ref={ref}
            className="relative flex min-h-[100svh] flex-col overflow-hidden"
            data-testid="hero-section"
        >
            {/* Hero background and subtle atmospheric glow */}
            <motion.div style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
                <img src={IMG.hero} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-cream/95 via-cream/70 to-cream/10" />
                <div className="absolute inset-0 bg-gradient-to-b from-cream/60 via-transparent to-cream" />
                <div className="noise-overlay absolute inset-0 opacity-[0.05]" />
                <motion.div
                    className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-white/20 blur-3xl"
                    animate={reduceMotion ? undefined : { x: [0, -18, 0], y: [0, 14, 0] }}
                    transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.div
                    className="pointer-events-none absolute left-[38%] top-[42%] h-40 w-40 rounded-full bg-accent/10 blur-3xl"
                    animate={reduceMotion ? undefined : { scale: [1, 1.2, 1], opacity: [0.35, 0.7, 0.35] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
                />
            </motion.div>





            {/* Small animated travel markers */}
            {/* <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute left-[39%] top-[18%] z-[2] hidden h-3 w-3 rounded-full bg-accent/80 shadow-[0_0_0_10px_rgba(242,140,30,0.12)] xl:block"
                animate={reduceMotion ? undefined : { scale: [1, 1.4, 1], opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute right-[34%] top-[29%] z-[2] hidden h-2 w-2 rounded-full bg-ink/50 xl:block"
                animate={reduceMotion ? undefined : { y: [0, -14, 0], opacity: [0.25, 0.8, 0.25] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            /> */}

            <motion.div
                style={{ y: contentY, opacity: fade }}
                className="relative z-10 flex w-full flex-1 flex-col justify-center px-6 pb-10 pt-24 lg:pl-16 lg:pr-8 xl:pl-20 xl:pr-12"
            >
                <h1 className="font-display text-[11vw] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-5xl lg:text-[64px] xl:text-[72px]">
                    <span className="block overflow-hidden pb-1">
                        <motion.span
                            className="block"
                            initial={reduceMotion ? false : { y: "112%" }}
                            animate={{ y: 0 }}
                            transition={{ duration: 0.95, delay: 0.15, ease: EASE }}
                        >
                            Your Next Trip,
                        </motion.span>
                    </span>
                    <span className="block overflow-hidden pb-2">
                        <motion.span
                            className="block"
                            initial={reduceMotion ? false : { y: "112%" }}
                            animate={{ y: 0 }}
                            transition={{ duration: 0.95, delay: 0.3, ease: EASE }}
                        >
                            Planned Around{" "}
                            <span className="relative inline-block italic text-accent">
                                YOU!
                                <Scribble delay={1.1} />
                                <motion.span
                                    aria-hidden="true"
                                    className="absolute -right-7 -top-3 hidden text-accent md:block"
                                    initial={reduceMotion ? false : { opacity: 0, scale: 0, rotate: -20 }}
                                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                                    transition={{ delay: 1.5, type: "spring", stiffness: 260 }}
                                >
                                    <svg
                                        width="34"
                                        height="30"
                                        viewBox="0 0 34 30"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                    >
                                        <path d="M17 4v7M8 8l4 5M26 8l-4 5" />
                                    </svg>
                                </motion.span>
                            </span>
                        </motion.span>
                    </span>
                </h1>

                <motion.p
                    initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.55, ease: EASE }}
                    className="mt-4 max-w-md text-sm leading-relaxed text-ink/80 md:text-base"
                >
                    Discover places, find the best stays, and explore like never before with your personal
                    travel guide — <span className="font-bold text-ink">GHUMZO</span>.
                </motion.p>

                {/* Search bar */}
                <motion.form
                    initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
                    onSubmit={(e) => e.preventDefault()}
                    className="mt-9 flex w-full max-w-3xl flex-col gap-2 rounded-[28px] bg-white/95 p-2.5 shadow-lift backdrop-blur-md sm:flex-row sm:items-center sm:rounded-full"
                    data-testid="hero-search-form"
                >
                    <label className="flex flex-1 items-center gap-2.5 px-4 py-2.5">
                        <MapPin size={19} className="shrink-0 text-accent" />
                        <input
                            data-testid="hero-search-input"
                            type="text"
                            placeholder="Where do you want to go?"
                            className="w-full bg-transparent text-[15px] font-medium text-ink placeholder:text-ink-soft/70 focus:outline-none"
                        />
                    </label>
                    <span className="hidden h-7 w-px bg-ink/10 sm:block" />
                    <button
                        type="button"
                        data-testid="hero-search-dates"
                        className="flex items-center gap-2.5 px-5 py-2.5 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink"
                    >
                        <CalendarDays size={19} className="text-accent" /> Select Dates
                    </button>
                    <span className="hidden h-7 w-px bg-ink/10 sm:block" />
                    <button
                        type="button"
                        data-testid="hero-search-travellers"
                        className="flex items-center gap-2.5 px-5 py-2.5 text-[15px] font-medium text-ink-soft transition-colors hover:text-ink"
                    >
                        <Users size={19} className="text-accent" /> Travellers
                    </button>
                    <a
                        href="/planner"
                        data-testid="hero-search-button"
                        className="animate-shimmer flex items-center justify-center gap-2 rounded-full bg-accent px-8 py-3.5 text-[15px] font-bold text-white transition-all duration-300 hover:bg-accent-deep hover:shadow-lift active:scale-95"
                    >
                        <Search size={17} /> Plan with Voice
                    </a>
                </motion.form>

                {/* Feature strip with staggered entrance */}
                <motion.div
                    variants={stripContainer}
                    initial="hidden"
                    animate="visible"
                    className="mt-6 grid w-full max-w-4xl grid-cols-2 gap-y-4 rounded-3xl bg-white/80 px-2 py-5 shadow-soft backdrop-blur-md md:grid-cols-4 md:divide-x md:divide-ink/10"
                >
                    {strip.map((f, i) => (
                        <motion.div
                            key={f.title}
                            variants={stripItem}
                            whileHover={reduceMotion ? undefined : { y: -3 }}
                            className="group flex items-center gap-3 px-4"
                            data-testid={`hero-strip-item-${i}`}
                        >
                            <motion.div
                                animate={reduceMotion ? undefined : { rotate: [0, -5, 5, 0] }}
                                transition={{ duration: 5, delay: i * 0.25, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <f.icon
                                    size={24}
                                    className="shrink-0 text-ink transition-colors duration-300 group-hover:text-accent"
                                    strokeWidth={1.8}
                                />
                            </motion.div>
                            <p className="text-[13px] font-bold leading-tight text-ink md:text-sm">
                                {f.title}
                                <br />
                                <span className="font-medium text-ink-soft">{f.sub}</span>
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            </motion.div>
        </section>
    );
}
