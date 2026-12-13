import OrganisationProfile from "@/features/organisation/organiation-profile";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Organisation Profile",
};

export default function OrganisationPage() {
  return <OrganisationProfile />;
}
