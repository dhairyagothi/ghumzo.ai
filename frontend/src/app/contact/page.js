import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PlaceholderPage from "../../components/PlaceholderPage";
export default function ContactPage() { return <><Navbar /><PlaceholderPage eyebrow="We’re here to help" title="Let’s talk about your next trip." description="Contact options, support hours and the enquiry form will be added here." links={[{ label: "Start planning", href: "/plan-your-trip" }, { label: "Read FAQs", href: "/faqs" }, { label: "Back to home", href: "/" }]} /><Footer /></>; }
