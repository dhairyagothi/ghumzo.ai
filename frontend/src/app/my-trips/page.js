"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Users, Wallet, Trash2, ArrowRight, Mic } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { deleteSavedTrip, loadSavedTrips } from "../../lib/storage";

export default function MyTripsPage() {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    setTrips(loadSavedTrips());
  }, []);

  const handleDelete = (id) => {
    setTrips(deleteSavedTrip(id));
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-28 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-accent-deep">
              Your Travel Library
            </span>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-ink sm:text-4xl">
              My Saved Trips
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Trips saved in this browser. Open any trip to continue editing it by voice.
            </p>
          </div>
          <Link
            href="/planner"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-accent-deep"
          >
            <Mic size={16} /> Plan New Trip
          </Link>
        </div>

        {trips.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-ink/20 bg-white p-10 text-center">
            <h2 className="font-display text-xl font-bold text-ink">
              No saved trips yet
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Start a voice conversation in the Ghumzo Planner and click &ldquo;Save Trip&rdquo;
              to see your itineraries here.
            </p>
            <Link
              href="/planner"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:bg-accent"
            >
              Open Voice Planner <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-sm"
              >
                <div className="relative h-44 w-full">
                  <img
                    src={trip.image}
                    alt={trip.destination}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/85 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">
                    Saved Trip
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-ink">
                      {trip.destination} Adventure
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-ink-soft">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays size={13} className="text-accent" /> {trip.days} days
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users size={13} className="text-accent" /> {trip.travellers} travellers
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Wallet size={13} className="text-accent" /> ₹
                        {trip.totalBudget.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-ink/5 pt-4">
                    <Link
                      href={`/planner?tripId=${encodeURIComponent(trip.id)}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-bold text-white transition hover:bg-accent"
                    >
                      Continue Planning <ArrowRight size={13} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(trip.id)}
                      aria-label={`Delete ${trip.destination} trip`}
                      className="rounded-full p-2 text-ink-soft transition hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
