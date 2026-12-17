"use client";

import { motion } from "motion/react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";
import { BODY } from "./typography";

const DEFAULT_BANNER = "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85";
// Klip stok gratis (Mixkit, tanpa watermark) — video bawaan banner kalau client
// belum punya video hero maupun foto Save the Date sendiri (pola sama dgn Muse).
const DEFAULT_BANNER_VIDEO = "https://assets.mixkit.co/videos/22738/22738-720.mp4";

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.25 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

// events[].date = "YYYY-MM-DD" — diformat dengan timeZone UTC supaya tanggalnya
// tidak bergeser oleh zona waktu server/browser.
function formatEventDate(date: string, locale: string) {
  return new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Jam: Indonesia pakai format 24 jam "10.00", Inggris 12 jam "10 AM". Tanpa jam
// selesai -> "10.00 – Selesai" / "10 AM – Finish".
function formatTime(hhmm: string | undefined, id: boolean) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm?.trim() ?? "");
  if (!m) return null;
  const hour = parseInt(m[1], 10);
  if (id) return `${String(hour).padStart(2, "0")}.${m[2]}`;
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${m[2] === "00" ? h12 : `${h12}.${m[2]}`} ${period}`;
}

// Section "Wedding Date" Solace — banner video (default) atau foto di atas
// dengan judul "Wedding" serif + "Date" tulisan tangan menumpuk, lalu daftar
// acara di latar putih gading: nama acara besar, tanggal & jam, tempat, tombol
// Maps gelap, dipisah garis tipis.
export default function EventDetails({ data }: { data: InvitationData }) {
  const t = getDict(data.language);
  const isId = (data.language ?? "id") === "id";
  const events = data.events ?? [];
  if (!events.length) return null;

  // Banner — urutan: video hero milik client -> foto Save the Date milik client ->
  // video bawaan (default). Foto cover/placeholder jadi poster selama video dimuat.
  const bannerVideo = data.heroVideoUrl || (data.reverieSaveTheDateImage ? undefined : DEFAULT_BANNER_VIDEO);
  const bannerImage = data.reverieSaveTheDateImage || data.coverImage || DEFAULT_BANNER;

  const blocks: { key: string; node: React.ReactNode }[] = [];

  events.forEach((ev, i) => {
    const start = formatTime(ev.timeStart, isId);
    const end = formatTime(ev.timeEnd, isId);
    const time = start ? `${start} – ${end ?? t.untilFinish}` : null;
    blocks.push({
      key: `ev-${i}`,
      node: (
        <>
          <h3 className="font-groove-display text-4xl md:text-5xl text-[#2b2b28]" style={{ fontWeight: 400 }}>
            {ev.name}
          </h3>
          <div className={`mt-8 space-y-1 tracking-[0.06em] text-[#2b2b28]/85 ${BODY}`}>
            <p>{formatEventDate(ev.date, t.dateLocale)}</p>
            {time && <p>{time}</p>}
          </div>
          {(ev.venueName || ev.location) && (
            <div className={`mt-6 space-y-1 tracking-[0.06em] text-[#2b2b28]/85 ${BODY}`}>
              {ev.venueName && <p>{ev.venueName}</p>}
              {ev.location && <p>{ev.location}</p>}
            </div>
          )}
          {ev.mapsUrl && <ActionButton href={ev.mapsUrl} label={t.googleMaps} />}
        </>
      ),
    });
  });

  if (data.dressCode && data.dressCode.length > 0) {
    blocks.push({
      key: "dress",
      node: (
        <>
          <h3 className="font-groove-display text-4xl md:text-5xl text-[#2b2b28]" style={{ fontWeight: 400 }}>
            {t.dresscode.replace(/:$/, "").replace(/^dresscode$/i, "Dress Code")}
          </h3>
          <p className={`mx-auto mt-8 max-w-md tracking-[0.06em] text-[#2b2b28]/85 ${BODY}`}>{t.dresscodeNote}</p>
          <div className="mt-12 flex flex-wrap items-end justify-center gap-x-6 gap-y-10 md:gap-x-8">
            {data.dressCode.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 36, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.6 }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -8 }}
                className="flex flex-col items-center"
              >
                {/* Swatch melengkung (arch) — senada dengan foto di section pasangan */}
                <div
                  className="relative h-28 w-[4.5rem] md:h-36 md:w-24 rounded-t-full shadow-[0_18px_30px_-14px_rgba(0,0,0,0.4)] ring-1 ring-black/10"
                  style={{ backgroundColor: item.hex }}
                >
                  <div className="absolute inset-0 rounded-t-full bg-gradient-to-br from-white/30 via-transparent to-black/10" />
                </div>
                <p className="mt-4 font-groove-label text-[11px] uppercase tracking-[0.3em] text-[#2b2b28]/75">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </>
      ),
    });
  }

  if (data.livestreamUrl) {
    blocks.push({
      key: "live",
      node: (
        <>
          <h3 className="font-groove-display text-4xl md:text-5xl text-[#2b2b28]" style={{ fontWeight: 400 }}>
            {t.liveStreamingTitle}
          </h3>
          {data.livestreamNote && <p className={`mt-8 tracking-[0.06em] text-[#2b2b28]/85 ${BODY}`}>{data.livestreamNote}</p>}
          <ActionButton href={data.livestreamUrl} label={t.watchLive} />
        </>
      ),
    });
  }

  return (
    <section id="details" className="bg-[#faf8f2] text-[#2b2b28]">
      {/* Banner */}
      <div className="relative h-[42svh] min-h-[260px] md:h-[48svh] overflow-hidden">
        {bannerVideo ? (
          <video src={bannerVideo} poster={bannerImage} autoPlay muted loop playsInline className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-[#14170a]/45" />
        <motion.div {...fadeIn()} className="absolute inset-0 flex items-center justify-center">
          <h2 className="relative text-[#faf8f2]">
            <span className="block font-groove-display text-6xl md:text-8xl leading-none" style={{ fontWeight: 400 }}>
              {t.weddingWord}
            </span>
            <span className="absolute left-[54%] top-[56%] font-solace-script text-5xl md:text-7xl leading-none">{t.dateWord}</span>
          </h2>
        </motion.div>
      </div>

      {/* Daftar acara */}
      <div className="mx-auto max-w-3xl px-6 py-20 md:py-28">
        {blocks.map((b, i) => (
          <motion.div
            key={b.key}
            {...fadeIn(0.05)}
            className={`text-center ${i > 0 ? "mt-16 md:mt-20 border-t border-[#2b2b28]/15 pt-16 md:pt-20" : ""}`}
          >
            {b.node}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function ActionButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="mt-8 inline-block rounded-md bg-[#2b2b28] px-10 py-4 font-groove-label text-sm uppercase tracking-[0.3em] text-[#faf8f2] hover:bg-black transition"
    >
      {label}
    </a>
  );
}
