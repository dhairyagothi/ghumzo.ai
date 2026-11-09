"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Rocket, CalendarCheck, ShieldCheck, Wallet, UserCheck, Sparkles, Plane, BedDouble, Bus, Star, Check, Camera } from "lucide-react";
import { IMG } from "../Lib/image";
import { Reveal, Eyebrow, CheckItem, EASE } from "./bits";

const rows = [
    { icon: Plane, label: "Flight" },
    { icon: BedDouble, label: "Hotel" },
    { icon: Bus, label: "Local Transport" },
    { icon: Star, label: "Activities" },
];

const floating = [
    { icon: Plane, title: "Bhopal → Udaipur", sub: "Indigo • 6h 20m" },
    { icon: BedDouble, title: "Hotel Lake View", sub: "3 Nights • ₹4,200/night" },
    { icon: Camera, title: "City Palace & Lake Pichola", sub: "Guided Tour • 2 Tickets" },
];

const checks = [
    { icon: CalendarCheck, title: "Real-time availability & instant confirmation" },
    { icon: ShieldCheck, title: "Trusted partners with secure payments" },
    { icon: Wallet, title: "Multiple options for every budget" },
    { icon: UserCheck, title: "All bookings in one place" },
];

export default function Booking() {
    const reduceMotion = Boolean(useReducedMotion());

    return (
        <section className="relative overflow-hidden bg-sand py-20 md:py-28" data-testid="booking-section">
            {/* Animated background blobs */}
            <motion.div
                className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-peach/60 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, 20, 0], y: [0, -15, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
                className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-peach/50 blur-3xl"
                animate={reduceMotion ? undefined : { x: [0, -18, 0], y: [0, 12, 0] }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
            />

            <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
                <div className="grid items-center gap-16 lg:grid-cols-2">
                    <div>
                        <Reveal>
                            <Eyebrow icon={Rocket}>Automated Booking</Eyebrow>
                        </Reveal>
                        <Reveal delay={0.08}>
                            <h2 className="mt-5 font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-ink md:text-6xl">
                                From Plan to Confirmation
                            </h2>
                        </Reveal>
                        <Reveal delay={0.16}>
                            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-ink-soft md:text-base">
                                No more manual bookings or endless tabs.{" "}
                                <span className="font-bold text-ink">GHUMZO</span> handles the entire booking
                                process — from flights and hotels to local transport and activities — with verified
                                partners and <span className="font-bold text-ink">real-time availability</span>.
                            </p>
                        </Reveal>
                        <div className="mt-8 space-y-4">
                            {checks.map((c, i) => (
                                <CheckItem key={c.title} {...c} delay={0.2 + i * 0.06} />
                            ))}
                        </div>
                    </div>

                    {/* composition */}
                    <div className="relative mx-auto w-full max-w-xl pb-10 pt-14 lg:max-w-none lg:pb-16 lg:pt-16">
                        {/* floating confirmation cards — top right */}
                        <div className="absolute right-0 top-0 hidden w-[50%] space-y-2.5 sm:block lg:w-[46%]">
                            {floating.map((f, i) => (
                                <Reveal key={f.title} delay={0.4 + i * 0.15} x={40}>
                                    <motion.div
                                        className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-lift"
                                        style={{ marginLeft: i % 2 ? "1rem" : 0 }}
                                        data-testid={`booking-card-${i}`}
                                        whileHover={reduceMotion ? undefined : { y: -4, scale: 1.02 }}
                                        transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                    >
                                        <motion.span
                                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-ink text-cream"
                                            animate={reduceMotion ? undefined : { rotate: [0, -6, 6, 0] }}
                                            transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.6 }}
                                        >
                                            <f.icon size={15} />
                                        </motion.span>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-[12px] font-bold text-ink">{f.title}</p>
                                            <p className="text-[10px] text-ink-soft">{f.sub}</p>
                                        </div>
                                        <motion.span
                                            className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-600"
                                            initial={{ scale: 0, opacity: 0 }}
                                            whileInView={{ scale: 1, opacity: 1 }}
                                            viewport={{ once: true }}
                                            transition={{ delay: 0.8 + i * 0.2, type: "spring", stiffness: 400 }}
                                        >
                                            Confirmed
                                        </motion.span>
                                    </motion.div>
                                </Reveal>
                            ))}
                        </div>

                        {/* main image — rotated, center-right */}
                        <Reveal delay={0.15} y={40}>
                            <motion.div
                                className="relative ml-auto w-[72%] rotate-3 rounded-[28px] bg-white p-3 shadow-lift"
                                whileHover={reduceMotion ? undefined : { rotate: 1, scale: 1.02 }}
                                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                            >
                                <img src={IMG.udaipur} alt="Udaipur City Palace" className="h-56 w-full rounded-3xl object-cover md:h-72" />
                                {/* shimmer overlay on image */}
                                <motion.div
                                    className="pointer-events-none absolute inset-3 rounded-3xl"
                                    animate={reduceMotion ? undefined : {
                                        background: [
                                            "linear-gradient(120deg, transparent 0%, rgba(255,255,255,0) 100%)",
                                            "linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.18) 50%, transparent 70%)",
                                            "linear-gradient(120deg, transparent 0%, rgba(255,255,255,0) 100%)",
                                        ]
                                    }}
                                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                                />
                            </motion.div>
                        </Reveal>

                        {/* booking progress card — bottom left overlapping image */}
                        <Reveal delay={0.3} y={40} className="absolute bottom-0 left-0 w-[60%] sm:w-[55%]">
                            <div className="rounded-3xl bg-white p-4 shadow-lift md:p-5">
                                <p className="flex items-center gap-2 font-display text-sm font-bold text-ink">
                                    <motion.span
                                        animate={reduceMotion ? undefined : { rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    >
                                        <Sparkles size={15} className="text-accent" />
                                    </motion.span>
                                    Booking in Progress…
                                </p>
                                <div className="mt-3.5 space-y-3">
                                    {rows.map((r, i) => (
                                        <div key={r.label} className="flex items-center gap-3">
                                            <r.icon size={16} className="text-accent" strokeWidth={2.2} />
                                            <span className="flex-1 text-sm font-semibold text-ink">{r.label}</span>
                                            <motion.span
                                                initial={{ opacity: 0, x: 8 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: 0.7 + i * 0.45, duration: 0.4, ease: EASE }}
                                                className="flex items-center gap-1 text-xs font-bold text-emerald-600"
                                            >
                                                Confirmed <Check size={13} strokeWidth={3} />
                                            </motion.span>
                                        </div>
                                    ))}
                                </div>
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: 2.6, duration: 0.5 }}
                                    className="mt-4 flex items-center gap-3 rounded-2xl bg-emerald-50 p-3"
                                >
                                    <motion.span
                                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
                                        animate={reduceMotion ? undefined : { scale: [1, 1.15, 1] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: 3 }}
                                    >
                                        <Check size={13} strokeWidth={3} />
                                    </motion.span>
                                    <p className="text-xs leading-snug">
                                        <span className="font-bold text-ink">Your complete trip is booked!</span>
                                        <br />
                                        <span className="text-ink-soft">Check your email for confirmation details.</span>
                                    </p>
                                </motion.div>
                            </div>
                        </Reveal>
                    </div>
                </div>

                <Reveal delay={0.2}>
                    <p className="mt-20 text-right font-hand text-3xl text-ink md:text-4xl">
                        Less work.{" "}
                        <span className="relative inline-block text-accent">
                            More travel.
                            <svg viewBox="0 0 120 8" className="absolute -bottom-1 left-0 w-full" fill="none" preserveAspectRatio="none">
                                <motion.path
                                    d="M3 6 C 40 1, 80 7, 117 3"
                                    stroke="#f28c1e"
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0, opacity: 0 }}
                                    whileInView={{ pathLength: 1, opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
                                />
                            </svg>
                        </span>
                    </p>
                </Reveal>
            </div>
        </section>
    );
}
