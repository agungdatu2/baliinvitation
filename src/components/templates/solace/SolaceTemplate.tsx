"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { TemplateProps } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";
import SplashGate from "./SplashGate";
import Hero from "./Hero";
import VerseSection from "./VerseSection";
import CoupleSection from "./CoupleSection";
import EventDetails from "./EventDetails";
import GallerySection from "./GallerySection";
// SEMENTARA: section di bawah Hero masih meminjam komponen Nocturne sampai
// didesain ulang satu per satu bareng client (cover + hero sudah Solace).
// Ganti satu per satu dengan versi di folder ini, lalu hapus import ini.
import WeddingGift from "../nocturne/WeddingGift";
import RSVPForm from "../nocturne/RSVPForm";
import ClosingFooter from "../nocturne/ClosingFooter";

// Tema baru "Solace" (krem hangat & zaitun, foto-penuh editorial) — sedang
// dibangun section per section. Baru Cover (SplashGate) + Hero yang Solace.
// BELUM terdaftar di tabel Template DB — baru bisa dipreview via
// /theme-preview/solace sampai client setuju.
export default function SolaceTemplate({ data, guestName, guestId }: TemplateProps) {
  const [opened, setOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const t = getDict(data.language);
  const visibleGalleryImages = data.maxGalleryImages ? data.galleryImages.slice(0, data.maxGalleryImages) : data.galleryImages;

  const eventDateLabel = new Date(data.eventDate).toLocaleDateString(t.dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handleOpen = () => {
    setOpened(true);
    audioRef.current?.play().then(() => setMusicPlaying(true)).catch(() => {});
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    } else {
      audioRef.current.pause();
      setMusicPlaying(false);
    }
  };

  // Pause musik saat tab disembunyikan, lanjut lagi begitu balik (pola yang sama dgn tema lain).
  useEffect(() => {
    const pauseIfPlaying = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) audio.pause();
    };
    const resumeIfWasPlaying = () => {
      const audio = audioRef.current;
      if (audio && musicPlaying && audio.paused) audio.play().catch(() => {});
    };
    const handleVisibility = () => (document.hidden ? pauseIfPlaying() : resumeIfWasPlaying());

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", pauseIfPlaying);
    window.addEventListener("focus", resumeIfWasPlaying);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", pauseIfPlaying);
      window.removeEventListener("focus", resumeIfWasPlaying);
    };
  }, [musicPlaying]);

  return (
    <main className="min-h-screen bg-groove-stone">
      {data.musicUrl && <audio ref={audioRef} src={data.musicUrl} loop />}

      {!opened && (
        <SplashGate
          groomNickname={data.groomNickname}
          brideNickname={data.brideNickname}
          eventDateLabel={eventDateLabel}
          guestName={guestName}
          backgroundImage={data.reverieGateImage}
          lang={data.language}
          onOpen={handleOpen}
        />
      )}

      {opened && data.musicUrl && (
        <button
          onClick={toggleMusic}
          aria-label={musicPlaying ? "Pause music" : "Play music"}
          className="fixed top-5 right-5 z-50 w-11 h-11 flex items-center justify-center rounded-full border border-white/30 bg-[#20230f]/60 backdrop-blur text-[#f6f1e7] hover:bg-[#20230f]/80 transition"
        >
          {musicPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
        </button>
      )}

      {opened && (
        <div className="animate-fadeIn">
          <Hero data={data} />
          <VerseSection data={data} />
          <CoupleSection data={data} />
          <EventDetails data={data} />
          <GallerySection data={data} images={visibleGalleryImages} />
          {data.bankAccounts && data.bankAccounts.length > 0 && (
            <WeddingGift accounts={data.bankAccounts} image={data.weddingGiftImage || data.reverieSaveTheDateImage} lang={data.language} />
          )}
          <RSVPForm
            invitationId={data.id ?? data.slug}
            guestName={guestName}
            guestId={guestId}
            lang={data.language}
            initialWishes={data.initialWishes}
          />
          <ClosingFooter data={data} />
        </div>
      )}
    </main>
  );
}
