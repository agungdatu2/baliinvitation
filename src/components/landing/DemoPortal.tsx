"use client";

import { useState } from "react";
import { Eye, Users, Send, MailOpen, CheckCircle2, LayoutDashboard, MessageSquareText, Gift, Download } from "lucide-react";

// Demo portal client dengan DATA DUMMY (nama fiktif) — meniru tampilan portal
// asli (/portal/[token]) tanpa membaca database, supaya aman dipublikasikan.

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

const RSVPS: { name: string; attendance: Attendance; count: number; gift: boolean; message: string; date: string }[] = [
  { name: "Keluarga Mahendra", attendance: "hadir", count: 4, gift: true, message: "Selamat menempuh hidup baru! Bahagia selalu.", date: "12 Des 2026" },
  { name: "Ayu & Pasangan", attendance: "hadir", count: 2, gift: false, message: "Tidak sabar untuk hari bahagia kalian.", date: "12 Des 2026" },
  { name: "Bapak Wiryawan", attendance: "hadir", count: 2, gift: true, message: "", date: "13 Des 2026" },
  { name: "Sinta Dewi", attendance: "tidak_hadir", count: 1, gift: true, message: "Maaf belum bisa hadir, doa terbaik untuk kalian.", date: "13 Des 2026" },
  { name: "Komang Adi", attendance: "hadir", count: 1, gift: false, message: "Congratulations!", date: "14 Des 2026" },
  { name: "Nadia & Keluarga", attendance: "belum_tahu", count: 3, gift: false, message: "Kami kabari lagi ya.", date: "14 Des 2026" },
];

const STATUS_LABEL: Record<Status, string> = {
  pending: "Belum dikirim",
  sent: "Terkirim",
  opened: "Dibuka",
  responded: "Sudah RSVP",
};
const STATUS_BADGE: Record<Status, string> = {
  pending: "bg-gray-100 text-gray-600",
  sent: "bg-blue-100 text-blue-700",
  opened: "bg-amber-50 text-amber-700",
  responded: "bg-green-100 text-green-700",
};
const ATT_LABEL: Record<Attendance, string> = { hadir: "Hadir", tidak_hadir: "Tidak Hadir", belum_tahu: "Belum Tahu" };
const ATT_BADGE: Record<Attendance, string> = {
  hadir: "bg-green-100 text-green-700",
  tidak_hadir: "bg-red-50 text-red-600",
  belum_tahu: "bg-amber-50 text-amber-700",
};
const ATT_BAR: Record<Attendance, string> = { hadir: "bg-green-600", tidak_hadir: "bg-red-500", belum_tahu: "bg-amber-500" };

const TABS = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { id: "tamu", label: "Tamu", icon: Users },
  { id: "rsvp", label: "RSVP", icon: MessageSquareText },
] as const;

export default function DemoPortal() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("ringkasan");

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
            <p className="text-[11px] uppercase tracking-widest text-lume-gold">Portal Client · Demo</p>
            <h1 className="font-serif text-lg text-lume-ink truncate">Arya &amp; Maya</h1>
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-10 bg-lume-bg/95 backdrop-blur border-b border-lume-line overflow-x-auto">
        <div className="max-w-2xl mx-auto px-4 flex gap-1 py-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm whitespace-nowrap transition ${
                  tab === t.id ? "bg-lume-ink text-white font-medium" : "text-gray-500 hover:bg-white hover:text-lume-ink"
                }`}
              >
                <Icon size={15} strokeWidth={1.75} />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 pb-16 pt-5 space-y-6">
        <p className="text-center text-xs text-gray-500 bg-white border border-lume-line rounded-lg py-2 px-3">
          Ini tampilan demo dengan data dummy — bukan client asli.
        </p>

        {tab === "ringkasan" && (
          <>
            <a
              href="/theme-preview/nocturne?intro=0"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-lume-ink text-white text-sm font-medium shadow-sm hover:opacity-90 transition"
            >
              <Eye size={16} strokeWidth={1.75} />
              Preview Undangan
            </a>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Total Tamu" value={total} icon={Users} accent="bg-slate-100 text-slate-600" />
              <Stat label="Terkirim" value={terkirim} icon={Send} accent="bg-blue-100 text-blue-600" />
              <Stat label="Dibuka" value={dibuka} icon={MailOpen} accent="bg-lume-gold/15 text-lume-gold" />
              <Stat label="Sudah RSVP" value={sudahRsvp} icon={CheckCircle2} accent="bg-green-100 text-green-600" />
            </div>
            <div className="rounded-xl border border-lume-line bg-white p-5 shadow-sm">
              <h2 className="font-serif text-lg text-lume-ink mb-4">Ringkasan RSVP</h2>
              <div className="grid grid-cols-3 divide-x divide-lume-line text-center">
                <div>
                  <p className="text-2xl font-serif text-green-700">{hadir.length}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Hadir</p>
                </div>
                <div>
                  <p className="text-2xl font-serif text-red-600">{tidakHadir}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Tidak Hadir</p>
                </div>
                <div>
                  <p className="text-2xl font-serif text-lume-gold">{estimasi}</p>
                  <p className="text-xs text-gray-500 mt-0.5">Estimasi Orang</p>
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
                  {STATUS_LABEL[g.status]}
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
                Download CSV
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Estimasi Tamu Hadir" value={estimasi} suffix=" orang" icon={Users} accent="bg-lume-gold/15 text-lume-gold" />
              <Stat label="Konfirmasi Kirim Gift" value={giftCount} suffix=" tamu" icon={Gift} accent="bg-lume-gold/15 text-lume-gold" />
            </div>
            <div className="rounded-xl border border-lume-line bg-white p-5 shadow-sm space-y-3">
              {(["hadir", "tidak_hadir", "belum_tahu"] as Attendance[]).map((key) => {
                const count = RSVPS.filter((r) => r.attendance === key).length;
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>{ATT_LABEL[key]}</span>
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
                      {ATT_LABEL[r.attendance]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {r.count} orang · {r.date}
                    {r.gift && <span className="text-blue-600"> · Konfirmasi kirim gift</span>}
                  </p>
                  {r.message && <p className="text-sm text-gray-700 mt-2 italic">&ldquo;{r.message}&rdquo;</p>}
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
