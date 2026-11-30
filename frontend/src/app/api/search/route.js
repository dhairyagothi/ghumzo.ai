import { NextResponse } from "next/server";
import { orchestrateTripSearch } from "../../../lib/search/orchestrator";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      origin = "Delhi",
      destinationId = "manali",
      days = 5,
      travellers = 4,
      categories,
    } = body || {};

    const payload = await orchestrateTripSearch({
      origin,
      destinationId,
      days: Number(days) || 5,
      travellers: Number(travellers) || 4,
      categories,
    });

    return NextResponse.json(payload);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to run travel search", detail: error?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
