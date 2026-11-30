import { DESTINATIONS } from "./travelData";
import {
  detectEditIntent,
  extractBudget,
  extractBudgetType,
  extractDays,
  extractDestination,
  extractTravellers,
  getSupportedDestinationNames,
  parseTripRequest,
} from "./parseTripRequest";

function formatINR(num) {
  return `₹${Math.round(num).toLocaleString("en-IN")}`;
}

export function buildBudgetBreakdown({
  dest,
  days,
  travellers,
  totalBudget,
  stayTier = "standard",
  relaxed = false,
}) {
  const nights = Math.max(1, days - 1);

  // Stay share depends on tier
  const stayWeight = stayTier === "budget" ? 0.28 : stayTier === "premium" ? 0.38 : 0.33;
  const foodWeight = 0.18;
  const transportWeight = 0.14;
  const activityWeight = relaxed ? 0.08 : 0.12;
  const travelWeight = 0.16;

  let stay = Math.round((totalBudget * stayWeight) / 100) * 100;
  let food = Math.round((totalBudget * foodWeight) / 100) * 100;
  let localTransport = Math.round((totalBudget * transportWeight) / 100) * 100;
  let activities = Math.round((totalBudget * activityWeight) / 100) * 100;
  let travelToDest = Math.round((totalBudget * travelWeight) / 100) * 100;

  // Ensure positive floor for small budgets
  stay = Math.max(stay, nights * travellers * 400);
  const sumSoFar = stay + food + localTransport + activities + travelToDest;
  let other = totalBudget - sumSoFar;

  if (other < 500) {
    // Rebalance proportionally so total matches target budget cleanly
    const scale = totalBudget / (sumSoFar + 1000);
    stay = Math.round((stay * scale) / 100) * 100;
    food = Math.round((food * scale) / 100) * 100;
    localTransport = Math.round((localTransport * scale) / 100) * 100;
    activities = Math.round((activities * scale) / 100) * 100;
    travelToDest = Math.round((travelToDest * scale) / 100) * 100;
    other = Math.max(500, totalBudget - (stay + food + localTransport + activities + travelToDest));
  }

  const grandTotal = stay + food + localTransport + activities + travelToDest + other;

  return {
    total: grandTotal,
    perPerson: Math.round(grandTotal / Math.max(1, travellers)),
    categories: [
      { key: "stay", label: "Stay", amount: stay, color: "#1e2a5e" },
      { key: "food", label: "Food", amount: food, color: "#f28c1e" },
      { key: "localTransport", label: "Local transport", amount: localTransport, color: "#3b82f6" },
      { key: "activities", label: "Activities", amount: activities, color: "#10b981" },
      { key: "travelToDest", label: "Travel to destination", amount: travelToDest, color: "#8b5cf6" },
      { key: "other", label: "Other expenses", amount: other, color: "#64748b" },
    ],
  };
}

