"use client";

import { useEffect, useState } from "react";
import { Heart, Menu, X, ChevronDown, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "./Logo";

const links = [
    { label: "Home", href: "/" },
    { label: "Plan Your Trip", href: "/plan-your-trip", chevron: true },
    { label: "Explore India", href: "/explore", chevron: true },
    { label: "Travel Guides", href: "/explore" },
    { label: "About Us", href: "/about" },
];

export default function Navbar() {
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-cream/85 shadow-soft backdrop-blur-xl" : "bg-transparent"
                }`}
        >
            <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 lg:px-8">
                <Logo />

                <div className="hidden items-center gap-8 lg:flex">
                    {links.map((l) => (
                        <a
                            key={l.label}
                            href={l.href}
                            className="group relative flex items-center gap-1 text-[15px] font-semibold text-ink transition-colors hover:text-accent"
                        >
                            {l.label}
                            {l.chevron && <ChevronDown size={15} className="transition-transform duration-300 group-hover:rotate-180" />}
                            <span className="absolute -bottom-1.5 left-0 h-[2.5px] w-0 rounded-full bg-accent transition-all duration-300 group-hover:w-full" />
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        data-testid="wishlist-button"
                        aria-label="Wishlist"
                        className="hidden h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/60 text-ink transition-all duration-300 hover:scale-105 hover:border-accent hover:text-accent sm:flex"
                    >
                        <Heart size={19} />
                    </button>
                    <a
                        href="/plan-your-trip"
                        data-testid="nav-get-started-button"
                        className="group hidden items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-cream transition-all duration-300 hover:bg-accent hover:shadow-lift sm:flex"
                    >
                        Get Started
                        <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </a>
                    <button
                        data-testid="mobile-menu-button"
                        aria-label="Menu"
                        onClick={() => setOpen(!open)}
                        className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/70 text-ink lg:hidden"
                    >
                        {open ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden bg-cream/95 backdrop-blur-xl lg:hidden"
                    >
                        <div className="flex flex-col gap-1 px-5 pb-6 pt-2">
                            {links.map((l) => (
                                <a
                                    key={l.label}
                                    href={l.href}
                                    onClick={() => setOpen(false)}
                                    className="rounded-xl px-3 py-3 font-display text-lg font-bold text-ink transition-colors hover:bg-peach/50"
                                >
                                    {l.label}
                                </a>
                            ))}
                            <a
                                href="/plan-your-trip"
                                onClick={() => setOpen(false)}
                                className="mt-3 flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-cream"
                            >
                                Get Started <ArrowRight size={16} />
                            </a>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
