import { NextResponse } from "next/server";
import { orchestrateTripSearch } from "../../../../lib/search/orchestrator";
import { buildThreePackages } from "../../../../lib/packages/builder";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      origin = "Delhi",
      destinationId = "manali",
      days = 5,
      travellers = 4,
      budget = 30000,
    } = body || {};

    const searchData = await orchestrateTripSearch({
      origin,
      destinationId,
      days: Number(days) || 5,
      travellers: Number(travellers) || 4,
    });

    const packages = buildThreePackages({
      searchResults: searchData.results,
      travellers: Number(travellers) || 4,
      budget: Number(budget) || 30000,
    });

    return NextResponse.json({
      mode: searchData.mode,
      checkedAt: searchData.checkedAt,
      packages,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to build packages", detail: error?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
