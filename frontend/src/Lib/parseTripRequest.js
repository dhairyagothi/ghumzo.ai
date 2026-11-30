import { DESTINATIONS } from "./travelData";

const DESTINATION_ALIASES = {
  manali: ["manali", "मनाली"],
  goa: ["goa", "गोवा"],
  jaipur: ["jaipur", "जयपुर", "pink city"],
  udaipur: ["udaipur", "उदयपुर", "city of lakes"],
  rishikesh: ["rishikesh", "ऋषिकेश", "hrishikesh"],
  kerala: ["kerala", "केरल", "munnar", "alleppey", "kochi"],
};

const UNSUPPORTED_PLACES = [
  "shimla",
  "ladakh",
  "leh",
  "kashmir",
  "srinagar",
  "ooty",
  "darjeeling",
  "gangtok",
  "sikkim",
  "andaman",
  "varanasi",
  "mumbai",
  "bangalore",
  "bengaluru",
  "dubai",
  "bali",
  "thailand",
  "paris",
  "europe",
  "mussoorie",
  "nainital",
  "kasol",
  "spiti",
  "coorg",
  "pondicherry",
];

const NUMBER_WORDS = {
  one: 1,
  ek: 1,
  एक: 1,
  two: 2,
  do: 2,
  दो: 2,
  three: 3,
  teen: 3,
  तीन: 3,
  four: 4,
  char: 4,
  chaar: 4,
  चार: 4,
  five: 5,
  paanch: 5,
  panch: 5,
  पांच: 5,
  पाँच: 5,
  six: 6,
  chhe: 6,
  छह: 6,
  seven: 7,
  saat: 7,
  सात: 7,
  eight: 8,
  aath: 8,
  आठ: 8,
  nine: 9,
  nau: 9,
  नौ: 9,
  ten: 10,
  das: 10,
  दस: 10,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  bees: 20,
  बीस: 20,
  twentyfive: 25,
  thirty: 30,
  tees: 30,
  तीस: 30,
  forty: 40,
  chalis: 40,
  चालीस: 40,
  fifty: 50,
  pachas: 50,
  पचास: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
};

const INTEREST_KEYWORDS = {
  adventure: ["adventure", "trek", "rafting", "paragliding", "sports", "thrill", "रोमांच", "एडवेंचर"],
  nature: ["nature", "mountain", "mountains", "hill", "waterfall", "valley", "beach", "beaches", "lake", "backwater", "पहाड़", "प्रकृति"],
  food: ["food", "cafe", "cafes", "cuisine", "street food", "local food", "खाना", "फूड"],
  culture: ["culture", "temple", "fort", "palace", "heritage", "history", "aarti", "मंदिर", "किला"],
  relaxation: ["relax", "relaxed", "chill", "peaceful", "slow", "आराम", "शांति"],
  shopping: ["shopping", "market", "bazaar", "souvenir", "शॉपिंग", "बाज़ार"],
  family: ["family", "parents", "kids", "children", "परिवार", "फैमिली"],
};

