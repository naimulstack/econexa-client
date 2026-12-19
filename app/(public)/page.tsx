
import HeroSection from "@/components/layout/HeroSection";
import ImpactSection from "@/components/layout/ImpactSection";
import CategoriesSection from "@/components/layout/CategoriesSection";
import ServicesSection from "@/components/layout/ServicesSection";
import HowItWorksSection from "@/components/layout/HowItWorksSection";
import WhyChooseSection from "@/components/layout/WhyChooseSection";
import AISection from "@/components/layout/AISection";
import AwarenessSection from "@/components/layout/AwarenessSection";
import CTASection from "@/components/layout/CTASection";

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <HeroSection />
      <ImpactSection />
      <CategoriesSection />
      <ServicesSection />
      <HowItWorksSection />
      <WhyChooseSection />
      <AISection />
      <AwarenessSection />
      <CTASection />
    </main>
  );
}
