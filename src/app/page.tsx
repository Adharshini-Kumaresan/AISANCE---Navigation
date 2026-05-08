"use client";

import RetroBackground from "@/components/RetroBackground";

import SmoothScroll from "@/components/SmoothScroll";
import RetroNavbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import Ticker from "@/components/Ticker";
import MapSection from "@/components/MapSection";
import WhyAisance from "@/components/WhyAisance";
import HowItWorks from "@/components/HowItWorks";
import NetworkSection from "@/components/NetworkSection";
import StatsSection from "@/components/StatsSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <SmoothScroll>
      <RetroBackground />

      <RetroNavbar />

      <main>
        <HeroSection />
        <Ticker />
        <MapSection />
        <WhyAisance />
        <Ticker />
        <HowItWorks />
        <NetworkSection />
        <StatsSection />
        <CTASection />
      </main>

      <Footer />
    </SmoothScroll>
  );
}
