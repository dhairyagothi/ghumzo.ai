const ACTIVE_STATE_KEY = "ghumzo_active_planner_v1";
const SAVED_TRIPS_KEY = "ghumzo_saved_trips_v1";
const SELECTIONS_KEY = "ghumzo_trip_selections_v1";
const BOOKINGS_KEY = "ghumzo_trip_bookings_v1";

export function loadActivePlannerState() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActivePlannerState(state) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function clearActivePlannerState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ACTIVE_STATE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function loadSavedTrips() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SAVED_TRIPS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTripToList(trip) {
  if (typeof window === "undefined" || !trip) return [];
  try {
    const existing = loadSavedTrips();
    const filtered = existing.filter((t) => t.id !== trip.id);
    const next = [{ ...trip, savedAt: new Date().toISOString() }, ...filtered];
    window.localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function deleteSavedTrip(tripId) {
  if (typeof window === "undefined") return [];
  try {
    const next = loadSavedTrips().filter((t) => t.id !== tripId);
    window.localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}

export function getTripByIdOrActive(tripId) {
  if (typeof window === "undefined") return null;
  const saved = loadSavedTrips();
  const match = saved.find((t) => t.id === tripId);
  if (match) return match;
  const active = loadActivePlannerState();
  if (active?.currentTrip) return active.currentTrip;
  return null;
}

export function loadTripSelections(tripId) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${SELECTIONS_KEY}_${tripId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveTripSelections(tripId, selections) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${SELECTIONS_KEY}_${tripId}`,
      JSON.stringify(selections)
    );
  } catch {
    // Ignore quota errors
  }
}

export function loadTripBookings(tripId) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${BOOKINGS_KEY}_${tripId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTripBooking(tripId, booking) {
  if (typeof window === "undefined" || !booking) return [];
  try {
    const existing = loadTripBookings(tripId);
    const next = [booking, ...existing.filter((b) => b.offerId !== booking.offerId)];
    window.localStorage.setItem(`${BOOKINGS_KEY}_${tripId}`, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
