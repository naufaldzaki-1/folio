import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { Recommendations } from "@/components/landing/Recommendations";
import { DashboardMockup } from "@/components/landing/DashboardMockup";
import { WhyFolio } from "@/components/landing/WhyFolio";
import { Closing } from "@/components/landing/Closing";
import "@/components/landing/landing.css";

export const metadata: Metadata = {
  title: "FOLIO: AI CV Builder & Career Match",
  description:
    "Bangun CV terbaikmu dengan AI, analisis skor ATS, susun roadmap belajar, dan temukan rekomendasi karir yang sesuai keahlianmu.",
};

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      <LandingHeader />
      <Hero />
      <Features />
      <Recommendations />
      <DashboardMockup />
      <WhyFolio />
      <Closing />
    </main>
  );
}
