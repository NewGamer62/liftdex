import type { Metadata } from "next";
import { MethodologyContent } from "@/components/MethodologyContent";

export const metadata: Metadata = {
  title: "Methodology — LiftDex",
  description:
    "Exact deterministic rules behind LiftDex's 39 achievements, XP curve, RPG classes, multi-language exercise matching, and community rarity stats.",
};

export default function MethodologyPage() {
  return <MethodologyContent />;
}
