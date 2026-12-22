import type { Metadata } from "next";
import Hero from "@/components/pages/Hero";

export const metadata: Metadata = {
  title: "Ship with confidence | ShipSafer",
  description: "See ShipSafer catch broken flows, API failures, and regressions before they reach users.",
};

export default function Home() {
  return <Hero />;
}
