/**
 * Ghumzo Intelligent Package Builder.
 * Combines normalised search offers into three customisable tiers:
 *   1. Budget Explorer
 *   2. Smart Balanced (Recommended)
 *   3. Comfort Plus
 *
 * All totals are computed transparently from the selected offers:
 *   Trip Total = Transport + Stay + Transfers + Activities
 *   Per Person = Trip Total / Travellers
 */

function pickCheapest(list = [], filterFn = () => true) {
  const filtered = list.filter(filterFn);
  const pool = filtered.length > 0 ? filtered : list;
  return [...pool].sort((a, b) => a.price.totalAmount - b.price.totalAmount)[0] || null;
}

function pickByTier(list = [], tier = "standard") {
  const match = list.filter((item) => item.tier === tier);
  if (match.length > 0) {
    return [...match].sort((a, b) => a.price.totalAmount - b.price.totalAmount)[0];
  }
  return pickCheapest(list);
}

export function computePackagePricing(components, travellers = 1) {
  const items = [
    components.transport,
    components.stay,
    components.cab,
    ...(components.activities || []),
  ].filter(Boolean);

  const totalAmount = items.reduce((sum, item) => sum + (item.price?.totalAmount || 0), 0);
  const perPersonAmount = Math.round(totalAmount / Math.max(1, travellers));

  return {
    totalAmount,
    perPersonAmount,
    breakdown: {
      transport: components.transport?.price?.totalAmount || 0,
      stay: components.stay?.price?.totalAmount || 0,
      cab: components.cab?.price?.totalAmount || 0,
      activities: (components.activities || []).reduce(
        (s, a) => s + (a.price?.totalAmount || 0),
        0
      ),
    },
  };
}

export function buildThreePackages({
  searchResults,
  travellers = 4,
  budget = 30000,
}) {
  const flights = searchResults?.flights || [];
  const buses = searchResults?.buses || [];
  const trains = searchResults?.trains || [];
  const hotels = searchResults?.hotels || [];
  const cabs = searchResults?.cabs || [];
  const activities = searchResults?.activities || [];

  const groundTransport = [...buses, ...trains];

  // Pack A: Budget Explorer (bus/train + budget stay + budget cab + 1-2 economical activities)
  const budgetComponents = {
    transport: pickCheapest(groundTransport.length ? groundTransport : flights),
    stay: pickByTier(hotels, "budget"),
    cab: pickByTier(cabs, "budget"),
    activities: [...activities]
      .sort((a, b) => a.price.totalAmount - b.price.totalAmount)
      .slice(0, 2),
  };

  // Pack B: Smart Balanced (cheapest flight or standard bus + standard stay + standard cab + 3 activities)
  const balancedComponents = {
    transport: pickCheapest(flights.length ? flights : groundTransport),
    stay: pickByTier(hotels, "standard"),
    cab: pickByTier(cabs, "budget"),
    activities: activities.slice(0, 3),
  };

  // Pack C: Comfort Plus (non-stop/standard+ flight + premium/best stay + SUV cab + 4 activities)
  const comfortComponents = {
    transport: pickByTier(flights.length ? flights : groundTransport, "standard"),
    stay: pickByTier(hotels, "premium"),
    cab: pickByTier(cabs, "premium"),
    activities: activities.slice(0, 4),
  };

  const packs = [
    {
      id: "budget-explorer",
      name: "Budget Explorer",
      badge: "Best for saving",
      description:
        "Lowest-cost transport, budget accommodation, and essential local experiences.",
      packageType: "ghumzo_assembled",
      components: budgetComponents,
      pricing: computePackagePricing(budgetComponents, travellers),
    },
    {
      id: "smart-balanced",
      name: "Smart Balanced",
      badge: "Recommended",
      description:
        "Balanced flight/travel timing, comfortable stay, and top-rated sightseeing.",
      packageType: "ghumzo_assembled",
      components: balancedComponents,
      pricing: computePackagePricing(balancedComponents, travellers),
    },
    {
      id: "comfort-plus",
      name: "Comfort Plus",
      badge: "More comfort",
      description:
        "Convenient flights, higher-comfort stay, SUV transfers, and curated experiences.",
      packageType: "ghumzo_assembled",
      components: comfortComponents,
      pricing: computePackagePricing(comfortComponents, travellers),
    },
  ];

  return packs.map((p) => ({
    ...p,
    withinBudget: budget ? p.pricing.totalAmount <= budget : true,
    isDemo: true,
  }));
}
