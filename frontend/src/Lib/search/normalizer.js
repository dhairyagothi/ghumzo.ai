/**
 * Standard Ghumzo Offer format used across all travel categories and providers.
 * Ensures consistent price, tax, condition, and timestamp display.
 */

export function normalizeOffer(raw) {
  const travellers = Math.max(1, Number(raw.travellers) || 1);
  const baseAmount = Math.round(Number(raw.baseAmount) || 0);
  const taxes = Math.round(Number(raw.taxes) || 0);
  const totalAmount = Math.round(Number(raw.totalAmount) || baseAmount + taxes);
  const perPersonAmount = Math.round(
    Number(raw.perPersonAmount) || totalAmount / travellers
  );

  return {
    id: raw.id,
    category: raw.category, // flight | hotel | train | bus | cab | activity
    provider: raw.provider || "Demo Provider",
    providerOfferId: raw.providerOfferId || raw.id,
    title: raw.title,
    subtitle: raw.subtitle || "",
    origin: raw.origin || "",
    destination: raw.destination || "",
    departureTime: raw.departureTime || null,
    arrivalTime: raw.arrivalTime || null,
    duration: raw.duration || null,
    durationMinutes: Number(raw.durationMinutes) || 0,
    stops: raw.stops ?? null,
    tier: raw.tier || "standard", // budget | standard | premium
    propertyName: raw.propertyName || null,
    roomType: raw.roomType || null,
    mealPlan: raw.mealPlan || null,
    area: raw.area || null,
    price: {
      currency: "INR",
      baseAmount,
      taxes,
      totalAmount,
      perPersonAmount,
    },
    availability: raw.availability || "available",
    conditions: {
      baggage: raw.baggage || null,
      cancellation: raw.cancellation || "See provider fare/cancellation rules",
      refundable: Boolean(raw.refundable),
      inclusions: raw.inclusions || [],
    },
    lastCheckedAt: raw.lastCheckedAt || new Date().toISOString(),
    bookingMode: raw.bookingMode || "redirect", // redirect | enquiry | api
    bookingUrl: raw.bookingUrl || "#",
    isDemo: raw.isDemo !== undefined ? Boolean(raw.isDemo) : true,
  };
}
