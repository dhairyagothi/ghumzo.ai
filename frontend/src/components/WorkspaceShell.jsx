import Link from "next/link";

export default function WorkspaceShell({ area = "Dashboard", children }) {
    const links = area === "Admin" ? ["/admin", "/admin/enquiries", "/admin/customers", "/admin/trips", "/admin/settings"] : ["/dashboard", "/dashboard/trips", "/dashboard/requests", "/dashboard/itineraries", "/dashboard/profile"];
    return <div className="min-h-screen bg-cream text-ink"><aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-ink/10 bg-white p-6 md:block"><Link href="/" className="font-display text-2xl font-extrabold">GHUMZO</Link><p className="mt-1 text-xs font-bold uppercase tracking-widest text-accent">{area}</p><nav className="mt-10 space-y-2">{links.map((href) => <Link key={href} href={href} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-sand hover:text-ink">{href.split("/").filter(Boolean).pop().replaceAll("-", " ") || "Overview"}</Link>)}</nav></aside><main className="min-h-screen px-5 py-10 md:ml-64 md:px-10">{children}</main></div>;
}
