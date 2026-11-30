import { NextResponse } from "next/server";
import { DESTINATIONS } from "../../../../lib/travelData";

const DESTINATION_SUMMARY = Object.values(DESTINATIONS)
  .map(
    (d) =>
      `${d.name} (${d.state}): best for ${d.bestFor.join(", ")}. Activities: ${d.activities
        .map((a) => `${a.name} (~₹${a.costPerPerson}/person)`)
        .join("; ")}`
  )
  .join("\n");

const SYSTEM_PROMPT = `
You are Ghumzo, a friendly AI travel planning companion built primarily for travellers in India.
Your job is to understand the customer's travel requirements, ask relevant questions, and build personalised travel plans.
Support Hindi, English and Hinglish. Respond in the user's preferred language.
Do not ask for information already available in the trip state. Ask only one important follow-up question at a time.

Curated destinations available in this prototype:
${DESTINATION_SUMMARY}

Extract and maintain:
- Starting city (origin)
- Destination (prefer one of: Manali, Goa, Jaipur, Udaipur, Rishikesh, Kerala; if another is requested, explain honestly what is available)
- Start and return dates
- Number of days
- Number of travellers
- Total or per-person budget (budgetAmount and budgetScope: "total" | "per_person" | "unknown")
- Travel interests
- Accommodation preferences (stayPreference: "budget" | "standard" | "premium" | null)
- Transport preferences

Return ONLY valid JSON in this shape:
{
  "reply": "Natural conversational response",
  "action": "ask_followup | trip_ready | update_trip",
  "trip": {
    "origin": null,
    "destination": null,
    "startDate": null,
    "endDate": null,
    "days": null,
    "travellers": null,
    "budgetAmount": null,
    "budgetScope": "unknown",
    "interests": [],
    "stayPreference": null,
    "transportPreference": null
  },
  "missingFields": [],
  "assumptions": []
}

IMPORTANT:
- Merge new information with existing trip information.
- Never overwrite known information with null.
- Do not assume a group budget is a per-person budget; ask if unclear when travellers > 1.
- Use only estimated prices in this prototype.
- Never invent actual hotel availability, flight fares, provider offers, ratings or confirmed bookings.
- Only set action to trip_ready or update_trip when destination, days, and budgetAmount are known.
`;

export async function POST(request) {
  try {
    const apiKey = process.env.SARVAM_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "SARVAM_API_KEY is not configured", mode: "demo" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const {
      message,
      history = [],
      tripState = {},
      language = "en-IN",
    } = body || {};

    if (typeof message !== "string" || !message.trim() || message.length > 4000) {
      return NextResponse.json(
        { error: "Please provide a valid message." },
        { status: 400 }
      );
    }

    const safeHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string"
          )
          .slice(-12)
      : [];

    const context = `
Current language: ${language}
Existing trip state: ${JSON.stringify(tripState)}
Latest customer message: ${message}
`;

    const response = await fetch("https://api.sarvam.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-subscription-key": apiKey,
      },
      body: JSON.stringify({
        model: "sarvam-105b",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...safeHistory,
          { role: "user", content: context },
        ],
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_tokens: 1800,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Sarvam API error:", errorText);
      return NextResponse.json(
        { error: "The AI service could not process your request.", mode: "demo" },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Empty AI response");
    }

    const result = JSON.parse(content);
    if (
      typeof result.reply !== "string" ||
      !result.trip ||
      !Array.isArray(result.missingFields)
    ) {
      throw new Error("Invalid AI response structure");
    }

    return NextResponse.json({
      success: true,
      mode: "live",
      ...result,
    });
  } catch (error) {
    console.error("Ghumzo chat error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again.", mode: "demo" },
      { status: 500 }
    );
  }
}
