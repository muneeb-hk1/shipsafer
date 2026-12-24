import type { Metadata } from "next";
import Hero from "@/components/pages/Hero";

export const metadata: Metadata = {
  title: "ShipSafer — An AI Release Intelligence Agent",
  description: "ShipSafer understands software changes, investigates their potential impact, validates application behaviour, and helps developers make safer release decisions.",
};

export default function Home() {
  return <Hero />;
}
