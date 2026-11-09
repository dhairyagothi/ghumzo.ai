import { Bricolage_Grotesque, Manrope, Caveat } from "next/font/google";
import "./globals.css";
import SmoothScroll from "../components/SmoothScroll";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-hand", display: "swap" });

export const metadata = {
  title: "GHUMZO ",
  description:
    "Discover places, find the best stays, and explore like never before with your personal travel guide — GHUMZO.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${bricolage.variable} ${manrope.variable} ${caveat.variable} font-body bg-cream text-ink antialiased`}
      >
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
