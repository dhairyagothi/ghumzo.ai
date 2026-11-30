"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Package,
  Search,
  Info,
} from "lucide-react";
import Logo from "../../../components/Logo";
import TripSummary from "../../../components/planner/TripSummary";
import Itinerary from "../../../components/planner/Itinerary";
import BudgetBreakdown from "../../../components/planner/BudgetBreakdown";
import {
  getTripByIdOrActive,
  loadTripBookings,
  loadTripSelections,
  saveTripBooking,
  saveTripToList,
} from "../../../lib/storage";
import { generateTripPlan } from "../../../lib/plannerEngine";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "itinerary", label: "Itinerary" },
  { id: "selections", label: "My Selections" },
  { id: "bookings", label: "Bookings" },
  { id: "budget", label: "Budget" },
];

export default function TripDashboardPage({ params }) {
  const { tripId } = use(params);
  const [trip, setTrip] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [selections, setSelections] = useState({});
  const [bookings, setBookings] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const loaded =
      getTripByIdOrActive(tripId) ||
      generateTripPlan({
        id: tripId,
        destinationId: "manali",
        startingCity: "Delhi",
        days: 5,
        travellers: 4,
        budget: 30000,
        budgetType: "total",
      });

    setTrip(loaded);
    setSelections(loadTripSelections(loaded.id) || {});
    setBookings(loadTripBookings(loaded.id) || []);
  }, [tripId]);

  const handleBookSelection = async (offer) => {
    if (!offer || !trip) return;
    const res = await fetch("/api/bookings/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offer, tripId: trip.id }),
    });
    const record = await res.json();
    const updated = saveTripBooking(trip.id, record);
    setBookings(updated);
    setActiveTab("bookings");
  };

  if (!trip) return null;

  const selectedItems = [
    selections.transport,
    selections.stay,
    selections.cab,
    ...(selections.activities || []),
  ].filter(Boolean);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full bg-sand px-3 py-1 text-[11px] font-bold text-ink sm:inline-flex">
              Trip Dashboard
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/planner"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <ArrowLeft size={13} /> Voice Chat
            </Link>
            <Link
              href={`/results/${encodeURIComponent(trip.id)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <Search size={13} /> Search Offers
            </Link>
            <Link
              href={`/packages/${encodeURIComponent(trip.id)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-white hover:bg-accent-deep"
            >
              <Package size={13} /> 3 Packages
            </Link>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="mx-auto flex max-w-7xl flex-wrap gap-1 border-t border-ink/5 px-4 py-2 lg:px-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activeTab === t.id
                  ? "bg-ink text-white"
                  : "text-ink-soft hover:bg-cream hover:text-ink"
              }`}
            >
              {t.label}
              {t.id === "bookings" && bookings.length > 0 && ` (${bookings.length})`}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-8">
        {activeTab === "overview" && (
          <>
            <TripSummary
              trip={trip}
              isSaved={saved}
              onSaveTrip={() => {
                saveTripToList(trip);
                setSaved(true);
              }}
            />
            <BudgetBreakdown trip={trip} />
          </>
        )}

        {activeTab === "itinerary" && <Itinerary trip={trip} />}

        {activeTab === "budget" && <BudgetBreakdown trip={trip} />}

        {activeTab === "selections" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">
                  My Selected Offers{" "}
                  {selections.packageName ? `(${selections.packageName})` : ""}
                </h2>
                <p className="text-xs text-ink-soft">
                  Review your chosen transport, stay, cab, and activities before proceeding to
                  provider booking.
                </p>
              </div>
              <Link
                href={`/packages/${encodeURIComponent(trip.id)}`}
                className="rounded-full bg-sand px-4 py-1.5 text-xs font-bold text-ink hover:bg-peach"
              >
                Change Package
              </Link>
            </div>

            {selectedItems.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-ink/20 p-8 text-center text-sm text-ink-soft">
                No offers selected yet. Visit{" "}
                <Link
                  href={`/packages/${encodeURIComponent(trip.id)}`}
                  className="font-bold text-accent-deep underline"
                >
                  3 Packages
                </Link>{" "}
                or{" "}
                <Link
                  href={`/results/${encodeURIComponent(trip.id)}`}
                  className="font-bold text-accent-deep underline"
                >
                  Search Offers
                </Link>{" "}
                to pick your transport and stay.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream/60 p-4"
                  >
                    <div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase text-accent-deep">
                        {item.category} · {item.provider}
                      </span>
                      <h3 className="mt-1 font-display text-base font-bold text-ink">
                        {item.title}
                      </h3>
                      <p className="text-xs text-ink-soft">
                        ₹{item.price.totalAmount.toLocaleString("en-IN")} total (₹
                        {item.price.perPersonAmount.toLocaleString("en-IN")}/person)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookSelection(item)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-white hover:bg-accent-deep"
                    >
                      {item.bookingMode === "redirect"
                        ? "Proceed to Provider"
                        : "Request Booking"}{" "}
                      <ExternalLink size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "bookings" && (
          <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
            <h2 className="font-display text-xl font-extrabold text-ink">
              Booking Status & Redirects
            </h2>
            <p className="mt-1 text-xs text-ink-soft">
              Ghumzo only marks a booking confirmed when an authorised provider returns a
              confirmation.
            </p>

            {bookings.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-ink/20 p-8 text-center text-sm text-ink-soft">
                No booking redirects or enquiries yet. Select an offer in &ldquo;My
                Selections&rdquo; or &ldquo;Search Offers&rdquo; to begin.
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.bookingId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream/70 p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="text-emerald-600" />
                        <span className="font-mono text-xs font-bold text-ink">
                          {b.bookingId}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          {b.status.replace("_", " ")}
                        </span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-ink">
                        {b.title}
                      </h3>
                      <p className="text-xs text-ink-soft">
                        {b.provider} · ₹{Number(b.amount).toLocaleString("en-IN")} ·{" "}
                        {b.notice}
                      </p>
                    </div>
                    {b.redirectUrl && (
                      <a
                        href={b.redirectUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-accent"
                      >
                        Open Provider <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-5 flex items-start gap-2 rounded-2xl bg-cream p-3.5 text-xs text-ink-soft">
              <Info size={15} className="mt-0.5 shrink-0 text-ink" />
              <span>
                Final payment and booking confirmations are handled directly by each travel
                provider.
              </span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
