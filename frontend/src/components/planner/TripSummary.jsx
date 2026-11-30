"use client";

import { useState } from "react";
import {
  CalendarDays,
  Users,
  Wallet,
  UserCheck,
  BookmarkCheck,
  Download,
  CheckCircle2,
  MapPin,
  ArrowUpRight,
  SlidersHorizontal,
} from "lucide-react";
import { getDestinationList } from "../../lib/travelData";

export default function TripSummary({
  trip,
  draftTrip,
  changeSummary,
  onSaveTrip,
  isSaved,
  onQuickStart,
  onEditRequirements,
}) {
  const [editing, setEditing] = useState(false);
  const [editOrigin, setEditOrigin] = useState(trip?.startingCity || "Delhi");
  const [editDays, setEditDays] = useState(trip?.days || 5);
  const [editTravellers, setEditTravellers] = useState(trip?.travellers || 4);
  const [editBudget, setEditBudget] = useState(trip?.totalBudget || 30000);
  const [editNotes, setEditNotes] = useState("");
  if (!trip) {
    const destinations = getDestinationList();

    return (
      <div className="space-y-5">
        <div className="rounded-3xl border border-ink/10 bg-white p-6 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-accent-deep">
            Your Trip Workspace
          </span>
          <h2 className="mt-2.5 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Tell Ghumzo where you&apos;d like to go.
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            Speak naturally in Hindi or English — mention your destination, days, group size,
            and budget. Your itinerary, flights, stays, and packages will appear right here.
          </p>

          {draftTrip && (draftTrip.destinationId || draftTrip.days || draftTrip.budget) && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-cream p-3.5">
                <p className="text-[11px] font-bold uppercase text-ink-soft">Destination</p>
                <p className="mt-1 font-display text-base font-bold capitalize text-ink">
                  {draftTrip.destinationId || "Choosing..."}
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-3.5">
                <p className="text-[11px] font-bold uppercase text-ink-soft">Duration</p>
                <p className="mt-1 font-display text-base font-bold text-ink">
                  {draftTrip.days ? `${draftTrip.days} days` : "Choosing..."}
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-3.5">
                <p className="text-[11px] font-bold uppercase text-ink-soft">Travellers</p>
                <p className="mt-1 font-display text-base font-bold text-ink">
                  {draftTrip.travellers ? `${draftTrip.travellers} people` : "Choosing..."}
                </p>
              </div>
              <div className="rounded-2xl bg-cream p-3.5">
                <p className="text-[11px] font-bold uppercase text-ink-soft">Budget</p>
                <p className="mt-1 font-display text-base font-bold text-ink">
                  {draftTrip.budget ? `₹${draftTrip.budget.toLocaleString("en-IN")}` : "Choosing..."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Inspiring Quick-Start Destinations */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-base font-extrabold text-ink">
              Popular Getaways in India
            </h3>
            <span className="text-xs font-semibold text-ink-soft">
              Tap any destination to start
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() =>
                  onQuickStart?.(
                    `Plan a 4-day ${dest.name} trip for 2 people with ₹20,000 total budget`
                  )
                }
                className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3 text-white">
                    <div>
                      <p className="font-display text-base font-extrabold leading-tight">
                        {dest.name}
                      </p>
                      <p className="text-[11px] text-white/80">{dest.state}</p>
                    </div>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm transition group-hover:bg-accent">
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="line-clamp-1 text-xs text-ink-soft">{dest.tagline}</p>
                  <p className="mt-1 text-[11px] font-bold text-accent-deep">
                    From ₹{dest.dailyBasePerPerson.toLocaleString("en-IN")}/day per person
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleDownloadText = () => {
    const lines = [
      `GHUMZO — ${trip.destination} (${trip.days} Days · ${trip.travellers} Travellers)`,
      `Estimated Total Budget: ₹${trip.totalBudget.toLocaleString("en-IN")} (₹${trip.perPersonBudget.toLocaleString("en-IN")} per person)`,
      "",
      ...trip.itinerary.flatMap((d) => [
        `DAY ${d.day}: ${d.title}`,
        ...d.activities.map(
          (a) => `  - ${a.time} | ${a.name} (~₹${a.costPerPerson}/person): ${a.description}`
        ),
        "",
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ghumzo-${trip.destinationId}-${trip.days}days.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {changeSummary && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <CheckCircle2 size={17} className="text-emerald-600" />
              Trip updated by Ghumzo
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="text-emerald-700 line-through">
                ₹{changeSummary.previousCost.toLocaleString("en-IN")}
              </span>
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white">
                Updated est: ₹{changeSummary.newCost.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-emerald-900">
            {changeSummary.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Hero Trip Header */}
      <div className="overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm">
        <div className="relative h-44 w-full sm:h-52">
          <img
            src={trip.image}
            alt={trip.destination}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-white">
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                <MapPin size={11} /> {trip.state}
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-extrabold sm:text-3xl">
                Your {trip.destination} Adventure
              </h2>
              <p className="text-xs text-white/85">{trip.tagline}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onEditRequirements && (
                <button
                  type="button"
                  onClick={() => {
                    setEditOrigin(trip.startingCity || "Delhi");
                    setEditDays(trip.days);
                    setEditTravellers(trip.travellers);
                    setEditBudget(trip.totalBudget);
                    setEditing(!editing);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/30"
                >
                  <SlidersHorizontal size={13} /> Edit Details
                </button>
              )}
              <button
                type="button"
                onClick={onSaveTrip}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  isSaved
                    ? "bg-emerald-500 text-white"
                    : "bg-white/95 text-ink hover:bg-peach"
                }`}
              >
                <BookmarkCheck size={14} />
                {isSaved ? "Saved" : "Save Trip"}
              </button>
              <button
                type="button"
                onClick={handleDownloadText}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/30"
              >
                <Download size={14} /> Export
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-cream p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <CalendarDays size={14} className="text-accent" /> Duration
            </div>
            <p className="mt-1 font-display text-lg font-extrabold text-ink">
              {trip.days} {trip.days === 1 ? "day" : "days"}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Users size={14} className="text-accent" /> Travellers
            </div>
            <p className="mt-1 font-display text-lg font-extrabold text-ink">
              {trip.travellers} {trip.travellers === 1 ? "person" : "people"}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Wallet size={14} className="text-accent" /> Group Budget
            </div>
            <p className="mt-1 font-display text-lg font-extrabold text-ink">
              ₹{trip.totalBudget.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
              <UserCheck size={14} className="text-accent" /> Per Person
            </div>
            <p className="mt-1 font-display text-lg font-extrabold text-ink">
              ₹{trip.perPersonBudget.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-ink/5 px-4 py-3">
          <span className="text-xs font-bold text-ink-soft">Preferences:</span>
          {trip.interests.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-sand px-3 py-1 text-xs font-semibold capitalize text-ink"
            >
              {tag}
            </span>
          ))}
          {trip.familyFriendly && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
              Family-friendly
            </span>
          )}
          {trip.relaxed && (
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
              Relaxed pace
            </span>
          )}
          {trip.stayTier === "budget" && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              Budget stay
            </span>
          )}
        </div>

        {editing && onEditRequirements && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onEditRequirements({
                startingCity: editOrigin,
                days: Number(editDays) || trip.days,
                travellers: Number(editTravellers) || trip.travellers,
                budget: Number(editBudget) || trip.totalBudget,
                notes: editNotes,
              });
              setEditing(false);
            }}
            className="border-t border-ink/10 bg-cream/70 p-4"
          >
            <p className="mb-3 text-xs font-extrabold uppercase tracking-wider text-ink">
              Edit Trip Requirements (Custom Values)
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="text-xs font-semibold text-ink-soft">
                Starting From
                <input
                  type="text"
                  value={editOrigin}
                  onChange={(e) => setEditOrigin(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs font-bold text-ink focus:border-accent focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-ink-soft">
                Days
                <input
                  type="number"
                  min={1}
                  max={14}
                  value={editDays}
                  onChange={(e) => setEditDays(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs font-bold text-ink focus:border-accent focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-ink-soft">
                Travellers
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={editTravellers}
                  onChange={(e) => setEditTravellers(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs font-bold text-ink focus:border-accent focus:outline-none"
                />
              </label>
              <label className="text-xs font-semibold text-ink-soft">
                Total Budget (₹)
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={editBudget}
                  onChange={(e) => setEditBudget(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs font-bold text-ink focus:border-accent focus:outline-none"
                />
              </label>
            </div>
            <label className="mt-3 block text-xs font-semibold text-ink-soft">
              Anything else Ghumzo should know? (Dietary, pace, must-visit, avoid)
              <input
                type="text"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                placeholder="e.g., Vegetarian food, sunrise views, avoid crowded markets..."
                className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-xs text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-full px-4 py-1.5 text-xs font-bold text-ink-soft hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-accent px-5 py-1.5 text-xs font-bold text-white hover:bg-accent-deep"
              >
                Apply Changes
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
