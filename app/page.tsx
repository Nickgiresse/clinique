import HeroShowcase from "@/components/HeroShowcase";
import DigitalSolutions from "@/components/DigitalSolutions";
import { Navbar1 } from "@/components/navbar1";
import ServicesOverview from "@/components/ServicesOverview";
import DoctorsArcCarousel from "@/components/DoctorsArcCarousel";
import  { Footer2 } from "@/components/footer2";

import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-white">
      <Navbar1 />
      <Hero />
      <DigitalSolutions />
      <ServicesOverview />
      <HeroShowcase />
      <DoctorsArcCarousel />
      <Footer2 />
    </main>
  );
}
