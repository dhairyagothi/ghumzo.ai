import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PlaceholderPage from "../../components/PlaceholderPage";
export default function ServicesPage() { return <><Navbar /><PlaceholderPage eyebrow="Travel services" title="Everything for a smoother journey." description="Planning, comparing, booking and support — your future travel toolkit starts here." links={[{ label: "Plan your trip", href: "/plan-your-trip" }, { label: "Browse packages", href: "/packages" }, { label: "How it works", href: "/how-it-works" }]} /><Footer /></>; }
