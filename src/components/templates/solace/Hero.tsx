"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";

const DEFAULT_BACKGROUND = "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  const s = Math.floor(ms / 1000);
  return { days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

// Hero Solace — foto penuh 100svh, gradien zaitun gelap di bawah, blok judul
// di bagian bawah (nama besar rata kiri di desktop / tengah di HP), garis tipis,
// lalu hitung mundur 4 kolom. Elemen masuk bertahap (fade-up) saat dibuka.
export default function Hero({ data }: { data: InvitationData }) {
  const t = getDict(data.language);
  const target = new Date(data.eventDate).getTime();
  const [left, setLeft] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setLeft(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const eventDateLabel = new Date(data.eventDate).toLocaleDateString(t.dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const cells = [
    { value: left.days, label: t.days },
    { value: left.hours, label: t.hours },
    { value: left.minutes, label: t.minutes },
    { value: left.seconds, label: t.seconds },
  ];

  const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section id="hero" className="relative h-[100svh] w-full overflow-hidden text-[#f6f1e7]">
      {data.heroVideoUrl ? (
        <video src={data.heroVideoUrl} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={data.coverImage || DEFAULT_BACKGROUND} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#20230f]/90 via-[#20230f]/30 to-[#20230f]/35" />

      <motion.p
        {...fadeUp(0.1)}
        className="absolute top-8 md:top-12 inset-x-0 text-center font-groove-label text-[11px] md:text-xs uppercase tracking-[0.4em] text-[#f6f1e7]/85"
      >
        {t.theWeddingOf}
      </motion.p>

      <div className="absolute inset-x-0 bottom-0 px-6 pb-10 md:pb-14">
        <div className="mx-auto max-w-5xl text-center md:text-left">
          <motion.h1 {...fadeUp(0.25)} className="font-groove-display text-6xl sm:text-7xl md:text-9xl leading-[0.92]" style={{ fontWeight: 400 }}>
            {data.groomNickname} <span className="font-script text-[#d9c9a3] text-4xl md:text-7xl align-middle">&amp;</span> {data.brideNickname}
          </motion.h1>
          <motion.p {...fadeUp(0.4)} className="mt-4 md:mt-6 font-groove-label text-xs md:text-sm uppercase tracking-[0.25em] text-[#f6f1e7]/90">
            {eventDateLabel}
          </motion.p>

          <motion.div {...fadeUp(0.55)} className="mt-8 md:mt-10 grid grid-cols-4 border-t border-[#f6f1e7]/30 pt-5 md:max-w-xl">
            {cells.map((c, i) => (
              <div key={c.label} className={`text-center md:text-left ${i > 0 ? "md:pl-6" : ""}`}>
                <p className="font-groove-display text-3xl md:text-5xl tabular-nums" style={{ fontWeight: 400 }}>
                  {String(c.value).padStart(2, "0")}
                </p>
                <p className="mt-1 font-groove-label text-[10px] md:text-[11px] uppercase tracking-[0.25em] text-[#f6f1e7]/70">{c.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
