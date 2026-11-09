export default function Logo({ light = false }) {
    return (
        <a href="/" data-testid="logo-link" className="group flex items-center gap-2.5">
            <picture className="block h-11 w-11 shrink-0 overflow-hidden rounded-2xl bg-white shadow-soft transition-transform duration-300 group-hover:-rotate-6">
                <source srcSet="/ghumzo.svg" type="image/svg+xml" />
                <img src="/ghumzo.png" alt="" className="h-full w-full object-contain" />
            </picture>
            <span className={`font-display text-[26px] font-extrabold tracking-tight ${light ? "text-cream" : "text-ink"}`}>
                GHUMZO
            </span>
        </a>
    );
}
