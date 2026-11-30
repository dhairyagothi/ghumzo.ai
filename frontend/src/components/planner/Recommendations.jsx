"use client";

import { useState } from "react";
import { Bookmark, Scale, MessageSquare, Info } from "lucide-react";

const TABS = [
  { id: "stays", label: "Stays" },
  { id: "travel", label: "Travel" },
  { id: "food", label: "Food" },
  { id: "activities", label: "Activities" },
];

export default function Recommendations({ trip, onAskGhumzo, initialTab = "stays" }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [savedIds, setSavedIds] = useState([]);
  const [compareIds, setCompareIds] = useState([]);

  if (!trip?.recommendations) return null;

  const items = trip.recommendations[activeTab] || [];
  const allItems = Object.values(trip.recommendations).flat();
  const comparedItems = allItems.filter((item) => compareIds.includes(item.id));

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 2
        ? [prev[1], id]
        : [...prev, id]
    );
  };

  return (
    <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-extrabold text-ink">
            Recommended Stays, Travel & Experiences
          </h3>
          <p className="text-xs text-ink-soft">
            Handpicked options matched to your itinerary and budget
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                activeTab === tab.id
                  ? "bg-ink text-white"
                  : "bg-cream text-ink-soft hover:bg-sand"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Comparison drawer */}
      {comparedItems.length > 0 && (
        <div className="mt-4 rounded-2xl border border-accent/30 bg-sand/60 p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-ink">
              Comparing {comparedItems.length} option(s)
            </span>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs font-semibold text-accent-deep underline"
            >
              Clear compare
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {comparedItems.map((item) => (
              <div key={item.id} className="rounded-xl bg-white p-3 text-xs">
                <p className="font-bold text-ink">{item.name}</p>
                <p className="mt-1 font-semibold text-accent-deep">{item.priceRange}</p>
                <p className="mt-1 text-ink-soft">{item.provider}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cards */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((item) => {
          const isSaved = savedIds.includes(item.id);
          const isCompared = compareIds.includes(item.id);

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-ink/10 bg-cream/60 p-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-display text-sm font-extrabold text-ink">
                    {item.name}
                  </h4>
                  <span className="shrink-0 rounded-full bg-sand px-2 py-0.5 text-[10px] font-bold text-ink">
                    Est. price
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                  {item.description}
                </p>
                <p className="mt-2 text-xs font-extrabold text-ink">{item.priceRange}</p>
                <p className="mt-0.5 text-[11px] text-ink-soft">
                  Via {item.provider}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2 border-t border-ink/5 pt-2.5">
                <button
                  type="button"
                  onClick={() => toggleSave(item.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    isSaved
                      ? "bg-ink text-white"
                      : "bg-white text-ink hover:bg-peach/50"
                  }`}
                >
                  <Bookmark size={11} /> {isSaved ? "Saved" : "Save"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(item.id)}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    isCompared
                      ? "bg-accent text-white"
                      : "bg-white text-ink hover:bg-peach/50"
                  }`}
                >
                  <Scale size={11} /> {isCompared ? "Comparing" : "Compare"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAskGhumzo?.(`Tell me more about ${item.name} for this trip`)
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-ink hover:bg-peach/50"
                >
                  <MessageSquare size={11} /> Ask Ghumzo
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream p-3.5 text-xs text-ink-soft">
        <Info size={16} className="mt-0.5 shrink-0 text-ink" />
        <div>
          <span className="font-bold text-ink">Booking Information: </span>
          Final availability and payments are completed directly with the selected travel
          provider when you proceed to book.
        </div>
      </div>
    </div>
  );
}
