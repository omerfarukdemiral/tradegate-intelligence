import type { Metadata } from "next";
import { WatchedCountriesPanel } from "@/components/platform/watched-countries-panel";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return <WatchedCountriesPanel />;
}
