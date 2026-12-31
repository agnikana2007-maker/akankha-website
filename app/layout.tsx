import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import SiteBackground from "@/components/SiteBackground";

export const metadata: Metadata = {
  title: "Akankha | Cultural journeys through India",
  description: "Plan festival-led, craft-rich, culturally immersive trips across India with an AI travel planner.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteBackground />
        <Nav />
        <main className="bg-sand-50/70">{children}</main>
        <footer className="mt-16 bg-forest-900 px-4 py-8 text-center text-sm text-sand-100">
          Akankha. Prices and availability are shown only when supplied by a live provider. Demo data is always labelled.
        </footer>
      </body>
    </html>
  );
}
