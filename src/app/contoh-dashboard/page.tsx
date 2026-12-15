import type { Metadata } from "next";
import DemoPortal from "@/components/landing/DemoPortal";

export const metadata: Metadata = {
  title: "Client Dashboard Demo — BaliInvitation",
  description: "See a demo of the BaliInvitation client portal: track guests, RSVPs, wishes and gift confirmations in one place.",
  alternates: { canonical: "/contoh-dashboard" },
};

// Default English; tambahkan ?lang=id untuk versi Indonesia.
export default function ContohDashboardPage({ searchParams }: { searchParams: { lang?: string } }) {
  return <DemoPortal lang={searchParams.lang === "id" ? "id" : "en"} />;
}
