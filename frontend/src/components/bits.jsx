"use client";

import { motion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export function Reveal({ children, delay = 0, className = "", y = 28 }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.7, delay, ease: EASE }}
        >
            {children}
        </motion.div>
    );
}

export function Eyebrow({ icon: Icon, children, plain = false }) {
    if (plain)
        return (
            <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-accent">
                {children}
            </span>
        );
    return (
        <span className="inline-flex items-center gap-2 rounded-full bg-peach/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ink">
            {Icon && <Icon size={15} className="text-accent" />}
            {children}
        </span>
    );
}

export function CheckItem({ icon: Icon, title, sub, delay = 0 }) {
    return (
        <Reveal delay={delay} className="flex items-start gap-3.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Icon size={17} strokeWidth={2.2} />
            </span>
            <p className="text-[15px] leading-snug">
                <span className="font-semibold text-ink">{title}</span>
                {sub && <span className="text-ink-soft"> {sub}</span>}
            </p>
        </Reveal>
    );
}

export function Scribble({ className = "", delay = 0.5 }) {
    return (
        <svg
            viewBox="0 0 220 14"
            fill="none"
            preserveAspectRatio="none"
            className={`pointer-events-none absolute -bottom-2 left-0 h-3 w-full ${className}`}
        >
            <motion.path
                d="M4 10 C 50 2, 90 12, 130 6 S 200 4, 216 8"
                stroke="#f28c1e"
                strokeWidth="5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay }}
            />
        </svg>
    );
}
