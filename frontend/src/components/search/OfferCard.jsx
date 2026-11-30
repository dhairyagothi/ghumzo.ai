"use client";

import { useState } from "react";
import {
  Clock,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Scale,
  Info,
} from "lucide-react";

export default function OfferCard({
  offer,
  travellers = 4,
  isSelected = false,
  isCompared = false,
  onSelect,
  onToggleCompare,
  onBookOffer,
}) {
  const [rechecking, setRechecking] = useState(false);
  const [checkedAt, setCheckedAt] = useState(offer.lastCheckedAt);

  const handleRecheck = () => {
    setRechecking(true);
    setTimeout(() => {
      setCheckedAt(new Date().toISOString());
      setRechecking(false);
    }, 450);
  };

  const formattedTime = checkedAt
    ? new Date(checkedAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Just now";

  return (
    <div
      className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-sm transition ${
        isSelected ? "border-accent ring-2 ring-accent/20" : "border-ink/10"
      }`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-ink">
                {offer.provider}
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 capitalize">
                {offer.availability}
              </span>
            </div>
            <h3 className="mt-2 font-display text-base font-extrabold text-ink">
              {offer.title}
            </h3>
            {offer.subtitle && (
              <p className="mt-0.5 text-xs text-ink-soft">{offer.subtitle}</p>
            )}
          </div>

          <div className="text-right">
            <p className="font-display text-xl font-extrabold text-ink">
              ₹{offer.price.perPersonAmount.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] font-semibold text-ink-soft">per person</p>
            <p className="mt-0.5 text-[11px] font-bold text-accent-deep">
              Total ({travellers}): ₹{offer.price.totalAmount.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Timing / Duration / Room metadata */}
        {(offer.departureTime || offer.roomType || offer.duration) && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-cream/80 px-3 py-2 text-xs font-semibold text-ink">
            {offer.departureTime && offer.arrivalTime && (
              <span>
                {offer.departureTime} → {offer.arrivalTime}
              </span>
            )}
            {offer.duration && (
              <span className="inline-flex items-center gap-1 text-ink-soft">
                <Clock size={12} className="text-accent" /> {offer.duration}
              </span>
            )}
            {offer.stops !== null && offer.stops !== undefined && (
              <span className="text-ink-soft">
                {offer.stops === 0 ? "Non-stop" : `${offer.stops} stop(s)`}
              </span>
            )}
            {offer.roomType && <span>{offer.roomType}</span>}
            {offer.mealPlan && (
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] text-emerald-700">
                {offer.mealPlan}
              </span>
            )}
          </div>
        )}

        {/* Conditions & Taxes */}
        <div className="mt-2.5 space-y-1 text-[11px] text-ink-soft">
          <p>
            Base: ₹{offer.price.baseAmount.toLocaleString("en-IN")} + Taxes/fees: ₹
            {offer.price.taxes.toLocaleString("en-IN")}
          </p>
          {offer.conditions?.baggage && <p>Baggage: {offer.conditions.baggage}</p>}
          <p className="inline-flex items-center gap-1">
            <Info size={11} className="shrink-0" /> {offer.conditions?.cancellation}
          </p>
        </div>
      </div>

      {/* Footer actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-ink/5 pt-3">
        <div className="flex items-center gap-2 text-[11px] text-ink-soft">
          <span>Checked {formattedTime}</span>
          <button
            type="button"
            onClick={handleRecheck}
            className="inline-flex items-center gap-1 font-bold text-ink hover:text-accent"
          >
            <RefreshCw size={11} className={rechecking ? "animate-spin" : ""} />
            {rechecking ? "Checking..." : "Recheck"}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(offer)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                isCompared
                  ? "bg-ink text-white"
                  : "border border-ink/15 bg-white text-ink hover:bg-cream"
              }`}
            >
              <Scale size={12} /> {isCompared ? "Comparing" : "Compare"}
            </button>
          )}
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(offer)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                isSelected
                  ? "bg-emerald-600 text-white"
                  : "border border-ink/15 bg-white text-ink hover:border-accent"
              }`}
            >
              <CheckCircle2 size={12} /> {isSelected ? "Selected" : "Select"}
            </button>
          )}
          {onBookOffer && (
            <button
              type="button"
              onClick={() => onBookOffer(offer)}
              className="inline-flex items-center gap-1 rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-accent-deep"
            >
              {offer.bookingMode === "redirect" ? "Book via Provider" : "Request Booking"}
              <ExternalLink size={12} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
