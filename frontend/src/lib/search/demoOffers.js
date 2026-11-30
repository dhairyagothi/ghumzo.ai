import { DESTINATIONS } from "../travelData";
import { normalizeOffer } from "./normalizer";

export function getDemoOffersForTrip({
  origin = "Delhi",
  destinationId = "manali",
  days = 5,
  travellers = 4,
}) {
  const dest = DESTINATIONS[destinationId] || DESTINATIONS.manali;
  const nights = Math.max(1, days - 1);
  const rooms = Math.max(1, Math.ceil(travellers / 2));
  const now = new Date().toISOString();
  const destName = dest.name;

  // Flights (illustrative multi-provider offers)
  const baseFlightPerPerson =
    destinationId === "goa" || destinationId === "kerala" ? 4800 : 3900;

  const flights = [
    normalizeOffer({
      id: `flt-${destinationId}-1`,
      category: "flight",
      provider: "IndiGo Partner",
      title: `IndiGo · ${origin} → ${destName} (Nearest Airport)`,
      subtitle: "Economy Saver · 15 kg check-in",
      origin,
      destination: destName,
      departureTime: "06:40",
      arrivalTime: "10:15",
      duration: "3h 35m",
      durationMinutes: 215,
      stops: 1,
      tier: "budget",
      travellers,
      baseAmount: baseFlightPerPerson * travellers,
      taxes: Math.round(baseFlightPerPerson * 0.14) * travellers,
      baggage: "15 kg check-in + 7 kg cabin",
      cancellation: "Partial refund up to 24h before departure",
      refundable: false,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.goindigo.in/",
      isDemo: true,
    }),
    normalizeOffer({
      id: `flt-${destinationId}-2`,
      category: "flight",
      provider: "Air India Partner",
      title: `Air India · ${origin} → ${destName} (Nearest Airport)`,
      subtitle: "Standard Economy · Meal included",
      origin,
      destination: destName,
      departureTime: "09:20",
      arrivalTime: "11:45",
      duration: "2h 25m",
      durationMinutes: 145,
      stops: 0,
      tier: "standard",
      travellers,
      baseAmount: Math.round(baseFlightPerPerson * 1.25) * travellers,
      taxes: Math.round(baseFlightPerPerson * 0.16) * travellers,
      baggage: "20 kg check-in + 7 kg cabin",
      cancellation: "Free date change with fare difference",
      refundable: true,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.airindia.com/",
      isDemo: true,
    }),
    normalizeOffer({
      id: `flt-${destinationId}-3`,
      category: "flight",
      provider: "Akasa Air Partner",
      title: `Akasa Air · ${origin} → ${destName} (Nearest Airport)`,
      subtitle: "Flexi Plus · Extra legroom",
      origin,
      destination: destName,
      departureTime: "14:10",
      arrivalTime: "16:30",
      duration: "2h 20m",
      durationMinutes: 140,
      stops: 0,
      tier: "premium",
      travellers,
      baseAmount: Math.round(baseFlightPerPerson * 1.45) * travellers,
      taxes: Math.round(baseFlightPerPerson * 0.18) * travellers,
      baggage: "20 kg check-in + priority boarding",
      cancellation: "Zero cancellation fee up to 12h prior",
      refundable: true,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.akasaair.com/",
      isDemo: true,
    }),
  ];

  // Hotels (grouped by property across providers to demonstrate multi-provider comparison)
  const stayRecs = dest.recommendations?.stays || [];
  const hotels = [];
  stayRecs.forEach((stay, idx) => {
    const perNight = stay.numericPerNight || (idx === 0 ? 900 : 1800);
    const baseStay = perNight * nights * rooms;
    const taxes = Math.round(baseStay * 0.12);

    hotels.push(
      normalizeOffer({
        id: `htl-${destinationId}-${idx}-a`,
        category: "hotel",
        provider: "Booking.com Partner",
        title: stay.name,
        propertyName: stay.name,
        subtitle: stay.description,
        area: destName,
        roomType: idx === 0 ? "4-Bed Dorm / Standard Room" : "Deluxe Double Room",
        mealPlan: idx === 0 ? "Room only" : "Breakfast included",
        tier: stay.tier || (idx === 0 ? "budget" : idx === 1 ? "standard" : "premium"),
        travellers,
        baseAmount: baseStay,
        taxes,
        cancellation: "Free cancellation up to 48h before check-in",
        refundable: true,
        inclusions: idx === 0 ? ["Wi-Fi", "Common lounge"] : ["Wi-Fi", "Breakfast"],
        lastCheckedAt: now,
        bookingMode: "redirect",
        bookingUrl: "https://www.booking.com/",
        isDemo: true,
      }),
      normalizeOffer({
        id: `htl-${destinationId}-${idx}-b`,
        category: "hotel",
        provider: "Agoda Partner",
        title: stay.name,
        propertyName: stay.name,
        subtitle: stay.description,
        area: destName,
        roomType: idx === 0 ? "4-Bed Dorm / Standard Room" : "Deluxe Double Room",
        mealPlan: "Breakfast included",
        tier: stay.tier || (idx === 0 ? "budget" : idx === 1 ? "standard" : "premium"),
        travellers,
        baseAmount: Math.round(baseStay * 1.07),
        taxes: Math.round(taxes * 1.05),
        cancellation: "Free cancellation up to 24h before check-in",
        refundable: true,
        inclusions: ["Wi-Fi", "Breakfast"],
        lastCheckedAt: now,
        bookingMode: "redirect",
        bookingUrl: "https://www.agoda.com/",
        isDemo: true,
      })
    );
  });

  // Buses
  const buses = [
    normalizeOffer({
      id: `bus-${destinationId}-1`,
      category: "bus",
      provider: "RedBus Partner",
      title: `HRTC / Volvo AC Semi-Sleeper · ${origin} → ${destName}`,
      subtitle: "Overnight coach · Pushback seats",
      origin,
      destination: destName,
      departureTime: "20:30",
      arrivalTime: "07:45",
      duration: "11h 15m",
      durationMinutes: 675,
      stops: 2,
      tier: "budget",
      travellers,
      baseAmount: 950 * travellers,
      taxes: 60 * travellers,
      cancellation: "50% refund up to 12h before departure",
      refundable: true,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.redbus.in/",
      isDemo: true,
    }),
    normalizeOffer({
      id: `bus-${destinationId}-2`,
      category: "bus",
      provider: "State Transport Partner",
      title: `Scania Multi-Axle Sleeper · ${origin} → ${destName}`,
      subtitle: "AC Sleeper · Charging points + water",
      origin,
      destination: destName,
      departureTime: "21:15",
      arrivalTime: "08:00",
      duration: "10h 45m",
      durationMinutes: 645,
      stops: 1,
      tier: "standard",
      travellers,
      baseAmount: 1350 * travellers,
      taxes: 80 * travellers,
      cancellation: "75% refund up to 24h before departure",
      refundable: true,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.redbus.in/",
      isDemo: true,
    }),
  ];

  // Trains
  const trains = [
    normalizeOffer({
      id: `trn-${destinationId}-1`,
      category: "train",
      provider: "IRCTC Official",
      title: `Express 3AC · ${origin} → ${destName} Railhead`,
      subtitle: "3A AC 3-Tier · Official channel booking",
      origin,
      destination: destName,
      departureTime: "18:20",
      arrivalTime: "06:10",
      duration: "11h 50m",
      durationMinutes: 710,
      stops: 6,
      tier: "budget",
      travellers,
      baseAmount: 850 * travellers,
      taxes: 45 * travellers,
      cancellation: "As per IRCTC official refund rules",
      refundable: true,
      lastCheckedAt: now,
      bookingMode: "redirect",
      bookingUrl: "https://www.irctc.co.in/",
      isDemo: true,
    }),
  ];

  // Cabs & local transport
  const cabs = [
    normalizeOffer({
      id: `cab-${destinationId}-1`,
      category: "cab",
      provider: "Local Cab Partner",
      title: `Hatchback / Sedan Sightseeing (${days} days)`,
      subtitle: `Up to ${days * 80} km included · Local driver`,
      origin: destName,
      destination: destName,
      duration: `${days} days`,
      tier: "budget",
      travellers,
      baseAmount: 1800 * Math.max(1, days - 1),
      taxes: 180 * Math.max(1, days - 1),
      cancellation: "Free cancellation 24h prior",
      refundable: true,
      inclusions: ["Driver allowance", "80 km/day limit"],
      lastCheckedAt: now,
      bookingMode: "enquiry",
      bookingUrl: "#",
      isDemo: true,
    }),
    normalizeOffer({
      id: `cab-${destinationId}-2`,
      category: "cab",
      provider: "Local Cab Union",
      title: `Innova Crysta / SUV (${days} days)`,
      subtitle: `Comfortable 6-seater · Airport/station pickup included`,
      origin: destName,
      destination: destName,
      duration: `${days} days`,
      tier: "premium",
      travellers,
      baseAmount: 2900 * Math.max(1, days - 1),
      taxes: 290 * Math.max(1, days - 1),
      cancellation: "Free cancellation 24h prior",
      refundable: true,
      inclusions: ["Pickup & drop", "100 km/day limit"],
      lastCheckedAt: now,
      bookingMode: "enquiry",
      bookingUrl: "#",
      isDemo: true,
    }),
  ];

  // Activities
  const activities = (dest.activities || []).slice(0, 5).map((act, idx) =>
    normalizeOffer({
      id: `act-${destinationId}-${idx}`,
      category: "activity",
      provider: "Local Activity Partner",
      title: act.name,
      subtitle: `${act.duration} · ${act.category}`,
      destination: destName,
      duration: act.duration,
      tier: act.tier || "standard",
      travellers,
      baseAmount: act.costPerPerson * travellers,
      taxes: Math.round(act.costPerPerson * 0.05) * travellers,
      cancellation: "Free reschedule 24h before slot",
      refundable: true,
      inclusions: [act.description],
      lastCheckedAt: now,
      bookingMode: "enquiry",
      bookingUrl: "#",
      isDemo: true,
    })
  );

  return {
    flights,
    hotels,
    buses,
    trains,
    cabs,
    activities,
  };
}
