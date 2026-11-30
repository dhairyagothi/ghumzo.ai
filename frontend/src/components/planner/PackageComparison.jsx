"use client";

import { AlertTriangle, CheckCircle2, ExternalLink, Hotel, IndianRupee, Plane, Utensils, Wallet } from "lucide-react";

function money(value) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

export default function PackageComparison({ trip }) {
  if (!trip) return null;
  const budget = Number(trip.totalBudget || 0);
  const packages = [
    { name: "Budget Explorer", tone: "bg-emerald-50", note: "Economical transport, simple stays and mostly free sightseeing.", total: Math.round(budget * 0.92), tags: ["Economy bus", "Budget stay", "Low-cost experiences"] },
    { name: "Smart Balanced", tone: "bg-sand/60", note: "A comfort-led mix with one paid adventure and practical transfers.", total: Math.round(budget * 1.14), tags: ["Compare Volvo", "Better stay", "One adventure day"] },
    { name: "Comfort Plus", tone: "bg-blue-50", note: "More comfortable transport, stronger stay options and flexible local cabs.", total: Math.round(budget * 1.42), tags: ["Comfort transport", "Higher-rated stay", "Private transfers"] },
  ];
  const selected = packages[1];
  const overBudget = selected.total > budget;

  return <section className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-accent">Illustrative demo estimates</p><h3 className="mt-1 font-display text-xl font-extrabold text-ink">Choose your trip package</h3><p className="mt-1 text-xs text-ink-soft">The customer chooses each service. Availability and final prices must be revalidated with providers.</p></div>
      <div className="rounded-2xl bg-cream px-3 py-2 text-right"><p className="text-[10px] font-extrabold uppercase tracking-wider text-ink-soft">Requested budget</p><p className="font-display text-lg font-extrabold text-ink">{money(budget)}</p></div>
    </div>
    {overBudget && <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900"><AlertTriangle size={16} className="mt-0.5 shrink-0" /><span><strong>Budget is tight.</strong> The balanced example is {money(selected.total - budget)} above the requested group budget. Ghumzo can compare cheaper buses, stays or activities; you decide what to change.</span></div>}
    <div className="mt-4 grid gap-3 lg:grid-cols-3">{packages.map((item) => <div key={item.name} className={`rounded-2xl border p-4 ${item.name === selected.name ? "border-accent ring-2 ring-accent/15" : "border-ink/10"} ${item.tone}`}><div className="flex items-start justify-between gap-2"><div><h4 className="font-display text-base font-extrabold text-ink">{item.name}</h4><p className="mt-1 text-xs leading-5 text-ink-soft">{item.note}</p></div>{item.name === selected.name && <span className="rounded-full bg-accent px-2 py-1 text-[10px] font-extrabold text-white">Suggested</span>}</div><p className="mt-4 font-display text-2xl font-extrabold text-ink">{money(item.total)}</p><p className="text-[11px] text-ink-soft">illustrative total for {trip.travellers} travellers</p><div className="mt-3 space-y-1.5">{item.tags.map((tag) => <p key={tag} className="flex items-center gap-1.5 text-xs font-semibold text-ink"><CheckCircle2 size={13} className="text-emerald-600" />{tag}</p>)}</div><button type="button" className={`mt-4 w-full rounded-full px-3 py-2 text-xs font-extrabold ${item.name === selected.name ? "bg-accent text-white" : "bg-white text-ink"}`}>Review package</button></div>)}</div>
    <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Status icon={Plane} label="Transport" value="Not booked" /><Status icon={Hotel} label="Accommodation" value="Awaiting selection" /><Status icon={Utensils} label="Food" value="Your choices pending" /><Status icon={Wallet} label="Budget" value="Recalculates after choices" /></div>
    <div className="mt-4 flex items-center gap-2 border-t border-ink/10 pt-4 text-xs text-ink-soft"><IndianRupee size={15} className="text-accent" /> Provider links and booking confirmation appear only after a real offer is selected. <ExternalLink size={13} /></div>
  </section>;
}

function Status({ icon: Icon, label, value }) {
  return <div className="rounded-2xl bg-cream p-3"><div className="flex items-center gap-1.5 text-xs font-bold text-ink-soft"><Icon size={14} className="text-accent" />{label}</div><p className="mt-1 text-xs font-extrabold text-ink">{value}</p></div>;
}
