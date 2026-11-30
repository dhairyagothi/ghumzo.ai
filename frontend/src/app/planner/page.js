import GhumzoPlanner from "../../components/planner/GhumzoPlanner";

export const metadata = {
  title: "Voice AI Travel Planner — GHUMZO",
  description:
    "Speak naturally in Hindi or English to plan, budget, and edit your Indian trip with Ghumzo.",
};

export default async function PlannerPage({ searchParams }) {
  const params = await searchParams;
  const tripId = params?.tripId || null;
  return <GhumzoPlanner initialTripId={tripId} />;
}
