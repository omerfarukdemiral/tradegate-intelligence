import { HeroSection } from "@/components/marketing/hero-section";
import { TrustBar } from "@/components/marketing/trust-bar";
import { ProblemSolution } from "@/components/marketing/problem-solution";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { FeatureShowcase } from "@/components/marketing/feature-showcase";
import { PricingSection } from "@/components/marketing/pricing-section";
import { IncentiveCta } from "@/components/marketing/incentive-cta";
import { FinalCta } from "@/components/marketing/final-cta";

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <TrustBar />
      <ProblemSolution />
      <HowItWorks />
      <FeatureShowcase />
      <PricingSection />
      <IncentiveCta />
      <FinalCta />
    </>
  );
}
