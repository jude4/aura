import type { Metadata } from "next";
import { Experience } from "@/features/experience/Experience";

export const metadata: Metadata = {
  title: "The Living Room | AURA",
  description: "Explore AURA’s double-height living room in 3D, overlooking the Swiss Alps.",
};

export default function LivingRoomPage() {
  return <Experience />;
}