function normalizeWordsToDigits(text) {
  let out = text.toLowerCase();
  out = out.replace(/twenty[\s-]five/g, "25");
  out = out.replace(/thirty[\s-]five/g, "35");
  out = out.replace(/forty[\s-]five/g, "45");

  for (const [word, num] of Object.entries(NUMBER_WORDS)) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$|[.,!?])`, "gi"), `$1${num}`);
  }
  return out;
}

export function extractDestination(rawText) {
  const lower = rawText.toLowerCase();
  for (const [id, aliases] of Object.entries(DESTINATION_ALIASES)) {
    if (aliases.some((alias) => lower.includes(alias))) {
      return id;
    }
  }
  return null;
}

export function detectUnsupportedPlace(rawText) {
  const lower = rawText.toLowerCase();
  for (const place of UNSUPPORTED_PLACES) {
    if (new RegExp(`\\b${place}\\b`, "i").test(lower)) {
      return place.charAt(0).toUpperCase() + place.slice(1);
    }
  }
  return null;
}

export function extractBudget(rawText) {
  const norm = normalizeWordsToDigits(rawText).replace(/,/g, "");

  // Match "30 thousand", "30 hazaar", "30k", "₹30000", "30000 rupees", "1.5 lakh"
  const lakhMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)\b/i);
  if (lakhMatch) {
    return Math.round(parseFloat(lakhMatch[1]) * 100000);
  }

  const thousandMatch = norm.match(/(\d+(?:\.\d+)?)\s*(?:k|thousand|hazaar|hazar|हज़ार|हजार)\b/i);
  if (thousandMatch) {
    return Math.round(parseFloat(thousandMatch[1]) * 1000);
  }

  const currencyMatch =
    norm.match(/(?:₹|rs\.?|inr)\s*(\d{3,6})/i) ||
    norm.match(/(\d{4,6})\s*(?:₹|rs\.?|rupees|rupaiye|रुपये|रुपए)/i) ||
    norm.match(/budget(?:\s+of|\s+is|\s+around|\s+hai|\s+to)?\s*(\d{4,6})/i);

  if (currencyMatch) {
    return parseInt(currencyMatch[1], 10);
  }

  return null;
}

export function extractBudgetType(rawText) {
  const lower = rawText.toLowerCase();
  if (
    /(per person|per head|each|per traveller|har ek|ek bande|प्रति व्यक्ति|हर एक)/i.test(lower)
  ) {
    return "per_person";
  }
  if (
    /(total|group budget|all of us|for all|combined|overall|sabka|kul|कुल)/i.test(lower)
  ) {
    return "total";
  }
  return null;
}

export function extractDays(rawText) {
  const norm = normalizeWordsToDigits(rawText);
  const match = norm.match(/(\d{1,2})\s*(?:-|\s)?(?:day|days|din|nights?|रात|दिन)\b/i);
  if (match) {
    const val = parseInt(match[1], 10);
    if (val >= 1 && val <= 14) return val;
  }
  if (/\bweekend\b/i.test(norm)) return 3;
  if (/\bweek\b/i.test(norm)) return 7;
  return null;
}

export function extractTravellers(rawText) {
  const norm = normalizeWordsToDigits(rawText);
  const match = norm.match(
    /(\d{1,2})\s*(?:friends?|people|persons?|travellers?|travelers?|members?|adults?|dost|log|लोग|दोस्त|साथी)\b/i
  );
  if (match) {
    const val = parseInt(match[1], 10);
    if (val >= 1 && val <= 20) return val;
  }
  if (/\bsolo\b|\balone\b|\bakela\b/i.test(norm)) return 1;
  if (/\bcouple\b|\bhoneymoon\b/i.test(norm)) return 2;
  return null;
}

export function extractStartingCity(rawText) {
  const match = rawText.match(/\bfrom\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
  if (match) return match[1];
  const seMatch = rawText.match(/\b([A-Za-z]+)\s+se\b/i);
  if (seMatch && !["din", "budget", "abhi", "aaram"].includes(seMatch[1].toLowerCase())) {
    return seMatch[1].charAt(0).toUpperCase() + seMatch[1].slice(1);
  }
  return null;
}

export function extractInterests(rawText) {
  const lower = rawText.toLowerCase();
  const found = [];
  for (const [interest, keywords] of Object.entries(INTEREST_KEYWORDS)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      found.push(interest);
    }
  }
  return found;
}

export function parseTripRequest(rawText) {
  const text = (rawText || "").trim();
  return {
    destination: extractDestination(text),
    unsupportedPlace: detectUnsupportedPlace(text),
    startingCity: extractStartingCity(text),
    days: extractDays(text),
    travellers: extractTravellers(text),
    budget: extractBudget(text),
    budgetType: extractBudgetType(text),
    interests: extractInterests(text),
  };
}

export function detectEditIntent(rawText, currentTrip) {
  const text = (rawText || "").trim();
  const lower = text.toLowerCase();
  const norm = normalizeWordsToDigits(text);

  // Live booking / price queries
  if (/(live price|book now|confirm booking|reserve|flight ticket|real[- ]?time|pnr|availability)/i.test(lower)) {
    return { type: "ask_live_booking" };
  }

  // Destination switch while trip exists
  const newDest = extractDestination(text);
  if (currentTrip && newDest && newDest !== currentTrip.destinationId) {
    if (/(change|switch|instead|replace|karo|badal|jaana hai)/i.test(lower)) {
      return { type: "change_destination", destinationId: newDest };
    }
  }

  // Make cheaper
  if (/(cheaper|reduce cost|lower budget|cut cost|budget[- ]?friendly|sasta|कम करो|सस्ता)/i.test(lower)) {
    const specificBudget = extractBudget(text);
    if (specificBudget) {
      return { type: "set_budget", budget: specificBudget };
    }
    return { type: "make_cheaper" };
  }

  // Explicit budget change
  if (/(reduce|increase|change|set|make|update|करो).*(budget|₹|rs|rupees|रुपये)/i.test(lower) || /^(?:₹|rs)?\s*\d{4,6}/i.test(norm)) {
    const newBudget = extractBudget(text);
    if (newBudget && currentTrip) {
      return { type: "set_budget", budget: newBudget, budgetType: extractBudgetType(text) };
    }
  }

  // Add day(s)
  if (/(add|extra|more|extend|badha|aur).*(day|days|din|दिन)/i.test(lower)) {
    const countMatch = norm.match(/(\d+)\s*(?:more\s*)?(?:day|days|din|दिन)/i);
    const delta = countMatch ? parseInt(countMatch[1], 10) : 1;
    return { type: "add_days", delta: Math.min(delta, 5) };
  }

  // Remove day(s)
  if (/(remove|reduce|less|shorten|kam).*(day|days|din|दिन)/i.test(lower)) {
    const countMatch = norm.match(/(\d+)\s*(?:day|days|din|दिन)/i);
    const delta = countMatch ? parseInt(countMatch[1], 10) : 1;
    return { type: "remove_days", delta };
  }

  // Remove shopping or specific interest
  if (/(remove|skip|drop|no|hata|मत).*(shopping|market|bazaar|adventure|trek)/i.test(lower)) {
    if (/shopping|market|bazaar/i.test(lower)) return { type: "remove_interest", interest: "shopping" };
    if (/adventure|trek|rafting/i.test(lower)) return { type: "remove_interest", interest: "adventure" };
  }

  // Add interest
  if (/(include|add|more|want|like|शामिल).*(adventure|local food|food|culture|nature|relax)/i.test(lower)) {
    if (/adventure/i.test(lower)) return { type: "add_interest", interest: "adventure" };
    if (/food/i.test(lower)) return { type: "add_interest", interest: "food" };
    if (/culture/i.test(lower)) return { type: "add_interest", interest: "culture" };
    if (/nature/i.test(lower)) return { type: "add_interest", interest: "nature" };
  }

  // Cheaper hotel / budget stay
  if (/(budget stay|cheaper hotel|hostel|replace.*hotel|sasta hotel)/i.test(lower)) {
    return { type: "set_stay_tier", tier: "budget" };
  }

  // Family-friendly
  if (/(family|parents|kids|children|परिवार|फैमिली)/i.test(lower)) {
    return { type: "make_family_friendly" };
  }

  // Relaxed itinerary
  if (/(relax|relaxed|slow|less hectic|chill|आराम)/i.test(lower)) {
    return { type: "make_relaxed" };
  }

  return null;
}

export function getSupportedDestinationNames() {
  return Object.values(DESTINATIONS).map((d) => d.name);
}
