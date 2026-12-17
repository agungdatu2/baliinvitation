"use client";

import { useState } from "react";
import { MailOpen } from "lucide-react";
import { getDict, Lang } from "@/lib/i18n/lume";

interface Props {
  groomNickname: string;
  brideNickname: string;
  eventDateLabel: string;
  guestName?: string;
  backgroundImage?: string; // Invitation.reverieGateImage — fallback placeholder kalau kosong
  lang?: Lang;
  onOpen: () => void;
}

const EXIT_DURATION_MS = 600;
const DEFAULT_BACKGROUND = "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";

// Cover Solace — foto penuh dengan lapisan zaitun gelap, bingkai tipis di dalam
// layar, semua teks terpusat: eyebrow, nama pasangan (serif besar, "&" script),
// tanggal, lalu blok "Dear, [tamu]" + tombol pil putih. Terinspirasi nuansa
// editorial foto-penuh; komposisi & detailnya orisinal.
export default function SplashGate({ groomNickname, brideNickname, eventDateLabel, guestName, backgroundImage, lang, onOpen }: Props) {
  const t = getDict(lang);
  const [closing, setClosing] = useState(false);

  const handleOpen = () => {
    setClosing(true);
    setTimeout(onOpen, EXIT_DURATION_MS);
  };

  return (
    <div
      className={`fixed inset-0 z-[9000] overflow-hidden text-[#f6f1e7] transition-all duration-500 ease-in animate-fadeIn ${
        closing ? "opacity-0 scale-105" : "opacity-100 scale-100"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={backgroundImage || DEFAULT_BACKGROUND} alt="" className="absolute inset-0 h-full w-full object-cover -z-10" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#20230f]/60 via-[#20230f]/35 to-[#20230f]/75 -z-10" />
      {/* Bingkai tipis */}
      <div className="pointer-events-none absolute inset-4 md:inset-8 border border-[#f6f1e7]/30" />

      <div className="relative z-10 h-full flex flex-col items-center justify-between px-6 py-14 md:py-20 text-center">
        <p className="font-groove-label text-[11px] md:text-xs uppercase tracking-[0.4em] text-[#f6f1e7]/85">{t.theWeddingOf}</p>

        <div>
          <h1 className="font-groove-display text-6xl sm:text-7xl md:text-8xl leading-[0.95]" style={{ fontWeight: 400 }}>
            {groomNickname}
            <span className="block font-script text-4xl md:text-5xl text-[#d9c9a3] my-1 md:my-2">&amp;</span>
            {brideNickname}
          </h1>
          <p className="mt-6 md:mt-8 font-groove-label text-xs md:text-sm uppercase tracking-[0.25em] text-[#f6f1e7]/90">
            {eventDateLabel}
          </p>
        </div>

        <div className="w-full max-w-xs space-y-2">
          <p className="font-groove-display italic text-lg text-[#f6f1e7]/80">{t.dear}</p>
          <p className="font-groove-display text-2xl md:text-3xl">{guestName || t.defaultGuestName}</p>
          <button
            onClick={handleOpen}
            className="mt-5 inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#f6f1e7] text-[#2b2f18] font-groove-label text-xs uppercase tracking-[0.2em] hover:bg-white transition"
          >
            <MailOpen size={15} strokeWidth={1.75} />
            {t.letsOpen}
          </button>
        </div>
      </div>
    </div>
  );
}
