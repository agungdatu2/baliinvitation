"use client";

import { motion } from "motion/react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

// Fade-up tiap kali masuk viewport (once:false — animasinya ikut ulang kalau
// user scroll balik, sesuai preferensi client di tema lain).
const reveal = (delay = 0) => ({
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.3 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

// Section pasangan Solace — latar krem terang, kutipan pembuka, lalu dua kartu
// berfoto melengkung (arch) berdampingan di desktop / bertumpuk di HP.
export default function CoupleSection({ data }: { data: InvitationData }) {
  const t = getDict(data.language);

  return (
    <section id="couple" className="bg-[#f6f1e7] text-[#2b2f18] py-24 md:py-32 px-6">
      <div className="mx-auto max-w-5xl">
        {(data.quote || t.defaultPrayerQuote) && (
          <motion.p
            {...reveal()}
            className="mx-auto max-w-xl text-center font-groove-display italic text-xl md:text-2xl leading-relaxed text-[#2b2f18]/80 whitespace-pre-line"
          >
            {data.quote || t.defaultPrayerQuote}
          </motion.p>
        )}

        <div className="mt-16 md:mt-24 grid gap-20 md:gap-12 md:grid-cols-2">
          <Person
            label={t.theGroom}
            childLabel={t.sonOf}
            nickname={data.groomNickname}
            fullName={data.groomFullName}
            parents={data.groomParents}
            instagram={data.groomInstagram}
            photo={data.groomPhoto}
            seed="solace-groom"
          />
          <Person
            label={t.theBride}
            childLabel={t.daughterOf}
            nickname={data.brideNickname}
            fullName={data.brideFullName}
            parents={data.brideParents}
            instagram={data.brideInstagram}
            photo={data.bridePhoto}
            seed="solace-bride"
            delay={0.15}
          />
        </div>
      </div>
    </section>
  );
}

function Person({
  label,
  childLabel,
  nickname,
  fullName,
  parents,
  instagram,
  photo,
  seed,
  delay = 0,
}: {
  label: string;
  childLabel: string;
  nickname: string;
  fullName: string;
  parents: string;
  instagram?: string;
  photo?: string;
  seed: string;
  delay?: number;
}) {
  const handle = instagram?.replace(/^@/, "").trim();

  return (
    <motion.div {...reveal(delay)} className="flex flex-col items-center text-center">
      {/* Foto melengkung — lengkung atas penuh, bawah lurus */}
      <div className="relative w-64 sm:w-72 aspect-[3/4] overflow-hidden rounded-t-[999px] bg-[#e4dccb]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo || `https://picsum.photos/seed/${seed}/600/800`}
          alt={nickname}
          className="h-full w-full object-cover"
        />
      </div>

      <p className="mt-8 font-groove-label text-[11px] uppercase tracking-[0.35em] text-[#6b6f4a]">{label}</p>
      <h2 className="mt-3 font-groove-display text-5xl md:text-6xl leading-none" style={{ fontWeight: 400 }}>
        {nickname}
      </h2>
      <p className="mt-3 font-groove-display italic text-lg text-[#2b2f18]/75">{fullName}</p>

      <div className="mt-5 h-px w-10 bg-[#2b2f18]/25" />
      <p className="mt-5 font-groove-label text-[11px] uppercase tracking-[0.25em] text-[#2b2f18]/55">{childLabel}</p>
      <p className="mt-2 max-w-xs font-groove-body text-sm leading-relaxed text-[#2b2f18]/80">{parents}</p>

      {handle && (
        <a
          href={`https://instagram.com/${handle}`}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#2b2f18]/25 px-4 py-2 font-groove-label text-xs tracking-wide text-[#2b2f18]/80 hover:bg-[#2b2f18] hover:text-[#f6f1e7] transition"
        >
          <InstagramIcon className="h-3.5 w-3.5" />@{handle}
        </a>
      )}
    </motion.div>
  );
}
