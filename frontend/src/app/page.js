import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import Why from "../components/Why";
import Booking from "../components/Booking";
import Deals from "../components/Deals";
import Packages from "../components/Package";
import Journey from "../components/Journey";
import CTA from "../components/CTA";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <main id="top">
      <Navbar />
      <Hero />
      <Marquee />
      <Why />
      <Booking />
      <Deals />
      <Packages />
      <Journey />
      <CTA />
      <Footer />
    </main>
  );
}
