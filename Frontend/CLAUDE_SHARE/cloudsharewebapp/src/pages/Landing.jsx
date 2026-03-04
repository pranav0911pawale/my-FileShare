import { useEffect } from "react";
import { useClerk, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";

import { features, pricingPlans, testimonials } from "../assets/data";

import HeroSection from "../components/landing/HeroSection";
import FeaturesSection from "../components/landing/FeaturesSection";
import PricingSection from "../components/landing/PricingSection";
import TestimonialsSection from "../components/landing/TestimonialsSection";
import CTASection from "../components/landing/CTASection";
import FooterSection from "../components/landing/FooterSection";

const Landing = () => {
  const { openSignIn, openSignUp } = useClerk();
  const { isSignedIn } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (isSignedIn) navigate("/dashboard");
  }, [isSignedIn, navigate]);

  return (
    <div>
      <HeroSection openSignIn={openSignIn} openSignUp={openSignUp} />
      <FeaturesSection features={features} />
      <PricingSection pricingPlans={pricingPlans} openSignUp={openSignUp} />
      <TestimonialsSection testimonials={testimonials} />
      <CTASection openSignUp={openSignUp} />
      <FooterSection />
    </div>
  );
};

export default Landing;