export function buildItineraryDays({
  dest,
  days,
  travellers,
  interests = [],
  excludedInterests = [],
  familyFriendly = false,
  relaxed = false,
  stayTier = "standard",
}) {
  let pool = [...dest.activities];

  if (familyFriendly) {
    pool = pool.filter((a) => a.familyFriendly !== false);
  }
  if (excludedInterests.length > 0) {
    pool = pool.filter((a) => !excludedInterests.includes(a.category));
  }
  if (stayTier === "budget") {
    // Prefer budget/standard activities first
    pool.sort((a, b) => a.costPerPerson - b.costPerPerson);
  } else if (interests.length > 0) {
    pool.sort((a, b) => {
      const aMatch = interests.includes(a.category) ? 1 : 0;
      const bMatch = interests.includes(b.category) ? 1 : 0;
      return bMatch - aMatch;
    });
  }

  if (pool.length === 0) {
    pool = [...dest.activities];
  }

  const perDayCount = relaxed ? 1 : 2;
  const result = [];
  let cursor = 0;

  for (let d = 1; d <= days; d += 1) {
    const dayItems = [];
    if (d === 1) {
      dayItems.push(pool[0]);
      if (!relaxed && pool.length > 1) {
        dayItems.push(pool[1]);
        cursor = 2;
      } else {
        cursor = 1;
      }
    } else if (d === days) {
      const departurePick =
        pool.find((a) => a.category === "shopping" || a.category === "food") ||
        pool[cursor % pool.length];
      dayItems.push({
        ...departurePick,
        name:
          departurePick.category === "shopping"
            ? departurePick.name
            : `Morning Leisure & Departure from ${dest.name}`,
        time: "9:30 AM",
      });
    } else {
      for (let slot = 0; slot < perDayCount; slot += 1) {
        const item = pool[cursor % pool.length];
        if (!dayItems.some((x) => x.id === item.id)) {
          dayItems.push(item);
        }
        cursor += 1;
      }
    }

    const dayEstimatedTotal = dayItems.reduce(
      (sum, act) => sum + act.costPerPerson * travellers,
      0
    );

    const dayTitles = [
      `Arrival & First Impressions in ${dest.name}`,
      `${dest.name} Highlights & Local Culture`,
      `${dest.bestFor[0] || "Signature"} Experience Day`,
      `Scenic Exploration & Local Flavours`,
      `Souvenirs, Breakfast & Return Journey`,
    ];

    const dayTransportOptions = [
      { id: "cab", mode: "Private Cab", costPerDay: 1800, note: "Door-to-door comfort" },
      { id: "shared", mode: "Shared Taxi / Bus", costPerDay: 450, note: "Best value for groups" },
      { id: "rental", mode: "Rental Scooter / Bike", costPerDay: 500, note: "Flexible local stops" },
      { id: "walk", mode: "Walking + Local Auto", costPerDay: 250, note: "Great for nearby markets" },
    ];

    const routeStops = dayItems.map((a) => a.name.split("&")[0].trim());
    const suggestedRoute =
      d === 1
        ? `Arrival → Selected Stay → ${routeStops.join(" → ")}`
        : d === days
        ? `Selected Stay → ${routeStops.join(" → ")} → Departure`
        : `Selected Stay → ${routeStops.join(" → ")} → Return to Stay`;

    result.push({
      day: d,
      title:
        d === 1
          ? dayTitles[0]
          : d === days
          ? dayTitles[4]
          : dayTitles[(d - 1) % 3 + 1],
      suggestedRoute,
      activities: dayItems.map((act, idx) => ({
        ...act,
        distanceFromPrev: idx === 0 ? "1.5–4 km from stay" : "2–6 km from previous stop",
        estimatedGroupCost: act.costPerPerson * travellers,
      })),
      transportOptions: dayTransportOptions,
      foodOptions: dest.recommendations?.food || [],
      stayOptions: dest.recommendations?.stays || [],
      dailyEstimate: dayEstimatedTotal,
    });
  }

  return result;
}

export function generateTripPlan(draft) {
  const dest = DESTINATIONS[draft.destinationId] || DESTINATIONS.manali;
  const days = Math.max(1, Math.min(14, draft.days || 4));
  const travellers = Math.max(1, Math.min(20, draft.travellers || 2));
  const stayTier = draft.stayTier || "standard";

  const rawTotalBudget =
    draft.budgetType === "per_person"
      ? (draft.budget || dest.dailyBasePerPerson * days) * travellers
      : draft.budget || dest.dailyBasePerPerson * days * travellers;

  const budgetBreakdown = buildBudgetBreakdown({
    dest,
    days,
    travellers,
    totalBudget: rawTotalBudget,
    stayTier,
    relaxed: Boolean(draft.relaxed),
  });

  const itinerary = buildItineraryDays({
    dest,
    days,
    travellers,
    interests: draft.interests || [],
    excludedInterests: draft.excludedInterests || [],
    familyFriendly: Boolean(draft.familyFriendly),
    relaxed: Boolean(draft.relaxed),
    stayTier,
  });

  const stays = [...dest.recommendations.stays].sort((a, b) => {
    if (stayTier === "budget") return a.numericPerNight - b.numericPerNight;
    return 0;
  });

  return {
    id: draft.id || `trip-${Date.now()}`,
    destinationId: dest.id,
    destination: dest.name,
    state: dest.state,
    tagline: dest.tagline,
    image: dest.image,
    startingCity: draft.startingCity || "Delhi",
    days,
    travellers,
    totalBudget: budgetBreakdown.total,
    perPersonBudget: budgetBreakdown.perPerson,
    budgetType: draft.budgetType || "total",
    interests:
      draft.interests && draft.interests.length > 0
        ? draft.interests
        : dest.bestFor.slice(0, 3).map((s) => s.toLowerCase()),
    excludedInterests: draft.excludedInterests || [],
    familyFriendly: Boolean(draft.familyFriendly),
    relaxed: Boolean(draft.relaxed),
    stayTier,
    itinerary,
    budgetBreakdown,
    recommendations: {
      ...dest.recommendations,
      stays,
    },
    updatedAt: new Date().toISOString(),
    isDemo: true,
  };
}

