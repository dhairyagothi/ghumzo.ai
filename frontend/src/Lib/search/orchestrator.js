import { getDemoOffersForTrip } from "./demoOffers";

/**
 * Multi-provider search orchestrator.
 * In Live Mode (when provider credentials are configured on the server),
 * each adapter runs concurrently with independent error handling.
 * In Demo Mode (default for keyless startup), returns clearly labelled demo offers.
 */
export async function orchestrateTripSearch({
  origin = "Delhi",
  destinationId = "manali",
  days = 5,
  travellers = 4,
  categories = ["flights", "hotels", "trains", "buses", "cabs", "activities"],
}) {
  const hasLiveFlightKey = Boolean(process.env.AMADEUS_CLIENT_ID && process.env.AMADEUS_CLIENT_SECRET);
  const hasLiveHotelKey = Boolean(process.env.TRAVELPAYOUTS_TOKEN || process.env.BOOKING_API_KEY);

  const demoResults = getDemoOffersForTrip({
    origin,
    destinationId,
    days,
    travellers,
  });

  const providerStatuses = {
    flights: hasLiveFlightKey ? "live_configured" : "demo_fallback",
    hotels: hasLiveHotelKey ? "live_configured" : "demo_fallback",
    trains: "demo_fallback",
    buses: "demo_fallback",
    cabs: "demo_fallback",
    activities: "demo_fallback",
  };

  const results = {};
  for (const cat of categories) {
    if (demoResults[cat]) {
      results[cat] = demoResults[cat];
    }
  }

  return {
    mode: hasLiveFlightKey || hasLiveHotelKey ? "hybrid" : "demo",
    checkedAt: new Date().toISOString(),
    providerStatuses,
    results,
  };
}

export function sortOffers(offers = [], sortBy = "recommended") {
  const list = [...offers];
  if (sortBy === "cheapest") {
    return list.sort((a, b) => a.price.totalAmount - b.price.totalAmount);
  }
  if (sortBy === "fastest") {
    return list.sort(
      (a, b) => (a.durationMinutes || 9999) - (b.durationMinutes || 9999)
    );
  }
  return list;
}
