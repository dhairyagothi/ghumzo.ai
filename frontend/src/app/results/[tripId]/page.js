"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plane,
  Hotel,
  Train,
  Bus,
  Car,
  Compass,
  Package,
  SlidersHorizontal,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import Logo from "../../../components/Logo";
import OfferCard from "../../../components/search/OfferCard";
import {
  getTripByIdOrActive,
  loadTripSelections,
  saveTripBooking,
  saveTripSelections,
} from "../../../lib/storage";

const CATEGORIES = [
  { id: "overview", label: "Overview", icon: Compass },
  { id: "flights", label: "Flights", icon: Plane },
  { id: "hotels", label: "Hotels", icon: Hotel },
  { id: "trains", label: "Trains", icon: Train },
  { id: "buses", label: "Buses", icon: Bus },
  { id: "cabs", label: "Cabs", icon: Car },
  { id: "activities", label: "Activities", icon: Compass },
];

export default function ResultsPage({ params }) {
  const { tripId } = use(params);
  const [trip, setTrip] = useState(null);
  const [searchData, setSearchData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [sortBy, setSortBy] = useState("recommended");
  const [selections, setSelections] = useState({});
  const [compareList, setCompareList] = useState([]);
  const [bookingNotice, setBookingNotice] = useState(null);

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
    setSelections(loadTripSelections(loadedTrip.id) || {});

    fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        origin: loadedTrip.startingCity || "Delhi",
        destinationId: loadedTrip.destinationId || "manali",
        days: loadedTrip.days || 5,
        travellers: loadedTrip.travellers || 4,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setSearchData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [tripId]);

  const handleSelectOffer = (offer) => {
    if (!trip) return;
    const key =
      offer.category === "flight" || offer.category === "bus" || offer.category === "train"
        ? "transport"
        : offer.category === "hotel"
        ? "stay"
        : offer.category;
    const next = { ...selections, [key]: offer };
    setSelections(next);
    saveTripSelections(trip.id, next);
  };

  const handleToggleCompare = (offer) => {
    setCompareList((prev) =>
      prev.some((x) => x.id === offer.id)
        ? prev.filter((x) => x.id !== offer.id)
        : prev.length >= 3
        ? [...prev.slice(1), offer]
        : [...prev, offer]
    );
  };

  const handleBookOffer = async (offer) => {
    const res = await fetch("/api/bookings/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ offer, tripId: trip?.id }),
    });
    const record = await res.json();
    if (trip?.id) {
      saveTripBooking(trip.id, record);
    }
    setBookingNotice(record);
  };

  const getSortedOffers = (cat) => {
    const list = searchData?.results?.[cat] || [];
    if (sortBy === "cheapest") {
      return [...list].sort((a, b) => a.price.totalAmount - b.price.totalAmount);
    }
    if (sortBy === "fastest") {
      return [...list].sort(
        (a, b) => (a.durationMinutes || 9999) - (b.durationMinutes || 9999)
      );
    }
    return list;
  };

  const isOfferSelected = (offer) => {
    return Object.values(selections).some((s) => s?.id === offer.id);
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden rounded-full bg-sand px-3 py-1 text-[11px] font-bold text-ink sm:inline-flex">
              Travel Search &amp; Compare
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/planner"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:bg-cream"
            >
              <ArrowLeft size={13} /> Back to Voice Planner
            </Link>
            <Link
              href={`/packages/${encodeURIComponent(trip?.id || tripId)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-accent-deep"
            >
              <Package size={13} /> View 3 Ghumzo Packages
            </Link>
            <Link
              href={`/trip/${encodeURIComponent(trip?.id || tripId)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-white hover:bg-ink/90"
            >
              Trip Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-8">
        {/* Compact Trip Summary Banner */}
        {trip && (
          <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent-deep">
                  Multi-Provider Search Results
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                  {trip.startingCity || "Delhi"} → {trip.destination}
                </h1>
                <p className="mt-1 text-xs font-semibold text-ink-soft">
                  {trip.days} days · {trip.travellers} travellers · Target budget ₹
                  {trip.totalBudget?.toLocaleString("en-IN")} · Based on your voice conversation
                </p>
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={15} className="text-ink-soft" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-full border border-ink/15 bg-cream px-3.5 py-1.5 text-xs font-bold text-ink focus:outline-none"
                >
                  <option value="recommended">Sort: Recommended</option>
                  <option value="cheapest">Sort: Cheapest first</option>
                  <option value="fastest">Sort: Fastest first</option>
                </select>
              </div>
            </div>

            {/* Category Tabs */}
            <div className="mt-4 flex flex-wrap gap-2 border-t border-ink/5 pt-4">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const count =
                  cat.id === "overview" ? null : searchData?.results?.[cat.id]?.length || 0;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                      activeTab === cat.id
                        ? "bg-ink text-white"
                        : "bg-cream text-ink-soft hover:bg-sand hover:text-ink"
                    }`}
                  >
                    <Icon size={14} /> {cat.label}
                    {count !== null && (
                      <span className="rounded-full bg-white/20 px-1.5 text-[10px]">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Booking Action Modal / Notice */}
        {bookingNotice && (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <span>
                  {bookingNotice.title} — Reference {bookingNotice.bookingId} (
                  {bookingNotice.status.replace("_", " ")})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBookingNotice(null)}
                className="font-bold underline"
              >
                Dismiss
              </button>
            </div>
            <p className="mt-1">{bookingNotice.notice}</p>
            {bookingNotice.redirectUrl && (
              <a
                href={bookingNotice.redirectUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 font-bold text-white hover:bg-accent"
              >
                Continue to {bookingNotice.provider} <ExternalLink size={12} />
              </a>
            )}
          </div>
        )}

        {/* Side-by-side Compare Strip */}
        {compareList.length > 0 && (
          <div className="mt-4 rounded-2xl border border-accent/30 bg-sand/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-ink">
                Comparing {compareList.length} offers
              </span>
              <button
                type="button"
                onClick={() => setCompareList([])}
                className="text-xs font-bold text-accent-deep underline"
              >
                Clear compare
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {compareList.map((item) => (
                <div key={item.id} className="rounded-xl bg-white p-3 text-xs">
                  <p className="font-bold text-ink">{item.title}</p>
                  <p className="text-[11px] text-ink-soft">{item.provider}</p>
                  <p className="mt-1 font-extrabold text-accent-deep">
                    ₹{item.price.totalAmount.toLocaleString("en-IN")} total (₹
                    {item.price.perPersonAmount.toLocaleString("en-IN")}/person)
                  </p>
                  <p className="mt-1 text-[11px] text-ink-soft">
                    {item.conditions?.cancellation}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Results Content */}
        {loading ? (
          <div className="mt-8 rounded-3xl bg-white p-8 text-center text-sm font-semibold text-ink-soft">
            Searching flights, hotels, trains, buses, cabs, and activities...
          </div>
        ) : activeTab === "overview" ? (
          <div className="mt-6 space-y-6">
            {["flights", "hotels", "buses", "cabs", "activities"].map((cat) => {
              const items = getSortedOffers(cat).slice(0, 2);
              if (!items.length) return null;
              return (
                <section key={cat}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="font-display text-lg font-extrabold capitalize text-ink">
                      Top {cat}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab(cat)}
                      className="text-xs font-bold text-accent-deep hover:underline"
                    >
                      View all {cat} →
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {items.map((offer) => (
                      <OfferCard
                        key={offer.id}
                        offer={offer}
                        travellers={trip?.travellers || 4}
                        isSelected={isOfferSelected(offer)}
                        isCompared={compareList.some((x) => x.id === offer.id)}
                        onSelect={handleSelectOffer}
                        onToggleCompare={handleToggleCompare}
                        onBookOffer={handleBookOffer}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {getSortedOffers(activeTab).map((offer) => (
              <OfferCard
                key={offer.id}
                offer={offer}
                travellers={trip?.travellers || 4}
                isSelected={isOfferSelected(offer)}
                isCompared={compareList.some((x) => x.id === offer.id)}
                onSelect={handleSelectOffer}
                onToggleCompare={handleToggleCompare}
                onBookOffer={handleBookOffer}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