export function processUserTurn({
  message,
  draftTrip,
  currentTrip,
  pendingQuestion,
  lang = "en-IN",
}) {
  const isHi = lang === "hi-IN";
  const text = (message || "").trim();

  if (!text) {
    return {
      reply: isHi
        ? "कृपया अपनी यात्रा के बारे में बताएं — जैसे कहाँ जाना है, कितने दिन और बजट कितना है।"
        : "Please tell me a little about your trip — where you'd like to go, for how many days, and your budget.",
      draftTrip,
      currentTrip,
      pendingQuestion,
      quickReplies: [],
    };
  }

  // Handle pending destination switch confirmation
  if (pendingQuestion?.type === "confirm_destination_switch") {
    const yes = /^(yes|yeah|haan|ha|ok|sure|confirm|हाँ|जी)/i.test(text);
    const no = /^(no|nah|nahi|cancel|नहीं)/i.test(text);
    if (yes) {
      const nextDraft = {
        ...draftTrip,
        destinationId: pendingQuestion.destinationId,
      };
      const updatedTrip = generateTripPlan(nextDraft);
      return {
        reply: isHi
          ? `बिल्कुल! मैंने आपकी ${updatedTrip.days}-दिन की ${updatedTrip.destination} यात्रा ${updatedTrip.travellers} लोगों के लिए ${formatINR(updatedTrip.totalBudget)} के अनुमानित बजट में तैयार कर दी है।`
          : `Done! I've switched your plan to ${updatedTrip.destination} for ${updatedTrip.days} days (${updatedTrip.travellers} travellers) with an illustrative budget of ${formatINR(updatedTrip.totalBudget)}.`,
        draftTrip: nextDraft,
        currentTrip: updatedTrip,
        pendingQuestion: null,
        changeSummary: {
          previousCost: currentTrip?.totalBudget || updatedTrip.totalBudget,
          newCost: updatedTrip.totalBudget,
          notes: [`Switched destination to ${updatedTrip.destination}`, "Regenerated day-wise itinerary and demo budget"],
        },
        quickReplies: ["Make it cheaper", "Add one more day", "Make it family-friendly"],
      };
    }
    if (no) {
      return {
        reply: isHi
          ? `ठीक है, हम ${currentTrip.destination} की योजना ही रखेंगे। आप इसमें क्या बदलना चाहेंगे?`
          : `Got it, keeping your ${currentTrip.destination} plan as is. What would you like to adjust?`,
        draftTrip,
        currentTrip,
        pendingQuestion: null,
        quickReplies: ["Make it cheaper", "Add one more day"],
      };
    }
  }

  // Handle pending total vs per-person budget clarification
  if (pendingQuestion?.type === "clarify_budget_type") {
    const detectedType = extractBudgetType(text);
    const detectedBudget = extractBudget(text);
    const nextDraft = { ...draftTrip };
    if (detectedBudget) nextDraft.budget = detectedBudget;
    if (detectedType) {
      nextDraft.budgetType = detectedType;
    } else if (/total|all|group|sab|कुल/i.test(text)) {
      nextDraft.budgetType = "total";
    } else if (/person|each|head|bande|व्यक्ति/i.test(text)) {
      nextDraft.budgetType = "per_person";
    } else {
      nextDraft.budgetType = "total";
    }

    const plan = generateTripPlan(nextDraft);
    return {
      reply: isHi
        ? `समझ गया! मैं ${formatINR(plan.perPersonBudget)} प्रति व्यक्ति (कुल ${formatINR(plan.totalBudget)}) के हिसाब से आपकी ${plan.days}-दिन की ${plan.destination} यात्रा तैयार कर रहा हूँ। दाईं ओर आपका पूरा प्लान और बजट देख सकते हैं।`
        : `Got it. I'll plan around ${formatINR(plan.perPersonBudget)} per person (${formatINR(plan.totalBudget)} total). Here is your ${plan.days}-day ${plan.destination} plan with illustrative demo estimates!`,
      draftTrip: nextDraft,
      currentTrip: plan,
      pendingQuestion: null,
      quickReplies: [
        "Make it cheaper",
        "Add one more day",
        "Include adventure activities",
        "Replace hotel with a budget stay",
      ],
    };
  }

  // If a trip already exists, check for conversational edit intents first
  if (currentTrip) {
    const edit = detectEditIntent(text, currentTrip);
    if (edit) {
      if (edit.type === "ask_live_booking") {
        return {
          reply: isHi
            ? "यह एक हैकथॉन प्रोटोटाइप है, इसलिए इसमें लाइव टिकट कीमतें या कन्फ़र्म बुकिंग उपलब्ध नहीं हैं। आप नीचे सुझाए गए विकल्प देख सकते हैं और असली बुकिंग संबंधित ट्रैवल वेबसाइट पर कर सकते हैं।"
            : "This prototype uses illustrative demo estimates only — live prices and confirmed bookings are not connected yet. You can review the curated stay and travel options in the Recommendations tab.",
          draftTrip,
          currentTrip,
          pendingQuestion: null,
          quickReplies: ["Show cheaper hotels", "Make it cheaper"],
        };
      }

      if (edit.type === "change_destination") {
        const targetName = DESTINATIONS[edit.destinationId]?.name || edit.destinationId;
        return {
          reply: isHi
            ? `क्या आप वाकई अपनी मौजूदा ${currentTrip.destination} योजना को बदलकर ${targetName} के लिए नया प्लान बनाना चाहते हैं?`
            : `Would you like me to replace your current ${currentTrip.destination} itinerary with a new plan for ${targetName}?`,
          draftTrip,
          currentTrip,
          pendingQuestion: {
            type: "confirm_destination_switch",
            destinationId: edit.destinationId,
          },
          quickReplies: [`Yes, switch to ${targetName}`, "No, keep current trip"],
        };
      }

      const prevCost = currentTrip.totalBudget;
      const nextDraft = {
        ...draftTrip,
        destinationId: currentTrip.destinationId,
        days: currentTrip.days,
        travellers: currentTrip.travellers,
        budget: currentTrip.totalBudget,
        budgetType: "total",
        interests: [...currentTrip.interests],
        excludedInterests: [...(currentTrip.excludedInterests || [])],
        familyFriendly: currentTrip.familyFriendly,
        relaxed: currentTrip.relaxed,
        stayTier: currentTrip.stayTier,
      };
      const notes = [];

      if (edit.type === "make_cheaper") {
        nextDraft.budget = Math.max(4000, Math.round((currentTrip.totalBudget * 0.82) / 500) * 500);
        nextDraft.stayTier = "budget";
        notes.push("Switched stay suggestions to budget-friendly options");
        notes.push("Reduced estimated total trip cost by ~18%");
      } else if (edit.type === "set_budget") {
        nextDraft.budget = edit.budget;
        nextDraft.budgetType = edit.budgetType || "total";
        notes.push(`Updated target budget to ${formatINR(edit.budget)}`);
      } else if (edit.type === "add_days") {
        nextDraft.days = Math.min(14, currentTrip.days + edit.delta);
        nextDraft.budget = Math.round(
          (currentTrip.totalBudget / currentTrip.days) * nextDraft.days
        );
        notes.push(`Extended trip from ${currentTrip.days} to ${nextDraft.days} days`);
        notes.push("Recalculated daily stay, food, and activity estimates");
      } else if (edit.type === "remove_days") {
        nextDraft.days = Math.max(1, currentTrip.days - edit.delta);
        nextDraft.budget = Math.round(
          (currentTrip.totalBudget / currentTrip.days) * nextDraft.days
        );
        notes.push(`Shortened trip from ${currentTrip.days} to ${nextDraft.days} days`);
      } else if (edit.type === "remove_interest") {
        if (!nextDraft.excludedInterests.includes(edit.interest)) {
          nextDraft.excludedInterests.push(edit.interest);
        }
        nextDraft.interests = nextDraft.interests.filter((i) => i !== edit.interest);
        notes.push(`Removed ${edit.interest} stops from the itinerary`);
      } else if (edit.type === "add_interest") {
        nextDraft.excludedInterests = nextDraft.excludedInterests.filter((i) => i !== edit.interest);
        if (!nextDraft.interests.includes(edit.interest)) {
          nextDraft.interests.push(edit.interest);
        }
        notes.push(`Prioritised ${edit.interest} experiences in your daily plan`);
      } else if (edit.type === "set_stay_tier") {
        nextDraft.stayTier = edit.tier;
        nextDraft.budget = Math.round((currentTrip.totalBudget * 0.9) / 500) * 500;
        notes.push("Replaced stay recommendations with budget-friendly stays");
      } else if (edit.type === "make_family_friendly") {
        nextDraft.familyFriendly = true;
        notes.push("Filtered activities to be family-friendly and comfortable");
      } else if (edit.type === "make_relaxed") {
        nextDraft.relaxed = true;
        notes.push("Reduced activities per day for a relaxed pace");
      }

      const updatedTrip = generateTripPlan(nextDraft);
      const changeSummary = {
        previousCost: prevCost,
        newCost: updatedTrip.totalBudget,
        notes,
      };

      return {
        reply: isHi
          ? `मैंने आपकी ${updatedTrip.destination} यात्रा अपडेट कर दी है: ${notes.join("। ")}। नया अनुमानित बजट ${formatINR(updatedTrip.totalBudget)} (${formatINR(updatedTrip.perPersonBudget)} प्रति व्यक्ति) है।`
          : `I've updated your ${updatedTrip.destination} trip: ${notes.join(". ")}. Your new estimated total is ${formatINR(updatedTrip.totalBudget)} (${formatINR(updatedTrip.perPersonBudget)} per person).`,
        draftTrip: nextDraft,
        currentTrip: updatedTrip,
        pendingQuestion: null,
        changeSummary,
        quickReplies: [
          "Add one more day",
          "Make it cheaper",
          "Remove shopping places",
          "Make it relaxed",
        ],
      };
    }
  }

  // Otherwise, parse as a new or ongoing trip request
  const parsed = parseTripRequest(text);

  if (parsed.unsupportedPlace && !parsed.destination) {
    return {
      reply: isHi
        ? `इस प्रोटोटाइप में अभी ${getSupportedDestinationNames().join(", ")} के लिए विस्तृत डेटा उपलब्ध है। क्या आप इनमें से किसी एक जगह की योजना बनाना चाहेंगे?`
        : `In this Round 2 prototype, I have curated demo itineraries for ${getSupportedDestinationNames().join(", ")}. ${parsed.unsupportedPlace} isn't in the demo dataset yet — would you like to plan for Manali, Goa, Jaipur, Udaipur, Rishikesh, or Kerala instead?`,
      draftTrip,
      currentTrip,
      pendingQuestion: null,
      quickReplies: ["Plan 5 days in Manali for 4 friends, ₹30,000", "Plan 3 days in Goa for ₹18,000"],
    };
  }

  const nextDraft = {
    ...(draftTrip || {}),
    destinationId: parsed.destination || draftTrip?.destinationId || null,
    startingCity: parsed.startingCity || draftTrip?.startingCity || "Delhi",
    days: parsed.days || draftTrip?.days || null,
    travellers: parsed.travellers || draftTrip?.travellers || null,
    budget: parsed.budget || draftTrip?.budget || null,
    budgetType: parsed.budgetType || draftTrip?.budgetType || null,
    interests:
      parsed.interests.length > 0
        ? Array.from(new Set([...(draftTrip?.interests || []), ...parsed.interests]))
        : draftTrip?.interests || [],
  };

  // Ask follow-up questions if essential details are missing
  if (!nextDraft.destinationId) {
    const wantsMountainsOrCold = /(mountain|snow|cold|hill|peaceful|trek|pahad)/i.test(text);
    const wantsBeach = /(beach|sea|coast|island|party|goa)/i.test(text);
    const wantsHeritage = /(fort|palace|heritage|culture|royal|temple|family)/i.test(text);

    if (/(haven't decided|not decided|undecided|suggest|where should)/i.test(text) || wantsMountainsOrCold || wantsBeach || wantsHeritage) {
      let suggestionText = "I can help you pick! ";
      let chips = ["Manali for 5 days", "Goa for 3 days", "Udaipur family trip"];
      if (wantsMountainsOrCold) {
        suggestionText =
          "For cool mountain views and nature, I'd suggest **Manali** (snow valleys, cafes, adventure) or **Rishikesh** (riverfront, forest hikes, peaceful). Which one feels closer to what you want?";
        chips = ["Manali for 5 days", "Rishikesh for 3 days"];
      } else if (wantsBeach) {
        suggestionText =
          "For coastal vibes, **Goa** (beaches, forts, seafood) or **Kerala** (backwaters & serene beaches) are great fits. Which would you like to explore?";
        chips = ["Goa for 4 days", "Kerala for 5 days"];
      } else if (wantsHeritage) {
        suggestionText =
          "For heritage and family-friendly culture, **Udaipur** (lakes & palaces) and **Jaipur** (royal forts & bazaars) are wonderful. Which sounds better?";
        chips = ["Udaipur for 4 days", "Jaipur for 3 days"];
      } else {
        suggestionText =
          "No problem! Tell me what kind of vibe you're looking for — mountains, beaches, heritage, or adventure — or pick one of these popular getaways:";
      }

      return {
        reply: isHi
          ? `कोई बात नहीं! आप पहाड़, समुद्र तट, या विरासत — किस तरह की जगह पसंद करेंगे? या इनमें से चुनें: मनाली, गोवा, उदयपुर, जयपुर, ऋषिकेश, केरल।`
          : suggestionText,
        draftTrip: nextDraft,
        currentTrip,
        pendingQuestion: { type: "missing_destination" },
        quickReplies: chips,
      };
    }

    return {
      reply: isHi
        ? `ज़रूर! आप कहाँ घूमने जाना चाहते हैं? (जैसे मनाली, गोवा, जयपुर, उदयपुर, ऋषिकेश या केरल)`
        : `I'd love to help plan that! Which destination are you thinking of — or should I suggest one based on your vibe?`,
      draftTrip: nextDraft,
      currentTrip,
      pendingQuestion: { type: "missing_destination" },
      quickReplies: ["Manali for 5 days", "Goa for 3 days", "Suggest a peaceful mountain trip"],
    };
  }

  const destName = DESTINATIONS[nextDraft.destinationId].name;

  if (!nextDraft.days) {
    return {
      reply: isHi
        ? `${destName} बहुत बढ़िया पसंद है! आप कितने दिनों की यात्रा करना चाहते हैं और कितने लोग जा रहे हैं?`
        : `${destName} sounds great! How many days are you planning for, and how many people are travelling?`,
      draftTrip: nextDraft,
      currentTrip,
      pendingQuestion: { type: "missing_days" },
      quickReplies: ["5 days for 4 friends", "3 days for 2 people"],
    };
  }

  if (!nextDraft.travellers) {
    nextDraft.travellers = 2; // reasonable default only if days & budget are provided, or ask if budget is also missing
  }

  if (!nextDraft.budget) {
    return {
      reply: isHi
        ? `${destName} की ${nextDraft.days} दिनों की यात्रा के लिए आपका अनुमानित बजट क्या है?`
        : `Awesome! What is your approximate budget for this ${nextDraft.days}-day ${destName} trip?`,
      draftTrip: nextDraft,
      currentTrip,
      pendingQuestion: { type: "missing_budget" },
      quickReplies: ["₹30,000 total", "₹15,000 total", "₹8,000 per person"],
    };
  }

  // Ask total vs per-person if travellers > 1 and budgetType wasn't specified
  if (nextDraft.travellers > 1 && !nextDraft.budgetType) {
    return {
      reply: isHi
        ? `बहुत बढ़िया! क्या ${formatINR(nextDraft.budget)} सभी ${nextDraft.travellers} लोगों का कुल बजट है या प्रति व्यक्ति?`
        : `Sounds exciting! Is ${formatINR(nextDraft.budget)} your total group budget for all ${nextDraft.travellers} travellers, or the budget per person?`,
      draftTrip: nextDraft,
      currentTrip,
      pendingQuestion: { type: "clarify_budget_type" },
      quickReplies: [
        `Total budget for all ${nextDraft.travellers}`,
        "Budget per person",
      ],
    };
  }

  // All required details present — generate trip!
  if (!nextDraft.budgetType) nextDraft.budgetType = "total";
  const plan = generateTripPlan(nextDraft);

  return {
    reply: isHi
      ? `शानदार! मैंने ${plan.travellers} लोगों के लिए ${plan.days} दिनों की ${plan.destination} यात्रा तैयार की है। कुल अनुमानित बजट ${formatINR(plan.totalBudget)} (${formatINR(plan.perPersonBudget)} प्रति व्यक्ति) है। आप दाईं ओर दिन-वार प्लान और बजट देख सकते हैं।`
      : `Here is your ${plan.days}-day ${plan.destination} itinerary for ${plan.travellers} ${plan.travellers === 1 ? "traveller" : "travellers"} around ${formatINR(plan.totalBudget)} total (${formatINR(plan.perPersonBudget)} per person). You can ask me to make it cheaper, add a day, or swap activities!`,
    draftTrip: nextDraft,
    currentTrip: plan,
    pendingQuestion: null,
    quickReplies: [
      "Make it cheaper",
      "Add one more day",
      "Include adventure activities",
      "Replace hotel with a budget stay",
    ],
  };
}
