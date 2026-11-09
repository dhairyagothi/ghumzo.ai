"use client";

import { useEffect, useRef, useState } from "react";
import { Briefcase, Star, CalendarDays, Bot, Heart, Moon, ArrowLeft, ArrowRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { IMG } from "../Lib/image";
import { Reveal, Eyebrow, CheckItem } from "./bits";

const packages = [
    {
        img: IMG.manali,
        name: "Manali Adventure",
        days: 5,
        nights: 2,
        price: "₹8,999",
        tags: ["Trekking", "Nature"],
        popular: false,
        testid: "package-manali",
    },
    {
        img: IMG.udaipur,
        name: "Udaipur Getaway",
        days: 4,
        nights: 3,
        price: "₹12,499",
        tags: ["Culture", "Food", "Sightseeing"],
        popular: true,
        testid: "package-udaipur",
    },
    {
        img: IMG.goa,
        name: "Goa Relaxation",
        days: 4,
        nights: 3,
        price: "₹9,999",
        tags: ["Beach", "Fun"],
        popular: false,
        testid: "package-goa",
    },
    {
        img: IMG.manali,
        name: "Ladakh Escape",
        days: 6,
        nights: 5,
        price: "₹15,999",
        tags: ["Mountains", "Road Trip"],
        popular: false,
        testid: "package-ladakh",
    },
    {
        img: IMG.lake,
        name: "Kerala Backwaters",
        days: 5,
        nights: 4,
        price: "₹13,499",
        tags: ["Nature", "Wellness"],
        popular: false,
        testid: "package-kerala",
    },
    {
        img: IMG.udaipurGolden,
        name: "Rajasthan Heritage",
        days: 5,
        nights: 4,
        price: "₹14,999",
        tags: ["Culture", "History"],
        popular: false,
        testid: "package-rajasthan",
    },
];

const checks = [
    { icon: Briefcase, title: "Pre-built & custom packages" },
    { icon: Star, title: "Theme-based (adventure, family, luxury, etc.)" },
    { icon: CalendarDays, title: "Flexible dates and budget ranges" },
    { icon: Bot, title: "AI-curated recommendations" },
];

const VISIBLE = 3; // cards visible on desktop

function PackageCard({ p, isActive, isAdjacent }) {
    return (
        <motion.div
            data-testid={p.testid}
            className="relative flex h-full flex-col rounded-[26px] border border-ink/5 bg-white p-3.5 shadow-soft"
            animate={{
                scale: isActive ? 1.05 : isAdjacent ? 0.95 : 0.9,
                opacity: isActive ? 1 : isAdjacent ? 0.82 : 0.6,
                y: isActive ? -8 : 0,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            whileHover={{ scale: isActive ? 1.07 : 0.97, y: isActive ? -12 : -4 }}
        >
            {p.popular && (
                <motion.span
                    className="absolute -top-3.5 right-4 z-10 rounded-full bg-accent px-3.5 py-1.5 text-[11px] font-bold text-white shadow-soft"
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                    Most Popular
                </motion.span>
            )}
            <div className="overflow-hidden rounded-[18px]">
                <motion.img
                    src={p.img}
                    alt={p.name}
                    className="h-40 w-full object-cover"
                    whileHover={{ scale: 1.08 }}
                    transition={{ duration: 0.5 }}
                />
            </div>
            <div className="flex flex-1 flex-col p-3">
                <h3 className="font-display text-lg font-bold text-ink">{p.name}</h3>
                <p className="mt-2 flex items-center gap-4 text-xs font-medium text-ink-soft">
                    <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} className="text-accent" /> {p.days} Days
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Moon size={13} className="text-accent" /> {p.nights} Nights
                    </span>
                </p>
                <p className="mt-2.5 font-display text-xl font-extrabold text-ink">{p.price}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                        <span key={t} className="rounded-full bg-cream px-2.5 py-1 text-[10px] font-semibold text-ink-soft ring-1 ring-ink/5">
                            {t}
                        </span>
                    ))}
                </div>
                <button
                    data-testid={`${p.testid}-view-button`}
                    className={`mt-4 flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold transition-all duration-300 active:scale-95 ${
                        p.popular
                            ? "bg-accent text-white hover:bg-accent-deep hover:shadow-lift"
                            : "border-2 border-accent/60 text-accent hover:bg-accent hover:text-white"
                    }`}
                >
                    View Package <ArrowRight size={13} />
                </button>
            </div>
        </motion.div>
    );
}

