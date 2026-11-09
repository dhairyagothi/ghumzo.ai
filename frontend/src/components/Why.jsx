"use client";

import { Star, Scale, CalendarDays, CreditCard, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { TbSparkle } from "react-icons/tb";
import { Reveal, Eyebrow, CheckItem } from "./bits";

const features = [
    { icon: Star, title: "Smart Recommendations", sub: "Get personalised suggestions based on your preferences, budget and travel style." },
    { icon: Scale, title: "Compare & Choose", sub: "Compare flights, stays and experiences to find the best options." },
    { icon: CalendarDays, title: "Complete Itineraries", sub: "Get day-wise plans with timings, locations and travel details." },
    { icon: CreditCard, title: "Seamless Booking", sub: "Book your preferred options with trusted partners, all in one place." },
    { icon: RefreshCw, title: "Dynamic Replanning", sub: "Changes? No problem. Adapt your plan as your trip evolves." },
    { icon: ShieldCheck, title: "Trusted & Secure", sub: "Explore confidently with trusted partners and secure options." },
];

const stats = [
    { icon: Users, bold: "1000+", rest: "Happy Travelers" },
    { icon: Star, bold: "4.8/5", rest: "Average Rating" },
    { icon: ShieldCheck, bold: "Trusted", rest: "Travel Partners" },
];

export default function Why() {
    return (
        <section className="relative py-16 md:py-24" data-testid="why-section">
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-start gap-14 lg:grid-cols-[1fr_1.55fr] lg:gap-20">
                    <div className="lg:sticky lg:top-28">
                        <Reveal>
                            <Eyebrow plain>
                                <TbSparkle size={22} color="#f28c1e" strokeWidth={2} />
                                Why GHUMZO
                            </Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink md:text-5xl">
                                Everything You Need for the Perfect Trip
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-ink-soft md:text-base">
                                From finding the best transport and stays to building your itinerary and booking in
                                one go — <span className="font-bold text-ink">GHUMZO</span> handles it all, so you
                                can focus on what really matters: making memories.
                            </p>
                        </Reveal>
                    </div>

                    <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
                        {features.map((f, i) => (
                            <Reveal key={f.title} delay={i * 0.07} className="group">
                                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-ink/5 bg-white shadow-soft transition-all duration-300 group-hover:-translate-y-1 group-hover:border-accent/40">
                                    <f.icon size={24} className="text-ink transition-colors duration-300 group-hover:text-accent" strokeWidth={1.9} />
                                </span>
                                <h3 className="font-display text-lg font-bold text-ink">{f.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.sub}</p>
                            </Reveal>
                        ))}
                    </div>
                </div>

                <Reveal delay={0.1}>
                    <div className="mt-16 grid grid-cols-1 divide-y divide-ink/10 rounded-[28px] border border-ink/5 bg-white/80 py-6 shadow-soft backdrop-blur-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                        {stats.map((s, i) => (
                            <div key={s.bold} className="flex items-center justify-center gap-3.5 px-6 py-3" data-testid={`stat-${i}`}>
                                <s.icon size={26} className="text-accent" strokeWidth={1.9} />
                                <p className="text-lg text-ink">
                                    <span className="font-display font-extrabold">{s.bold}</span>{" "}
                                    <span className="font-medium text-ink-soft">{s.rest}</span>
                                </p>
                            </div>
                        ))}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}