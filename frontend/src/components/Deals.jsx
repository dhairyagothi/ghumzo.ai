"use client";

import { motion, useReducedMotion } from "framer-motion";
import { LineChart, BellRing, Scale, Bookmark, Eye } from "lucide-react";
import { IMG } from "../Lib/image";
import { Reveal, Eyebrow, CheckItem } from "./bits";

const checks = [
    { icon: LineChart, title: "Track price changes in real time" },
    { icon: BellRing, title: "Get instant deal alerts" },
    { icon: Scale, title: "Compare multiple providers" },
    { icon: Bookmark, title: "Save more with smart recommendations" },
];

export default function Deals() {
    const reduceMotion = Boolean(useReducedMotion());

    return (
        <section className="relative overflow-hidden bg-sand/60 py-20 md:py-28" data-testid="deals-section">
            {/* Animated background blobs */}
            <motion.div
                className="pointer-events-none absolute -left-24 bottom-10 h-64 w-64 rounded-full bg-peach/50 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, 16, 0], y: [0, -12, 0] }}
                transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-peach/40 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, -20, 0], y: [0, 14, 0] }}
                transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            />

            <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-center gap-16 lg:grid-cols-2">
                    {/* composition */}
                    <div className="relative order-2 mx-auto w-full max-w-lg pb-16 pt-16 lg:order-1 lg:max-w-none">
                        {/* polaroid — top-left overlapping price tracker */}
                        <Reveal delay={0.1} y={40} className="absolute -left-4 top-0 z-10 w-36 rotate-[-7deg] sm:w-44">
                            <motion.div
                                className="rounded-2xl bg-white p-2 shadow-lift"
                                animate={reduceMotion ? undefined : { rotate: [-7, -4, -7], y: [0, -5, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                                whileHover={reduceMotion ? undefined : { scale: 1.05, rotate: -2 }}
                            >
                                <img src={IMG.udaipurGolden} alt="Udaipur at golden hour" className="h-28 w-full rounded-xl object-cover sm:h-36" />
                            </motion.div>
                        </Reveal>

                        {/* price tracker — main card */}
                        <Reveal delay={0.2} y={40} className="relative ml-auto w-[82%] sm:w-[75%]">
                            <motion.div
                                className="rounded-3xl bg-white p-6 shadow-lift"
                                whileHover={reduceMotion ? undefined : { y: -4, shadow: "0 32px 70px -20px rgba(30,42,94,0.32)" }}
                                transition={{ type: "spring", stiffness: 250, damping: 22 }}
                            >
                                <p className="font-display text-lg font-bold text-ink">Price Tracker</p>
                                <div className="mt-4 flex items-start justify-between gap-3">
                                    <motion.div
                                        className="rounded-xl bg-emerald-50 px-3 py-2"
                                        animate={reduceMotion ? undefined : { scale: [1, 1.04, 1] }}
                                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                    >
                                        <p className="text-[11px] font-bold text-emerald-700">Price dropped!</p>
                                        <p className="text-[11px] text-ink-soft">₹12,499 → ₹10,999</p>
                                    </motion.div>
                                    <button
                                        data-testid="deals-view-deal-button"
                                        className="rounded-full bg-accent px-4 py-2 text-xs font-bold text-white transition-all duration-300 hover:bg-accent-deep active:scale-95"
                                    >
                                        View Deal
                                    </button>
                                </div>
                                <svg viewBox="0 0 280 90" className="mt-4 w-full" fill="none">
                                    {[20, 40, 60, 80].map((y) => (
                                        <line key={y} x1="0" x2="280" y1={y} y2={y} stroke="#1e2a5e" strokeOpacity="0.06" />
                                    ))}
                                    <motion.path
                                        d="M6 16 L38 24 L70 34 L102 42 L134 40 L166 52 L198 60 L230 62 L262 72"
                                        stroke="#f28c1e"
                                        strokeWidth="3"
                                        strokeLinecap="round"
                                        initial={{ pathLength: 0 }}
                                        whileInView={{ pathLength: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 1.8, ease: "easeInOut", delay: 0.4 }}
                                    />
                                    {[
                                        [6, 16], [38, 24], [70, 34], [102, 42], [134, 40], [166, 52], [198, 60], [230, 62], [262, 72],
                                    ].map(([x, y], i) => (
                                        <motion.circle
                                            key={x}
                                            cx={x}
                                            cy={y}
                                            r="3.5"
                                            fill="#fff"
                                            stroke="#f28c1e"
                                            strokeWidth="2.5"
                                            initial={{ opacity: 0, scale: 0 }}
                                            whileInView={{ opacity: 1, scale: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: 0.4 + (i + 1) * 0.18 }}
                                        />
                                    ))}
                                </svg>
                                <div className="mt-1 flex justify-between text-[11px] font-medium text-ink-soft">
                                    <span>7 days ago</span>
                                    <span>Today</span>
                                </div>
                            </motion.div>
                        </Reveal>

                        {/* price alert card — bottom center overlapping */}
                        <Reveal delay={0.35} y={40} className="absolute bottom-0 left-[18%] z-10 w-52 sm:left-[20%] sm:w-56">
                            <motion.div
                                className="rounded-3xl bg-white p-5 text-center shadow-lift"
                                whileHover={reduceMotion ? undefined : { y: -5, scale: 1.03 }}
                                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            >
                                <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                                    <motion.span
                                        animate={reduceMotion ? undefined : { rotate: [0, -15, 15, -10, 0] }}
                                        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
                                    >
                                        <BellRing size={22} />
                                    </motion.span>
                                    {/* ping dot */}
                                    <motion.span
                                        className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-accent"
                                        animate={reduceMotion ? undefined : { scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                                    />
                                </span>
                                <p className="mt-3 font-display text-sm font-bold text-ink">Price Alert</p>
                                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                                    The flight price for your Udaipur trip has dropped by 18%.
                                </p>
                                <button
                                    data-testid="deals-view-options-button"
                                    className="mt-4 w-full rounded-full bg-accent py-2.5 text-xs font-bold text-white transition-all duration-300 hover:bg-accent-deep active:scale-95"
                                >
                                    View Options
                                </button>
                            </motion.div>
                        </Reveal>
                    </div>

                    {/* copy */}
                    <div className="order-1 lg:order-2">
                        <Reveal>
                            <Eyebrow icon={Eye}>Price Tracking</Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink md:text-6xl">
                                Get the Best Deals, Always
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
                                Prices change, and so do opportunities.{" "}
                                <span className="font-bold text-ink">GHUMZO</span> tracks airfare, hotels and
                                packages in real time, so you always get the{" "}
                                <span className="font-bold text-ink">best available deals</span>. Set your budget,
                                get alerts, and book at the right time.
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
