import { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import FeaturedCategories from "@/components/home/FeaturedCategories";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import PromoBanner from "@/components/home/Promobanner";

export const metadata: Metadata = {
  title: " E-Commerce",
  description:
    "Shop thousands of products across every category with fast delivery across Egypt.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedCategories />
      <PromoBanner />
      <FeaturedProducts />
    </>
  );
}
