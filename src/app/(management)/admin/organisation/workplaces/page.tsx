import Workplaces from "@/features/organisation/workplaces";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workplaces",
};

export default function WorkplacesPage() {
  return <Workplaces />;
}
