import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ScrollReveal from "@/components/landing/ScrollReveal";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contoh Undangan Digital — BaliInvitation",
  description: "Lihat contoh undangan digital buatan BaliInvitation: pernikahan, ulang tahun, melaspas, dan acara lainnya.",
  alternates: { canonical: "/contoh-undangan" },
};

export const dynamic = "force-dynamic";

const COPY = {
  id: {
    kicker: "Contoh Undangan",
    title: "Lihat Undangan yang Sudah Jadi",
    note: "Semua nama, foto, dan detail acara di bawah ini adalah data dummy — bukan client asli. Buka salah satu untuk merasakan pengalaman lengkap sebuah undangan.",
    empty: "Belum ada contoh undangan.",
    back: "← Kembali",
    dashboard: "Lihat contoh dashboard client (pantau tamu & RSVP) →",
    idLabel: "Indonesia →",
    enLabel: "English →",
  },
  en: {
    kicker: "Invitation Examples",
    title: "See Finished Invitations",
    note: "All names, photos and event details below are dummy data — not real clients. Open any theme to experience a complete invitation.",
    empty: "No examples yet.",
    back: "← Back",
    dashboard: "See the client dashboard demo (track guests & RSVPs) →",
    idLabel: "Indonesian →",
    enLabel: "English →",
  },
} as const;

export default async function ContohUndanganPage({ searchParams }: { searchParams: { lang?: string } }) {
  const lang = searchParams.lang === "en" ? "en" : "id";
  const c = COPY[lang];
  // Contoh = preview tiap tema aktif dengan DATA DUMMY (theme-preview), bukan
  // undangan client asli — data client tidak pernah ditampilkan di halaman publik.
  const themes = await prisma.template.findMany({
    where: { isActive: true },
    select: { key: true, name: true, tagline: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <main className="min-h-screen bg-groove-ink text-groove-bg font-groove-body">
      <header className="max-w-3xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="font-groove-display text-lg tracking-wide" style={{ fontWeight: 600 }}>
          BaliInvitation
        </Link>
        <Link href="/" className="text-sm text-groove-bg/50 hover:text-groove-bg transition-colors">
          {c.back}
        </Link>
      </header>

      <section className="max-w-3xl mx-auto px-6 pt-8 pb-20">
        <div className="text-center mb-14">
          <p className="uppercase tracking-[0.3em] text-xs text-groove-primary-light mb-4">{c.kicker}</p>
          <h1 className="font-groove-display text-4xl md:text-5xl" style={{ fontWeight: 500 }}>
            {c.title}
          </h1>
          <p className="text-groove-bg/60 mt-4 max-w-lg mx-auto text-sm">{c.note}</p>
        </div>

        {themes.length === 0 ? (
          <p className="text-center text-groove-bg/50 text-sm">{c.empty}</p>
        ) : (
          <div className="space-y-4">
            {themes.map((t, i) => (
              <ScrollReveal key={t.key} delay={i * 100}>
                <div className="flex flex-wrap items-center justify-between gap-4 border border-groove-line-dark rounded-2xl px-6 py-5 bg-groove-bg/5">
                  <div>
                    <h2 className="font-groove-display text-2xl mb-1" style={{ fontWeight: 500 }}>
                      {t.name}
                    </h2>
                    {t.tagline && <p className="text-xs uppercase tracking-widest text-groove-primary-light">{t.tagline}</p>}
                  </div>
                  <div className="flex gap-4 text-sm text-groove-bg/70">
                    <a href={`/theme-preview/${t.key}?intro=0`} target="_blank" rel="noreferrer" className="hover:text-groove-bg">
                      {c.idLabel}
                    </a>
                    <a href={`/theme-preview/${t.key}?intro=0&lang=en`} target="_blank" rel="noreferrer" className="hover:text-groove-bg">
                      {c.enLabel}
                    </a>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <a
            href={`/contoh-dashboard?lang=${lang}`}
            className="inline-block border border-groove-line-dark rounded-full px-6 py-3 text-sm text-groove-bg/80 hover:text-groove-bg hover:bg-groove-bg/10 transition-colors"
          >
            {c.dashboard}
          </a>
        </div>
      </section>
    </main>
  );
}
