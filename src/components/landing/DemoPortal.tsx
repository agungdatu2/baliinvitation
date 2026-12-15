"use client";

import { useState } from "react";
import { Eye, Users, Send, MailOpen, CheckCircle2, LayoutDashboard, MessageSquareText, Gift, Download } from "lucide-react";

// Demo portal client dengan DATA DUMMY (nama fiktif) — meniru tampilan portal
// asli (/portal/[token]) tanpa membaca database, supaya aman dipublikasikan.

type Lang = "en" | "id";
type Status = "pending" | "sent" | "opened" | "responded";
type Attendance = "hadir" | "tidak_hadir" | "belum_tahu";

const GUESTS: { name: string; status: Status }[] = [
  { name: "Keluarga Mahendra", status: "responded" },
  { name: "Ayu & Pasangan", status: "responded" },
  { name: "Bapak Wiryawan", status: "responded" },
  { name: "Sinta Dewi", status: "responded" },
  { name: "Komang Adi", status: "responded" },
  { name: "Nadia & Keluarga", status: "responded" },
  { name: "Rangga Pratama", status: "opened" },
  { name: "Ibu Lestari", status: "opened" },
  { name: "Made Surya", status: "sent" },
  { name: "Clara Whitmore", status: "sent" },
  { name: "Tommy Hartono", status: "pending" },
  { name: "Putu Ananta", status: "pending" },
];

const RSVPS: { name: string; attendance: Attendance; count: number; gift: boolean; day: number; message: Record<Lang, string> }[] = [
  { name: "Keluarga Mahendra", attendance: "hadir", count: 4, gift: true, day: 12, message: { en: "Congratulations on your marriage! Wishing you endless happiness.", id: "Selamat menempuh hidup baru! Bahagia selalu." } },
  { name: "Ayu & Pasangan", attendance: "hadir", count: 2, gift: false, day: 12, message: { en: "Can't wait to celebrate your big day.", id: "Tidak sabar untuk hari bahagia kalian." } },
  { name: "Bapak Wiryawan", attendance: "hadir", count: 2, gift: true, day: 13, message: { en: "", id: "" } },
  { name: "Sinta Dewi", attendance: "tidak_hadir", count: 1, gift: true, day: 13, message: { en: "So sorry we can't make it. Sending you our best wishes.", id: "Maaf belum bisa hadir, doa terbaik untuk kalian." } },
  { name: "Komang Adi", attendance: "hadir", count: 1, gift: false, day: 14, message: { en: "Congratulations!", id: "Selamat!" } },
  { name: "Nadia & Keluarga", attendance: "belum_tahu", count: 3, gift: false, day: 14, message: { en: "We'll let you know soon.", id: "Kami kabari lagi ya." } },
];

const T = {
  en: {
    portal: "Client Portal · Demo",
    demoNote: "This is a demo with dummy data — not a real client.",
    tabs: { ringkasan: "Overview", tamu: "Guests", rsvp: "RSVP" },
    preview: "Preview Invitation",
    totalGuests: "Total Guests",
    sent: "Sent",
    opened: "Opened",
    rsvpd: "RSVP'd",
    rsvpSummary: "RSVP Summary",
    attending: "Attending",
    declined: "Not Attending",
    estGuests: "Estimated Guests",
    csv: "Download CSV",
    estAttending: "Estimated Attending",
    giftConfirm: "Gift Confirmations",
    guestsUnit: " guests",
    peopleCount: (n: number) => `${n} ${n === 1 ? "guest" : "guests"}`,
    giftNote: " · Will send a gift",
    date: (d: number) => `Dec ${d}, 2026`,
    status: { pending: "Not sent", sent: "Sent", opened: "Opened", responded: "RSVP'd" } as Record<Status, string>,
    att: { hadir: "Attending", tidak_hadir: "Not Attending", belum_tahu: "Undecided" } as Record<Attendance, string>,
  },
  id: {
    portal: "Portal Client · Demo",
    demoNote: "Ini tampilan demo dengan data dummy — bukan client asli.",
    tabs: { ringkasan: "Ringkasan", tamu: "Tamu", rsvp: "RSVP" },
    preview: "Preview Undangan",
    totalGuests: "Total Tamu",
    sent: "Terkirim",
    opened: "Dibuka",
    rsvpd: "Sudah RSVP",
    rsvpSummary: "Ringkasan RSVP",
    attending: "Hadir",
    declined: "Tidak Hadir",
    estGuests: "Estimasi Orang",
    csv: "Download CSV",
    estAttending: "Estimasi Tamu Hadir",
    giftConfirm: "Konfirmasi Kirim Gift",
    guestsUnit: " tamu",
    peopleCount: (n: number) => `${n} orang`,
    giftNote: " · Konfirmasi kirim gift",
    date: (d: number) => `${d} Des 2026`,
    status: { pending: "Belum dikirim", sent: "Terkirim", opened: "Dibuka", responded: "Sudah RSVP" } as Record<Status, string>,
    att: { hadir: "Hadir", tidak_hadir: "Tidak Hadir", belum_tahu: "Belum Tahu" } as Record<Attendance, string>,
  },
};

