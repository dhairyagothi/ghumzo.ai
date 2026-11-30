"use client";

import { useState } from "react";
import {
  Clock,
  ExternalLink,
  MapPin,
  BedDouble,
  Utensils,
  Car,
  Compass,
  CheckCircle2,
  X,
} from "lucide-react";

const DAY_TABS = [
  { id: "places", label: "Places", icon: Compass },
  { id: "stay", label: "Stay", icon: BedDouble },
  { id: "food", label: "Food", icon: Utensils },
  { id: "transport", label: "Transport", icon: Car },
];

export default function Itinerary({ trip }) {
  const [selectedDay, setSelectedDay] = useState("all");
  const [daySubTab, setDaySubTab] = useState({}); // { [day]: 'places' | 'stay' | 'food' | 'transport' }
  const [chosenStays, setChosenStays] = useState({}); // { [day]: stayId | 'undecided' }
  const [chosenFood, setChosenFood] = useState({}); // { [day]: foodId | 'skip' }
  const [chosenTransport, setChosenTransport] = useState({}); // { [day]: transportId }
  const [removedActivities, setRemovedActivities] = useState({}); // { [`${day}-${id}`]: true }

  if (!trip?.itinerary?.length) return null;

  const visibleDays =
    selectedDay === "all"
      ? trip.itinerary
      : trip.itinerary.filter((d) => d.day === selectedDay);

  const allStops = trip.itinerary.flatMap((d) =>
    d.activities
      .filter((a) => !removedActivities[`${d.day}-${a.id}`])
      .map((a) => ({ ...a, day: d.day }))
  );

  const getTab = (day) => daySubTab[day] || "places";

  const applyStayToAllNights = (stayId) => {
    const next = {};
    trip.itinerary.forEach((d) => {
      if (d.day < trip.days) next[d.day] = stayId;
    });
    setChosenStays(next);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-extrabold text-ink">
            Day-wise Itinerary &amp; Choices
          </h3>
          <p className="text-xs text-ink-soft">
            You decide every stay, meal, activity, and transport leg
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDay("all")}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              selectedDay === "all"
                ? "bg-ink text-white"
                : "bg-white text-ink-soft hover:bg-sand"
            }`}
          >
            All Days
          </button>
          {trip.itinerary.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setSelectedDay(d.day)}
              className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                selectedDay === d.day
                  ? "bg-accent text-white"
                  : "bg-white text-ink-soft hover:bg-sand"
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </div>

      {/* Lightweight Visual Route Map */}
      <div className="rounded-2xl border border-ink/10 bg-white p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-ink-soft">
            {trip.destination} Route Overview
          </span>
          <span className="text-[11px] text-ink-soft">
            Tap any numbered stop to open Google Maps
          </span>
        </div>
        <div className="relative h-36 w-full overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sand via-cream to-peach/50">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full">
            {allStops.length > 1 && (
              <polyline
                fill="none"
                stroke="#f28c1e"
                strokeWidth="0.9"
                strokeDasharray="2 1.5"
                points={allStops
                  .map((s) => `${s.coords?.[0] ?? 50},${s.coords?.[1] ?? 50}`)
                  .join(" ")}
              />
            )}
          </svg>
          {allStops.map((stop, idx) => (
            <a
              key={`${stop.id}-${idx}`}
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                stop.mapQuery || `${stop.name} ${trip.destination}`
              )}`}
              target="_blank"
              rel="noreferrer"
              title={`Day ${stop.day}: ${stop.name}`}
              style={{
                left: `${stop.coords?.[0] ?? 50}%`,
                top: `${stop.coords?.[1] ?? 50}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-ink text-[10px] font-bold text-white shadow transition group-hover:scale-110 group-hover:bg-accent">
                {stop.day}
              </span>
            </a>
          ))}
        </div>
      </div>

      {/* Day Cards */}
      <div className="space-y-4">
        {visibleDays.map((dayPlan) => {
          const activeSub = getTab(dayPlan.day);
          const isLastDay = dayPlan.day === trip.days;
          const selectedStayId = chosenStays[dayPlan.day];
          const selectedFoodId = chosenFood[dayPlan.day];
          const selectedTransportId = chosenTransport[dayPlan.day];

          return (
            <div
              key={dayPlan.day}
              className="rounded-3xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/5 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="rounded-xl bg-ink px-3 py-1 text-xs font-extrabold text-white">
                    Day {dayPlan.day}
                  </span>
                  <div>
                    <h4 className="font-display text-base font-bold text-ink">
                      {dayPlan.title}
                    </h4>
                    {dayPlan.suggestedRoute && (
                      <p className="text-[11px] font-semibold text-ink-soft">
                        Route: {dayPlan.suggestedRoute}
                      </p>
                    )}
                  </div>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink-soft">
                  Activity est: ₹{dayPlan.dailyEstimate.toLocaleString("en-IN")}
                </span>
              </div>

              {/* Per-day sub-tabs: Places | Stay | Food | Transport */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {DAY_TABS.map((t) => {
                  if (t.id === "stay" && isLastDay) return null;
                  const Icon = t.icon;
                  const isDone =
                    (t.id === "stay" && selectedStayId) ||
                    (t.id === "food" && selectedFoodId) ||
                    (t.id === "transport" && selectedTransportId);

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() =>
                        setDaySubTab((prev) => ({ ...prev, [dayPlan.day]: t.id }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                        activeSub === t.id
                          ? "bg-ink text-white"
                          : "bg-cream text-ink-soft hover:bg-sand hover:text-ink"
                      }`}
                    >
                      <Icon size={12} /> {t.label}
                      {isDone && (
                        <CheckCircle2 size={11} className="text-emerald-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Tab 1: Places & Activities */}
              {activeSub === "places" && (
                <div className="mt-3 space-y-2.5">
                  {dayPlan.activities.map((act, i) => {
                    const removed = removedActivities[`${dayPlan.day}-${act.id}`];
                    if (removed) return null;
                    return (
                      <div
                        key={`${act.id}-${i}`}
                        className="flex flex-col justify-between gap-2 rounded-2xl bg-cream/70 p-3.5 sm:flex-row sm:items-start"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-ink">{act.name}</span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-accent-deep">
                              {act.category}
                            </span>
                            {act.distanceFromPrev && (
                              <span className="text-[11px] font-medium text-ink-soft">
                                · {act.distanceFromPrev}
                              </span>
                            )}
                          </div>
                          <p className="text-xs leading-relaxed text-ink-soft">
                            {act.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold text-ink-soft">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} className="text-accent" /> {act.time} ({act.duration})
                            </span>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                act.mapQuery || `${act.name} ${trip.destination}`
                              )}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-ink hover:text-accent"
                            >
                              <MapPin size={12} /> Map <ExternalLink size={10} />
                            </a>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                          <div className="text-left sm:text-right">
                            <p className="text-xs font-bold text-ink">
                              ~₹{act.estimatedGroupCost.toLocaleString("en-IN")}
                            </p>
                            <p className="text-[10px] text-ink-soft">
                              (₹{act.costPerPerson}/person)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setRemovedActivities((prev) => ({
                                ...prev,
                                [`${dayPlan.day}-${act.id}`]: true,
                              }))
                            }
                            title="Remove stop from this day"
                            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-ink-soft hover:bg-red-50 hover:text-red-700"
                          >
                            <X size={11} /> Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab 2: Stay selection for Night */}
              {activeSub === "stay" && !isLastDay && (
                <div className="mt-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-ink">
                      Where would you like to stay on Night {dayPlan.day}?
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setChosenStays((prev) => ({ ...prev, [dayPlan.day]: "undecided" }))
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        selectedStayId === "undecided"
                          ? "bg-ink text-white"
                          : "bg-cream text-ink-soft hover:text-ink"
                      }`}
                    >
                      Decide later
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(dayPlan.stayOptions || []).map((stay) => {
                      const isChosen = selectedStayId === stay.id;
                      return (
                        <div
                          key={stay.id}
                          className={`rounded-2xl border p-3 text-xs transition ${
                            isChosen
                              ? "border-accent bg-sand/50"
                              : "border-ink/10 bg-cream/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-ink">{stay.name}</p>
                            <span className="shrink-0 font-extrabold text-accent-deep">
                              {stay.priceRange}
                            </span>
                          </div>
                          <p className="mt-1 text-ink-soft">{stay.description}</p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setChosenStays((prev) => ({
                                  ...prev,
                                  [dayPlan.day]: stay.id,
                                }))
                              }
                              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                                isChosen
                                  ? "bg-emerald-600 text-white"
                                  : "bg-ink text-white hover:bg-accent"
                              }`}
                            >
                              {isChosen ? "Selected" : `Select Night ${dayPlan.day}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => applyStayToAllNights(stay.id)}
                              className="rounded-full border border-ink/15 bg-white px-3 py-1 text-[11px] font-bold text-ink hover:bg-sand"
                            >
                              Use for all nights
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 3: Food & Restaurants near Day's Attractions */}
              {activeSub === "food" && (
                <div className="mt-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-ink">
                      Dining options near Day {dayPlan.day} stops
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setChosenFood((prev) => ({ ...prev, [dayPlan.day]: "skip" }))
                      }
                      className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                        selectedFoodId === "skip"
                          ? "bg-ink text-white"
                          : "bg-cream text-ink-soft hover:text-ink"
                      }`}
                    >
                      Skip meal planning
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(dayPlan.foodOptions || []).map((food) => {
                      const isChosen = selectedFoodId === food.id;
                      return (
                        <div
                          key={food.id}
                          className={`rounded-2xl border p-3 text-xs transition ${
                            isChosen
                              ? "border-accent bg-sand/50"
                              : "border-ink/10 bg-cream/50"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold text-ink">{food.name}</p>
                            <span className="shrink-0 font-extrabold text-accent-deep">
                              {food.priceRange}
                            </span>
                          </div>
                          <p className="mt-1 text-ink-soft">{food.description}</p>
                          {food.dietary && (
                            <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                              {food.dietary.join(" · ")}
                            </p>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setChosenFood((prev) => ({
                                ...prev,
                                [dayPlan.day]: food.id,
                              }))
                            }
                            className={`mt-2.5 rounded-full px-3 py-1 text-[11px] font-bold ${
                              isChosen
                                ? "bg-emerald-600 text-white"
                                : "bg-ink text-white hover:bg-accent"
                            }`}
                          >
                            {isChosen ? "Selected" : "Choose this spot"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab 4: Transport Legs */}
              {activeSub === "transport" && (
                <div className="mt-3 space-y-2.5">
                  <p className="text-xs font-bold text-ink">
                    Choose how you want to move around on Day {dayPlan.day}:
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {(dayPlan.transportOptions || []).map((tr) => {
                      const isChosen = selectedTransportId === tr.id;
                      return (
                        <button
                          key={tr.id}
                          type="button"
                          onClick={() =>
                            setChosenTransport((prev) => ({
                              ...prev,
                              [dayPlan.day]: tr.id,
                            }))
                          }
                          className={`flex items-center justify-between rounded-2xl border p-3 text-left text-xs transition ${
                            isChosen
                              ? "border-accent bg-sand/60"
                              : "border-ink/10 bg-cream/50 hover:border-ink/30"
                          }`}
                        >
                          <div>
                            <p className="font-bold text-ink">{tr.mode}</p>
                            <p className="text-ink-soft">{tr.note}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-extrabold text-accent-deep">
                              ~₹{tr.costPerDay}/day
                            </p>
                            <p className="text-[10px] font-bold text-ink">
                              {isChosen ? "Selected" : "Select"}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
