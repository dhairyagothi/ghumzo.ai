"use client";

import { Instagram, Youtube, Twitter, Linkedin, Mail, ArrowRight } from "lucide-react";
import Logo from "./Logo";
import { Reveal } from "./bits";

const columns = [
    { title: "Quick Links", links: [{ label: "Home", href: "/" }, { label: "How it works", href: "/how-it-works" }, { label: "Packages", href: "/packages" }, { label: "Plan your trip", href: "/plan-your-trip" }] },
    { title: "Explore", links: [{ label: "Destinations", href: "/explore" }, { label: "Travel Guides", href: "/explore" }, { label: "About Us", href: "/about" }, { label: "Contact", href: "/contact" }] },
    { title: "Support", links: [{ label: "FAQs", href: "/faqs" }, { label: "Services", href: "/services" }, { label: "Terms of Service", href: "/terms" }, { label: "Privacy Policy", href: "/privacy-policy" }] },
];

const socials = [
    { icon: Instagram, label: "Instagram" },
    { icon: Youtube, label: "YouTube" },
    { icon: Twitter, label: "X" },
    { icon: Linkedin, label: "LinkedIn" },
];

export default function Footer() {
    return (
        <footer className="border-t border-ink/5 bg-cream" data-testid="footer">
            <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
                <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr_1.4fr]">
                    <Reveal>
                        <div>
                            <Logo />
                            <p className="mt-4 font-display text-lg font-bold text-ink">
                                Smarter Travel. Better Plans.
                            </p>
                            <div className="mt-6 flex gap-2.5">
                                {socials.map((s) => (
                                    <a
                                        key={s.label}
                                        href="#"
                                        aria-label={s.label}
                                        data-testid={`social-${s.label.toLowerCase()}`}
                                        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink shadow-soft transition-all duration-300 hover:-translate-y-1 hover:bg-accent hover:text-white"
                                    >
                                        <s.icon size={17} />
                                    </a>
                                ))}
                            </div>
                        </div>
                    </Reveal>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        {columns.map((col, ci) => (
                            <Reveal key={col.title} delay={ci * 0.08}>
                                <p className="font-display text-base font-bold text-ink">{col.title}</p>
                                <ul className="mt-4 space-y-2.5">
                                    {col.links.map((l) => (
                                        <li key={l.label}>
                                            <a
                                                href={l.href}
                                                className="text-sm text-ink-soft transition-colors duration-200 hover:text-accent"
                                            >
                                                {l.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </Reveal>
                        ))}
                    </div>

                    <Reveal delay={0.15}>
                        <div className="rounded-[26px] border border-ink/5 bg-white p-6 shadow-soft">
                            <div className="flex items-start gap-3.5">
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent">
                                    <Mail size={20} />
                                </span>
                                <div>
                                    <p className="font-display text-base font-bold text-ink">Subscribe to our Newsletter</p>
                                    <p className="mt-1 text-xs text-ink-soft">Get the latest travel tips and updates.</p>
                                </div>
                            </div>
                            <form
                                onSubmit={(e) => e.preventDefault()}
                                className="mt-5 flex items-center gap-2 rounded-full bg-cream p-1.5 pl-4 ring-1 ring-ink/5"
                                data-testid="newsletter-form"
                            >
                                <input
                                    data-testid="newsletter-input"
                                    type="email"
                                    placeholder="Enter your email address"
                                    className="w-full bg-transparent text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    data-testid="newsletter-button"
                                    aria-label="Subscribe"
                                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-all duration-300 hover:bg-accent-deep active:scale-90"
                                >
                                    <ArrowRight size={17} />
                                </button>
                            </form>
                        </div>
                    </Reveal>
                </div>

                <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-ink/5 pt-7 text-sm text-ink-soft sm:flex-row">
                    <p>© 2026 GHUMZO. All rights reserved.</p>
                    <p>Made with ❤️ in Bharat</p>
                    <p className="font-display font-bold tracking-wide text-ink">
                        Plan <span className="text-accent">•</span> Explore <span className="text-accent">•</span> Travel
                    </p>
                </div>
            </div>
        </footer>
    );
}