const STATUS_BADGE: Record<Status, string> = {
  pending: "bg-gray-100 text-gray-600",
  sent: "bg-blue-100 text-blue-700",
  opened: "bg-amber-50 text-amber-700",
  responded: "bg-green-100 text-green-700",
};
const ATT_BADGE: Record<Attendance, string> = {
  hadir: "bg-green-100 text-green-700",
  tidak_hadir: "bg-red-50 text-red-600",
  belum_tahu: "bg-amber-50 text-amber-700",
};
const ATT_BAR: Record<Attendance, string> = { hadir: "bg-green-600", tidak_hadir: "bg-red-500", belum_tahu: "bg-amber-500" };

const TAB_DEFS = [
  { id: "ringkasan", icon: LayoutDashboard },
  { id: "tamu", icon: Users },
  { id: "rsvp", icon: MessageSquareText },
] as const;

export default function DemoPortal({ lang = "en" }: { lang?: Lang }) {
  const t = T[lang];
  const [tab, setTab] = useState<(typeof TAB_DEFS)[number]["id"]>("ringkasan");

  const total = GUESTS.length;
  const terkirim = GUESTS.filter((g) => g.status !== "pending").length;
  const dibuka = GUESTS.filter((g) => g.status === "opened" || g.status === "responded").length;
  const sudahRsvp = GUESTS.filter((g) => g.status === "responded").length;
  const hadir = RSVPS.filter((r) => r.attendance === "hadir");
  const tidakHadir = RSVPS.filter((r) => r.attendance === "tidak_hadir").length;
  const estimasi = hadir.reduce((s, r) => s + r.count, 0);
  const giftCount = RSVPS.filter((r) => r.gift).length;

  return (
    <div className="min-h-screen bg-lume-bg">
      <header className="border-b border-lume-line bg-white">
        <div className="max-w-2xl mx-auto px-4 py-5 flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo.webp" alt="BaliInvitation" className="h-6 w-auto shrink-0" />
          <div className="h-8 w-px bg-lume-line shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-widest text-lume-gold">{t.portal}</p>
            <h1 className="font-serif text-lg text-lume-ink truncate">Arya &amp; Maya</h1>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-10 bg-lume-bg/95 backdrop-blur border-b border-lume-line overflow-x-auto">
        <div className="max-w-2xl mx-auto px-4 flex gap-1 py-2">
          {TAB_DEFS.map((def) => {
            const Icon = def.icon;
            return (
              <button
                key={def.id}
                onClick={() => setTab(def.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm whitespace-nowrap transition ${
                  tab === def.id ? "bg-lume-ink text-white font-medium" : "text-gray-500 hover:bg-white hover:text-lume-ink"
                }`}
              >
                <Icon size={15} strokeWidth={1.75} />
                {t.tabs[def.id]}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 pb-16 pt-5 space-y-6">
        <p className="text-center text-xs text-gray-500 bg-white border border-lume-line rounded-lg py-2 px-3">{t.demoNote}</p>

        {tab === "ringkasan" && (
          <>
            <a
              href={`/theme-preview/nocturne?intro=0&lang=${lang}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-lume-ink text-white text-sm font-medium shadow-sm hover:opacity-90 transition"
            >
              <Eye size={16} strokeWidth={1.75} />
              {t.preview}
            </a>
            <div className="grid grid-cols-2 gap-3">
              <Stat label={t.totalGuests} value={total} icon={Users} accent="bg-slate-100 text-slate-600" />
              <Stat label={t.sent} value={terkirim} icon={Send} accent="bg-blue-100 text-blue-600" />
              <Stat label={t.opened} value={dibuka} icon={MailOpen} accent="bg-lume-gold/15 text-lume-gold" />
              <Stat label={t.rsvpd} value={sudahRsvp} icon={CheckCircle2} accent="bg-green-100 text-green-600" />
            </div>
            <div className="rounded-xl border border-lume-line bg-white p-5 shadow-sm">
              <h2 className="font-serif text-lg text-lume-ink mb-4">{t.rsvpSummary}</h2>
              <div className="grid grid-cols-3 divide-x divide-lume-line text-center">
                <div>
                  <p className="text-2xl font-serif text-green-700">{hadir.length}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.attending}</p>
                </div>
                <div>
                  <p className="text-2xl font-serif text-red-600">{tidakHadir}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.declined}</p>
                </div>
                <div>
                  <p className="text-2xl font-serif text-lume-gold">{estimasi}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t.estGuests}</p>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "tamu" && (
          <div className="space-y-2">
            {GUESTS.map((g) => (
              <div key={g.name} className="flex items-center justify-between gap-2 rounded-xl border border-lume-line bg-white p-4 shadow-sm">
                <p className="font-medium text-lume-ink">{g.name}</p>
                <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[g.status]}`}>
                  {t.status[g.status]}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "rsvp" && (
          <>
            <div className="flex justify-end">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-lume-ink text-white text-xs font-medium shadow-sm">
                <Download size={14} strokeWidth={1.75} />
                {t.csv}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat label={t.estAttending} value={estimasi} suffix={lang === "en" ? " guests" : " orang"} icon={Users} accent="bg-lume-gold/15 text-lume-gold" />
              <Stat label={t.giftConfirm} value={giftCount} suffix={t.guestsUnit} icon={Gift} accent="bg-lume-gold/15 text-lume-gold" />
            </div>
            <div className="rounded-xl border border-lume-line bg-white p-5 shadow-sm space-y-3">
              {(["hadir", "tidak_hadir", "belum_tahu"] as Attendance[]).map((key) => {
                const count = RSVPS.filter((r) => r.attendance === key).length;
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>{t.att[key]}</span>
                      <span className="tabular-nums">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className={`h-full rounded-full ${ATT_BAR[key]}`} style={{ width: `${(count / RSVPS.length) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              {RSVPS.map((r) => (
                <div key={r.name} className="rounded-xl border border-lume-line bg-white p-4 shadow-sm">
                  <div className="flex justify-between items-start gap-2">
                    <p className="font-medium text-lume-ink">{r.name}</p>
                    <span className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium ${ATT_BADGE[r.attendance]}`}>
                      {t.att[r.attendance]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t.peopleCount(r.count)} · {t.date(r.day)}
                    {r.gift && <span className="text-blue-600">{t.giftNote}</span>}
                  </p>
                  {r.message[lang] && <p className="text-sm text-gray-700 mt-2 italic">&ldquo;{r.message[lang]}&rdquo;</p>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  suffix,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: typeof Users;
  accent: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-lume-line bg-white p-4 shadow-sm">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accent}`}>
        <Icon size={18} strokeWidth={1.75} />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 truncate">{label}</p>
        <p className="text-2xl font-serif text-lume-ink leading-tight">
          {value}
          {suffix}
        </p>
      </div>
    </div>
  );
}
