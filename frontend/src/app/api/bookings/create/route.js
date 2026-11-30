import { NextResponse } from "next/server";

/**
 * Booking & Redirect Tracking Endpoint.
 * For affiliate/provider redirects, records tracked intent and returns redirect URL.
 * For demo/enquiry offers, records a booking assistance enquiry without falsely
 * marking any reservation as confirmed.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { offer, tripId, contactName, contactPhone } = body || {};

    if (!offer || !offer.id) {
      return NextResponse.json({ error: "Offer details are required" }, { status: 400 });
    }

    const isRedirect = offer.bookingMode === "redirect" && offer.bookingUrl && offer.bookingUrl !== "#";

    const bookingRecord = {
      bookingId: `GHZ-${Date.now().toString(36).toUpperCase()}`,
      tripId: tripId || "active",
      offerId: offer.id,
      provider: offer.provider,
      title: offer.title,
      category: offer.category,
      amount: offer.price?.totalAmount || 0,
      currency: offer.price?.currency || "INR",
      status: isRedirect ? "redirect_tracked" : "enquiry_submitted",
      bookingMode: offer.bookingMode || "enquiry",
      redirectUrl: isRedirect ? offer.bookingUrl : null,
      contactName: contactName || "Traveller",
      contactPhone: contactPhone || null,
      createdAt: new Date().toISOString(),
      isDemo: Boolean(offer.isDemo),
      notice: isRedirect
        ? "Tracked redirect prepared. Complete payment and receive final confirmation directly on the provider's site."
        : "Booking assistance enquiry recorded (Demo). No live ticket or hotel room has been reserved.",
    };

    return NextResponse.json(bookingRecord);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process booking action", detail: error?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
