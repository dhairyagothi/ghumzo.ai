import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PlaceholderPage from "../../components/PlaceholderPage";

export default function PlanYourTripPage() {
  return (
    <>
      <Navbar />
      <PlaceholderPage
        eyebrow="Voice-First AI Planner"
        title="Speak your dream trip in Hindi or English."
        description="Ghumzo's voice-first travel planner listens to your requirements, asks smart follow-up questions, estimates your budget, and lets you edit your itinerary hands-free."
        links={[
          { label: "Open Voice Planner", href: "/planner" },
          { label: "View My Trips", href: "/my-trips" },
          { label: "Explore India", href: "/explore" },
        ]}
      />
      <Footer />
    </>
  );
}
