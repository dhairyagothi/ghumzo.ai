import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import PlaceholderPage from "../../components/PlaceholderPage";
export default function ExplorePage() { return <><Navbar /><PlaceholderPage eyebrow="Explore India" title="Find the place that feels like you." description="Destination discovery is coming next. Start with a guide placeholder below." links={[{ label: "Manali guide", href: "/explore/manali" }, { label: "Goa guide", href: "/explore/goa" }, { label: "Plan a custom trip", href: "/plan-your-trip" }]} /><Footer /></>; }
