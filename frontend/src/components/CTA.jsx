"use client";

import { Rocket, Sparkles, Plane, BedDouble, Map, Star, ArrowRight } from "lucide-react";
import { IMG } from "../lib/image";
import { Reveal, Eyebrow, Scribble } from "./bits";

const chips = [
    { icon: Plane, label: "Plan a trip" },
    { icon: BedDouble, label: "Find hotels" },
    { icon: Map, label: "Explore places" },
    { icon: Star, label: "Compare options" },
];

export default function CTA() {
    return (
        <section id="plan" className="relative overflow-hidden bg-sand py-20 md:py-28" data-testid="cta-section">
            <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-peach/50 blur-3xl" />
            <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-peach/60 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-center gap-16 lg:grid-cols-2">
                    <div>
                        <Reveal>
                            <Eyebrow icon={Rocket}>Ready to Plan?</Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink md:text-6xl">
                                Your Next Trip is Just a Message{" "}
                                <span className="relative inline-block">
                                    Away
                                    <Scribble delay={0.7} />
                                </span>
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
                                Tell us where you want to go, what you're looking for, and let{" "}
                                <span className="font-bold text-ink">GHUMZO</span> do the rest. Plan, compare,
                                and book — all in one place.
                            </p>
                        </Reveal>

                        <Reveal delay={0.24}>
                            <form
                                onSubmit={(e) => e.preventDefault()}
                                className="mt-9 flex items-center gap-2 rounded-full bg-white p-2 pl-5 shadow-lift"
                                data-testid="cta-form"
                            >
                                <Sparkles size={19} className="shrink-0 text-accent" />
                                <input
                                    data-testid="cta-message-input"
                                    type="text"
                                    placeholder={'Where do you want to go?  (e.g. "Plan a 4-day trip to Jaipur")'}
                                    className="w-full bg-transparent text-sm font-medium text-ink placeholder:text-ink-soft/70 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    data-testid="cta-send-button"
                                    aria-label="Send"
                                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-all duration-300 hover:bg-accent-deep hover:shadow-lift active:scale-90"
                                >
                                    <ArrowRight size={18} />
                                </button>
                            </form>
                        </Reveal>

                        <div className="mt-6 flex flex-wrap gap-2.5">
                            {chips.map((c, i) => (
                                <Reveal key={c.label} delay={0.3 + i * 0.07}>
                                    <button
                                        data-testid={`cta-chip-${i}`}
                                        className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2.5 text-[13px] font-semibold text-ink ring-1 ring-ink/5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-soft"
                                    >
                                        <c.icon size={15} className="text-accent" /> {c.label}
                                    </button>
                                </Reveal>
                            ))}
                        </div>
                    </div>

                    {/* visual — IMAGE SLOT (swap IMG.udaipur) */}
                    <div className="relative">
                        <p className="pointer-events-none absolute -top-14 right-2 hidden rotate-3 font-hand text-3xl text-ink lg:block">
                            Explore More
                        </p>
                        <Reveal delay={0.2} y={44}>
                            <div className="group relative mx-auto w-[88%] rotate-2 rounded-[30px] bg-white p-3.5 shadow-lift transition-transform duration-500 hover:rotate-0">
                                <img
                                    src={IMG.udaipur}
                                    alt="Udaipur City Palace"
                                    className="h-72 w-full rounded-3xl object-cover md:h-96"
                                />
                                <span className="absolute -right-4 -top-4 flex h-14 w-14 rotate-12 items-center justify-center rounded-full bg-accent text-white shadow-lift transition-transform duration-500 group-hover:rotate-45">
                                    <Plane size={24} />
                                </span>
                            </div>
                        </Reveal>
                    </div>
                </div>
            </div>
        </section>
    );
}
