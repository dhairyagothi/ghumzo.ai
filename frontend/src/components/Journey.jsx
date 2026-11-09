"use client";

import { motion } from "framer-motion";
import { CalendarCheck, Route, UserRound, PenLine, MapPin, Car, ArrowRight, Navigation } from "lucide-react";
import { IMG } from "../Lib/image";
import { Reveal, Eyebrow, CheckItem, EASE } from "./bits";

const itinerary = [
    { day: "Day 1 — Bhopal → Udaipur", sub: "Train • 6h 20m" },
    { day: "Day 1 — Hotel Check-in", sub: "Lake View Hotel" },
    { day: "Day 2 — City Palace", sub: "9:00 AM – 12:00 PM" },
    { day: "Day 2 — Local Food", sub: "Restaurant Recommendations" },
    { day: "Day 3 — Fateh Sagar Lake", sub: "2:00 PM – 5:00 PM" },
];

const pins = [
    { label: "City Palace", img: IMG.udaipur, className: "left-[12%] top-[14%]" },
    { label: "Lake Pichola", img: IMG.lake, className: "right-[8%] top-[8%]" },
    { label: "Fateh Sagar Lake", img: IMG.udaipurGolden, className: "left-[34%] bottom-[12%]" },
];

const checks = [
    { icon: CalendarCheck, title: "Smart day-wise itineraries" },
    { icon: Route, title: "Optimized routes and travel time" },
    { icon: UserRound, title: "Personalized to your preferences" },
    { icon: PenLine, title: "Flexible and easy to modify" },
];

export default function Journey() {
    return (
        <section className="relative overflow-hidden bg-sand/60 py-20 md:py-28" data-testid="journey-section">
            <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-center gap-16 lg:grid-cols-2">
                    {/* composition */}
                    <div className="relative">
                        {/* itinerary card */}
                        <Reveal delay={0.1} y={40} className="relative z-10 w-full max-w-md sm:w-[46%]">
                            <div className="rounded-[26px] bg-white p-6 shadow-lift">
                                <p className="font-display text-lg font-bold text-ink">Your Itinerary</p>
                                <div className="relative mt-5 space-y-5 pl-1">
                                    <span className="absolute bottom-2 left-[6px] top-2 w-0.5 bg-accent/25" />
                                    {itinerary.map((it, i) => (
                                        <Reveal key={it.day} delay={0.25 + i * 0.12} y={16}>
                                            <div className="relative pl-6">
                                                <span className="absolute left-0 top-1 h-3.5 w-3.5 rounded-full border-[3px] border-accent bg-white" />
                                                <p className="text-[13px] font-bold leading-tight text-ink">{it.day}</p>
                                                <p className="mt-0.5 text-xs text-ink-soft">{it.sub}</p>
                                            </div>
                                        </Reveal>
                                    ))}
                                </div>
                                <button
                                    data-testid="journey-view-itinerary-button"
                                    className="mt-6 flex w-full items-center justify-center gap-1.5 rounded-full bg-cream py-3 text-xs font-bold text-ink ring-1 ring-ink/10 transition-all duration-300 hover:bg-ink hover:text-cream active:scale-95"
                                >
                                    View Full Itinerary <ArrowRight size={13} />
                                </button>
                            </div>
                        </Reveal>

                        {/* map placeholder */}
                        <Reveal delay={0.25} y={40} className="relative -mt-16 ml-auto w-[92%] sm:absolute sm:bottom-0 sm:right-0 sm:top-6 sm:mt-0 sm:w-[62%]">
                            <div className="relative h-80 overflow-hidden rounded-[26px] bg-[#e9efdc] shadow-lift sm:h-full sm:min-h-[26rem]">
                                {/* stylised map — replace with a real map embed if desired */}
                                <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" fill="none" preserveAspectRatio="none">
                                    <rect width="400" height="300" fill="#e9efdc" />
                                    <path d="M0 60 Q 100 40 200 70 T 400 55" stroke="#d7e2c4" strokeWidth="14" />
                                    <path d="M60 300 Q 90 180 70 0" stroke="#d7e2c4" strokeWidth="12" />
                                    <path d="M0 190 Q 140 160 260 200 T 400 180" stroke="#d7e2c4" strokeWidth="16" />
                                    <path d="M240 0 Q 250 120 220 300" stroke="#d7e2c4" strokeWidth="12" />
                                    <motion.path
                                        d="M70 80 Q 150 110 210 90 Q 290 70 330 120 Q 350 160 250 210"
                                        stroke="#1e2a5e"
                                        strokeWidth="2.5"
                                        strokeDasharray="1 9"
                                        strokeLinecap="round"
                                        initial={{ pathLength: 0 }}
                                        whileInView={{ pathLength: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 2.4, ease: "easeInOut", delay: 0.5 }}
                                    />
                                </svg>
                                <span className="absolute right-[10%] top-[36%]">
                                    <span className="absolute inset-0 animate-ping-soft rounded-full bg-blue-500/50" />
                                    <MapPin size={30} className="relative text-blue-600" fill="#2563eb" stroke="#fff" strokeWidth={1.5} />
                                </span>
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 1.6 }}
                                    className="absolute left-[44%] top-[36%] flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-lift"
                                >
                                    <Car size={17} />
                                </motion.span>
                                {pins.map((pin, i) => (
                                    <motion.div
                                        key={pin.label}
                                        initial={{ opacity: 0, y: 14 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.8 + i * 0.3, duration: 0.5, ease: EASE }}
                                        className={`absolute ${pin.className} rounded-2xl bg-white p-1.5 shadow-lift`}
                                        data-testid={`map-pin-${i}`}
                                    >
                                        <img src={pin.img} alt={pin.label} className="h-12 w-20 rounded-xl object-cover sm:h-14 sm:w-24" />
                                        <p className="mt-1 text-center text-[10px] font-bold text-ink">{pin.label}</p>
                                    </motion.div>
                                ))}
                                <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink shadow-soft">
                                    <Navigation size={15} />
                                </span>
                            </div>
                        </Reveal>
                    </div>

                    {/* copy */}
                    <div>
                        <Reveal>
                            <Eyebrow icon={UserRound}>User-Centric, Point-to-Point</Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink md:text-5xl">
                                Your Journey, Designed Around You
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
                                Tell us your destination, dates and preferences — we'll handle the rest.{" "}
                                <span className="font-bold text-ink">GHUMZO</span> creates a complete
                                point-to-point plan with the right order, timing and route, so you can just focus on
                                the experience.
                            </p>
                        </Reveal>
                        <div className="mt-8 space-y-4">
                            {checks.map((c, i) => (
                                <CheckItem key={c.title} {...c} delay={0.2 + i * 0.06} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
