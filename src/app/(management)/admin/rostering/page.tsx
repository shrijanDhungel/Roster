import type { Metadata } from "next";

import Roster from "@/features/rostering/roster";

export const metadata: Metadata = {
  title: "Rostering",
  description: "Plan, manage and publish your workforce schedules.",
};

export default function RosteringPage() {
  return <Roster />;
}
