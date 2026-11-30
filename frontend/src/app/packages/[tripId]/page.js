"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  RefreshCw,
  ArrowRight,
  Info,
} from "lucide-react";
import Logo from "../../../components/Logo";
import VoiceButton from "../../../components/planner/VoiceButton";
import { computePackagePricing } from "../../../lib/packages/builder";
import { getTripByIdOrActive, saveTripSelections } from "../../../lib/storage";

export default function PackagesPage({ params }) {
  const { tripId } = use(params);
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [packages, setPackages] = useState([]);
  const [searchResults, setSearchResults] = useState(null);
  const [expandedPackId, setExpandedPackId] = useState("smart-balanced");
  const [customNote, setCustomNote] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadedTrip = getTripByIdOrActive(tripId) || {
      id: tripId || "demo-manali",
      destinationId: "manali",
      destination: "Manali",
      startingCity: "Delhi",
      days: 5,
      travellers: 4,
      totalBudget: 30000,
    };
    setTrip(loadedTrip);

    Promise.all([
      fetch("/api/packages/build", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: loadedTrip.startingCity || "Delhi",
          destinationId: loadedTrip.destinationId || "manali",
          days: loadedTrip.days || 5,
          travellers: loadedTrip.travellers || 4,
          budget: loadedTrip.totalBudget || 30000,
        }),
      }).then((r) => r.json()),
      fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: loadedTrip.startingCity || "Delhi",
          destinationId: loadedTrip.destinationId || "manali",
          days: loadedTrip.days || 5,
          travellers: loadedTrip.travellers || 4,
        }),
      }).then((r) => r.json()),
    ])
      .then(([pkgData, srchData]) => {
        setPackages(pkgData.packages || []);
        setSearchResults(srchData.results || {});
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [tripId]);

  const updatePackComponents = (packId, updater, note) => {
    setPackages((prev) =>
      prev.map((p) => {
        if (p.id !== packId) return p;
        const nextComponents = updater(p.components);
        const nextPricing = computePackagePricing(nextComponents, trip?.travellers || 4);
        return {
          ...p,
          components: nextComponents,
          pricing: nextPricing,
          withinBudget: trip?.totalBudget
            ? nextPricing.totalAmount <= trip.totalBudget
            : true,
        };
      })
    );
    if (note) setCustomNote(note);
  };

  const handleVoiceCustomise = (rawText) => {
    const lower = rawText.toLowerCase();
    const targetId = expandedPackId || "smart-balanced";

    if (/cheaper flight|budget transport|bus|train/i.test(lower)) {
      const pool = [
        ...(searchResults?.buses || []),
        ...(searchResults?.trains || []),
        ...(searchResults?.flights || []),
      ].sort((a, b) => a.price.totalAmount - b.price.totalAmount);
      if (pool[0]) {
        updatePackComponents(
          targetId,
          (c) => ({ ...c, transport: pool[0] }),
          `Switched transport to ${pool[0].title} while keeping your stay.`
        );
      }
      return;
    }

    if (/premium hotel|better hotel|upgrade stay/i.test(lower)) {
      const pool = [...(searchResults?.hotels || [])].sort(
        (a, b) => b.price.totalAmount - a.price.totalAmount
      );
      if (pool[0]) {
        updatePackComponents(
          targetId,
          (c) => ({ ...c, stay: pool[0] }),
          `Upgraded stay to ${pool[0].title}.`
        );
      }
      return;
    }

    if (/budget stay|cheaper hotel|cheaper/i.test(lower)) {
      const pool = [...(searchResults?.hotels || [])].sort(
        (a, b) => a.price.totalAmount - b.price.totalAmount
      );
      if (pool[0]) {
        updatePackComponents(
          targetId,
          (c) => ({ ...c, stay: pool[0] }),
          `Switched stay to budget option: ${pool[0].title}.`
        );
      }
      return;
    }

    if (/remove.*activit|no activit|drop.*water/i.test(lower)) {
      updatePackComponents(
        targetId,
        (c) => ({ ...c, activities: [] }),
        "Removed optional activities and recalculated package total."
      );
      return;
    }

    setCustomNote(
      "Try saying: 'Keep the same hotel but choose a cheaper flight', 'Upgrade stay', or 'Remove activities'."
    );
  };

  const handleSelectPackage = (pack) => {
    if (!trip) return;
    saveTripSelections(trip.id, {
      packageId: pack.id,
      packageName: pack.name,
      transport: pack.components.transport,
      stay: pack.components.stay,
      cab: pack.components.cab,
      activities: pack.components.activities,
    });
    router.push(`/trip/${encodeURIComponent(trip.id)}`);
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full bg-sand px-3 py-1 text-[11px] font-bold text-ink sm:inline-flex">
              Ghumzo Trip Packages
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/results/${encodeURIComponent(trip?.id || tripId)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <ArrowLeft size={13} /> All Search Offers
            </Link>
            <Link
              href="/planner"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-accent"
            >
              Voice Planner
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-accent-deep">
            Three Personalised Combinations
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {trip?.destination} Trip Packages ({trip?.days} days · {trip?.travellers} travellers)
          </h1>
          <p className="mt-1 text-xs text-ink-soft">
            Assembled by Ghumzo from individual provider offers. Speak or type below to swap
            flights, stays, or activities in the highlighted package.
          </p>

          <div className="mt-4">
            <VoiceButton lang="en-IN" compact onSubmitText={handleVoiceCustomise} />
          </div>

          {customNote && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900">
              <Sparkles size={14} className="text-emerald-600" /> {customNote}
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-8 rounded-3xl bg-white p-8 text-center text-sm font-semibold text-ink-soft">
            Building Budget Explorer, Smart Balanced, and Comfort Plus packages...
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {packages.map((pack) => {
              const isExpanded = expandedPackId === pack.id;
              return (
                <div
                  key={pack.id}
                  onClick={() => setExpandedPackId(pack.id)}
                  className={`flex cursor-pointer flex-col justify-between rounded-3xl border bg-white p-5 shadow-sm transition ${
                    isExpanded
                      ? "border-accent ring-2 ring-accent/20"
                      : "border-ink/10 hover:border-ink/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                          pack.id === "smart-balanced"
                            ? "bg-accent text-white"
                            : "bg-sand text-ink"
                        }`}
                      >
                        {pack.badge}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          pack.withinBudget ? "text-emerald-700" : "text-amber-700"
                        }`}
                      >
                        {pack.withinBudget ? "Within target budget" : "Above target budget"}
                      </span>
                    </div>

                    <h2 className="mt-3 font-display text-xl font-extrabold text-ink">
                      {pack.name}
                    </h2>
                    <p className="mt-1 text-xs text-ink-soft">{pack.description}</p>

                    <div className="mt-4 rounded-2xl bg-cream p-3.5">
                      <p className="font-display text-2xl font-extrabold text-ink">
                        ₹{pack.pricing.totalAmount.toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs font-semibold text-accent-deep">
                        ₹{pack.pricing.perPersonAmount.toLocaleString("en-IN")} per person ·{" "}
                        {trip?.travellers} travellers
                      </p>
                    </div>

                    {/* Component breakdown */}
                    <div className="mt-4 space-y-2.5 text-xs">
                      {pack.components.transport && (
                        <div className="rounded-xl border border-ink/5 bg-cream/50 p-2.5">
                          <div className="flex justify-between font-bold text-ink">
                            <span>Transport</span>
                            <span>
                              ₹{pack.components.transport.price.totalAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <p className="mt-0.5 text-ink-soft">
                            {pack.components.transport.title} ({pack.components.transport.provider})
                          </p>
                        </div>
                      )}

                      {pack.components.stay && (
                        <div className="rounded-xl border border-ink/5 bg-cream/50 p-2.5">
                          <div className="flex justify-between font-bold text-ink">
                            <span>Stay</span>
                            <span>
                              ₹{pack.components.stay.price.totalAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <p className="mt-0.5 text-ink-soft">
                            {pack.components.stay.title} · {pack.components.stay.mealPlan} (
                            {pack.components.stay.provider})
                          </p>
                        </div>
                      )}

                      {pack.components.cab && (
                        <div className="rounded-xl border border-ink/5 bg-cream/50 p-2.5">
                          <div className="flex justify-between font-bold text-ink">
                            <span>Local Transfers</span>
                            <span>
                              ₹{pack.components.cab.price.totalAmount.toLocaleString("en-IN")}
                            </span>
                          </div>
                          <p className="mt-0.5 text-ink-soft">{pack.components.cab.title}</p>
                        </div>
                      )}

                      <div className="rounded-xl border border-ink/5 bg-cream/50 p-2.5">
                        <div className="flex justify-between font-bold text-ink">
                          <span>Activities ({pack.components.activities?.length || 0})</span>
                          <span>
                            ₹
                            {pack.pricing.breakdown.activities.toLocaleString("en-IN")}
                          </span>
                        </div>
                        <p className="mt-0.5 text-ink-soft">
                          {pack.components.activities?.length
                            ? pack.components.activities.map((a) => a.title).join(", ")
                            : "No activities selected"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 space-y-2 border-t border-ink/5 pt-4">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPackage(pack);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent"
                    >
                      <CheckCircle2 size={14} /> Select & Open Trip Dashboard{" "}
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-white p-4 text-xs text-ink-soft">
          <Info size={16} className="mt-0.5 shrink-0 text-ink" />
          <p>
            <span className="font-bold text-ink">Flexible Trip Packages: </span>
            Each Ghumzo pack combines individual transport, stay, cab, and activity options
            that you can swap anytime. Bookings are completed directly with each provider.
          </p>
        </div>
      </main>
    </div>
  );
}