export default function Packages() {
    const [active, setActive] = useState(1);
    const [direction, setDirection] = useState(0);
    const reduceMotion = Boolean(useReducedMotion());
    const timerRef = useRef(null);

    const startAutoPlay = () => {
        timerRef.current = window.setInterval(() => {
            setDirection(1);
            setActive((cur) => (cur + 1) % packages.length);
        }, 4200);
    };

    useEffect(() => {
        startAutoPlay();
        return () => window.clearInterval(timerRef.current);
    }, []);

    const goTo = (index) => {
        const next = (index + packages.length) % packages.length;
        setDirection(next > active ? 1 : -1);
        setActive(next);
        // reset auto-play timer on manual nav
        window.clearInterval(timerRef.current);
        startAutoPlay();
    };

    // Build 3-card window: [prev, active, next]
    const prev = (active - 1 + packages.length) % packages.length;
    const next = (active + 1) % packages.length;
    const desktopCards = [
        { pkg: packages[prev], isActive: false, isAdjacent: true },
        { pkg: packages[active], isActive: true, isAdjacent: false },
        { pkg: packages[next], isActive: false, isAdjacent: true },
    ];

    // Mobile swipe
    const dragStartX = useRef(null);
    const handleDragStart = (e) => { dragStartX.current = e.touches?.[0]?.clientX ?? e.clientX; };
    const handleDragEnd = (e) => {
        if (dragStartX.current === null) return;
        const endX = e.changedTouches?.[0]?.clientX ?? e.clientX;
        const diff = dragStartX.current - endX;
        if (Math.abs(diff) > 40) goTo(diff > 0 ? active + 1 : active - 1);
        dragStartX.current = null;
    };

    // Mobile slide variants
    const slideVariants = {
        enter: (dir) => ({ x: dir > 0 ? "100%" : "-100%", opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir) => ({ x: dir > 0 ? "-100%" : "100%", opacity: 0 }),
    };

    return (
        <section className="relative overflow-hidden bg-sand py-20 md:py-28" data-testid="packages-section">
            <motion.div
                className="pointer-events-none absolute -right-28 top-0 h-72 w-72 rounded-full bg-peach/60 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, -18, 0], y: [0, 14, 0] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />

            <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-center gap-16 lg:grid-cols-[1fr_1.45fr]">
                    {/* copy */}
                    <div>
                        <Reveal>
                            <Eyebrow icon={Star}>Curated Packages</Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink md:text-5xl">
                                Personalized Packages for Every Kind of Traveller
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
                                Not everyone travels the same way.{" "}
                                <span className="font-bold text-ink">GHUMZO</span> creates curated packages
                                based on your interests, budget and travel style — whether you want adventure,
                                relaxation, culture or a mix of everything.
                            </p>
                        </Reveal>
                        <div className="mt-8 space-y-4">
                            {checks.map((c, i) => (
                                <CheckItem key={c.title} {...c} delay={0.2 + i * 0.06} />
                            ))}
                        </div>
                    </div>

                    {/* carousel */}
                    <div className="relative">
                        <p className="pointer-events-none absolute -top-12 right-0 hidden font-hand text-2xl text-ink lg:block">
                            Curated for
                            <br />
                            <span className="inline-flex items-center gap-1">
                                your vibe{" "}
                                <motion.span
                                    animate={reduceMotion ? undefined : { scale: [1, 1.3, 1], rotate: [0, -10, 10, 0] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                                >
                                    <Heart size={16} className="text-accent" fill="#f28c1e" />
                                </motion.span>
                            </span>
                        </p>

                        {/* ── DESKTOP: 3-card fan ── */}
                        <div className="hidden sm:block">
                            <div className="grid grid-cols-3 gap-4 lg:gap-5">
                                {desktopCards.map(({ pkg, isActive, isAdjacent }) => (
                                    <PackageCard key={pkg.name} p={pkg} isActive={isActive} isAdjacent={isAdjacent} />
                                ))}
                            </div>
                        </div>

                        {/* ── MOBILE: full-width swipeable single card ── */}
                        <div
                            className="relative overflow-hidden sm:hidden"
                            onTouchStart={handleDragStart}
                            onTouchEnd={handleDragEnd}
                            onMouseDown={handleDragStart}
                            onMouseUp={handleDragEnd}
                        >
                            <AnimatePresence custom={direction} mode="wait">
                                <motion.div
                                    key={active}
                                    custom={direction}
                                    variants={slideVariants}
                                    initial="enter"
                                    animate="center"
                                    exit="exit"
                                    transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
                                    className="w-full"
                                >
                                    <PackageCard p={packages[active]} isActive={true} isAdjacent={false} />
                                </motion.div>
                            </AnimatePresence>

                            {/* Mobile prev/next arrows */}
                            <div className="mt-5 flex items-center justify-between">
                                <button
                                    type="button"
                                    aria-label="Previous package"
                                    onClick={() => goTo(active - 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-soft transition hover:bg-ink hover:text-white active:scale-90"
                                >
                                    <ArrowLeft size={16} />
                                </button>
                                <span className="text-xs font-bold text-ink-soft">{active + 1} / {packages.length}</span>
                                <button
                                    type="button"
                                    aria-label="Next package"
                                    onClick={() => goTo(active + 1)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-soft transition hover:bg-ink hover:text-white active:scale-90"
                                >
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>

                        {/* ── Dots nav (shared) ── */}
                        <div className="mt-7 flex justify-center gap-2" data-testid="package-dots">
                            {packages.map((pkg, d) => (
                                <motion.button
                                    key={d}
                                    type="button"
                                    aria-label={`Show ${pkg.name}`}
                                    onClick={() => goTo(d)}
                                    animate={{ width: d === active ? 24 : 10 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                    className={`h-2.5 rounded-full transition-colors duration-300 ${
                                        d === active ? "bg-accent" : "bg-ink/15 hover:bg-ink/30"
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
