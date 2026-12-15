import type { Metadata } from "next";
import DemoPortal from "@/components/landing/DemoPortal";

export const metadata: Metadata = {
  title: "Contoh Dashboard Client — BaliInvitation",
  description: "Lihat contoh portal client BaliInvitation: pantau tamu, RSVP, ucapan, dan konfirmasi hadiah dalam satu tempat.",
  alternates: { canonical: "/contoh-dashboard" },
};

export default function ContohDashboardPage() {
  return <DemoPortal />;
}
