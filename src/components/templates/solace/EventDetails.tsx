"use client";

import { motion } from "motion/react";
import { MapPin, Tv } from "lucide-react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.25 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

// "08:00" -> { label: "8", period: "AM" }; menit baru tampil kalau bukan :00.
function formatTime12(hhmm?: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm?.trim() ?? "");
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  const period = hour >= 12 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return { label: minute === "00" ? `${hour}` : `${hour}.${minute}`, period };
}

function formatTimeRange(timeStart: string, timeEnd: string | undefined) {
  const start = formatTime12(timeStart);
  if (!start) return null;
  const end = formatTime12(timeEnd);
  if (!end) return `${start.label} ${start.period}`;
  if (end.period === start.period) return `${start.label} - ${end.label} ${end.period}`;
  return `${start.label} ${start.period} - ${end.label} ${end.period}`;
}

// events[].date = "YYYY-MM-DD" — diformat dengan timeZone UTC supaya tanggalnya
// tidak bergeser oleh zona waktu server/browser.
function formatEventDate(date: string, locale: string, opts: Intl.DateTimeFormatOptions) {
  return new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString(locale, { ...opts, timeZone: "UTC" });
}

// Section detail acara Solace — latar zaitun gelap (kontras dgn section pasangan
// yang krem), tanggal besar di atas, lalu kartu acara bergaris tipis (1 kolom
// kalau 1 acara, 2 kolom di desktop kalau lebih), dress code & live streaming.
export default function EventDetails({ data }: { data: InvitationData }) {
  const t = getDict(data.language);
  const events = data.events ?? [];
  if (!events.length) return null;

  const first = events[0].date;
  const weekday = formatEventDate(first, t.dateLocale, { weekday: "long" });
  const fullDate = formatEventDate(first, t.dateLocale, { day: "numeric", month: "long", year: "numeric" });
  const extras = [data.dressCode?.length ? "dress" : null, data.livestreamUrl ? "live" : null].filter(Boolean).length;
  const cardCount = events.length + extras;

  return (
    <section id="details" className="bg-[#2b2f18] text-[#f6f1e7] py-24 md:py-32 px-6">
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <motion.p {...fadeIn()} className="font-groove-label text-[11px] md:text-xs uppercase tracking-[0.4em] text-[#d9c9a3]">
            {t.saveTheDate}
          </motion.p>
          <motion.h2 {...fadeIn(0.1)} className="mt-5 font-groove-display text-5xl md:text-7xl leading-[1.05]" style={{ fontWeight: 400 }}>
            {weekday}
          </motion.h2>
          <motion.p {...fadeIn(0.2)} className="mt-3 font-groove-display italic text-2xl md:text-3xl text-[#f6f1e7]/80">
            {fullDate}
          </motion.p>
        </div>

        <div className={`mt-14 md:mt-20 grid gap-6 ${cardCount > 1 ? "md:grid-cols-2" : "max-w-xl mx-auto"}`}>
          {events.map((ev, i) => {
            const time = formatTimeRange(ev.timeStart, ev.timeEnd);
            const place = [ev.venueName, ev.location].filter(Boolean).join(", ");
            const showDate = events.some((e) => e.date.slice(0, 10) !== first.slice(0, 10));
            return (
              <motion.article key={i} {...fadeIn(0.1 + i * 0.12)} className="flex flex-col border border-[#f6f1e7]/20 p-8 md:p-10 text-center">
                <h3 className="font-groove-display text-3xl md:text-4xl" style={{ fontWeight: 400 }}>
                  {ev.name}
                </h3>
                <div className="mx-auto my-5 h-px w-10 bg-[#d9c9a3]/60" />
                {showDate && (
                  <p className="font-groove-label text-xs uppercase tracking-[0.2em] text-[#f6f1e7]/70">
                    {formatEventDate(ev.date, t.dateLocale, { weekday: "long", day: "numeric", month: "long" })}
                  </p>
                )}
                {time && <p className="mt-1 font-groove-display italic text-xl text-[#d9c9a3]">{time}</p>}
                {place && <p className="mt-5 font-groove-body text-sm md:text-base leading-relaxed text-[#f6f1e7]/80">{place}</p>}
                {ev.mapsUrl && (
                  <a
                    href={ev.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-[#f6f1e7]/40 px-6 py-2.5 font-groove-label text-xs uppercase tracking-[0.2em] hover:bg-[#f6f1e7] hover:text-[#2b2f18] transition"
                  >
                    <MapPin size={14} strokeWidth={1.75} />
                    {t.googleMaps}
                  </a>
                )}
              </motion.article>
            );
          })}

          {data.dressCode && data.dressCode.length > 0 && (
            <motion.article {...fadeIn(0.1 + events.length * 0.12)} className="border border-[#f6f1e7]/20 p-8 md:p-10 text-center">
              <h3 className="font-groove-display text-3xl md:text-4xl" style={{ fontWeight: 400 }}>
                {t.dresscode}
              </h3>
              <div className="mx-auto my-5 h-px w-10 bg-[#d9c9a3]/60" />
              <p className="font-groove-body text-sm md:text-base leading-relaxed text-[#f6f1e7]/80">{t.dresscodeNote}</p>
              <div className="mt-6 flex items-center justify-center gap-3">
                {data.dressCode.map((item, i) => (
                  <span key={i} className="h-9 w-9 rounded-full border border-[#f6f1e7]/40" style={{ backgroundColor: item.hex }} aria-hidden="true" />
                ))}
              </div>
            </motion.article>
          )}

          {data.livestreamUrl && (
            <motion.article {...fadeIn(0.1 + (events.length + 1) * 0.12)} className="border border-[#f6f1e7]/20 p-8 md:p-10 text-center">
              <h3 className="font-groove-display text-3xl md:text-4xl" style={{ fontWeight: 400 }}>
                {t.liveStreamingTitle}
              </h3>
              <div className="mx-auto my-5 h-px w-10 bg-[#d9c9a3]/60" />
              {data.livestreamNote && <p className="font-groove-body text-sm md:text-base leading-relaxed text-[#f6f1e7]/80">{data.livestreamNote}</p>}
              <a
                href={data.livestreamUrl}
                target="_blank"
                rel="noreferrer"
                className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-[#f6f1e7]/40 px-6 py-2.5 font-groove-label text-xs uppercase tracking-[0.2em] hover:bg-[#f6f1e7] hover:text-[#2b2f18] transition"
              >
                <Tv size={14} strokeWidth={1.75} />
                {t.watchLive}
              </a>
            </motion.article>
          )}
        </div>
      </div>
    </section>
  );
}
