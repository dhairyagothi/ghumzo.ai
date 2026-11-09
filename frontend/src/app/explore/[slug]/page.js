import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import PlaceholderPage from "../../../components/PlaceholderPage";
export default async function DestinationPage({ params }) { const { slug } = await params; const name = slug.charAt(0).toUpperCase() + slug.slice(1); return <><Navbar /><PlaceholderPage eyebrow="Travel guide" title={`${name} is on your map.`} description={`The ${name} destination guide will include places to stay, things to do, local tips and suggested itineraries.`} links={[{ label: "Explore more places", href: "/explore" }, { label: "Plan this trip", href: "/plan-your-trip" }, { label: "View packages", href: "/packages" }]} /><Footer /></>; }
