import Link from "next/link";
import { ArrowRight, Compass, Map, Sparkles } from "lucide-react";

export default function PlaceholderPage({ eyebrow = "GHUMZO", title, description, links = [] }) {
    return (
        <main className="min-h-screen bg-cream px-5 pb-20 pt-32 text-ink lg:px-8">
            <div className="mx-auto max-w-5xl">
                <div className="max-w-2xl">
                    <span className="inline-flex items-center gap-2 rounded-full bg-peach/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em]">
                        <Sparkles size={15} className="text-accent" /> {eyebrow}
                    </span>
                    <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-7xl">{title}</h1>
                    <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft md:text-lg">{description}</p>
                </div>
                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {(links.length ? links : [{ label: "Plan a trip", href: "/plan-your-trip" }, { label: "Explore destinations", href: "/explore" }, { label: "Back to home", href: "/" }]).map((link) => (
                        <Link key={link.href} href={link.href} className="group rounded-3xl border border-ink/10 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent/15 text-accent"><Compass size={20} /></span>
                            <p className="mt-5 font-display text-xl font-bold">{link.label}</p>
                            <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-accent">Open page <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
                        </Link>
                    ))}
                </div>
                <div className="mt-12 rounded-3xl border border-dashed border-accent/40 bg-sand/60 p-6 text-sm text-ink-soft">
                    <Map className="mb-3 text-accent" size={22} />
                    This is a placeholder route ready for its full Ghumzo experience.
                </div>
            </div>
        </main>
    );
}
