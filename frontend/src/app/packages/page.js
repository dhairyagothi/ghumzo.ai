import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PlaceholderPage from "../../components/PlaceholderPage";
export default function PackagesPage() { return <><Navbar /><PlaceholderPage eyebrow="Curated packages" title="A trip that fits your way of travelling." description="Starter, smart and concierge packages will live here. For now, choose a direction and we’ll keep the route ready." links={[{ label: "Adventure trips", href: "/explore/manali" }, { label: "Beach escapes", href: "/explore/goa" }, { label: "Build my trip", href: "/plan-your-trip" }]} /><Footer /></>; }
