"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { getDict, Lang } from "@/lib/i18n/lume";
import { WishItem } from "@/types/invitation";
import { BODY } from "./typography";

const DEMO_WISHES: Record<"id" | "en", { guestName: string; message: string }[]> = {
  id: [
    { guestName: "Dewi Anjani", message: "Selamat menempuh hidup baru! Semoga selalu bahagia dan langgeng sampai kakek nenek." },
    { guestName: "Rangga Pratama", message: "Kalian pasangan yang sangat serasi. Turut berbahagia atas pernikahan kalian!" },
    { guestName: "Putu Ayu Lestari", message: "Selamat ya buat kalian berdua, semoga rumah tangganya sakinah mawaddah warahmah." },
  ],
  en: [
    { guestName: "Dewi Anjani", message: "Congratulations on your new journey together! Wishing you a lifetime of happiness." },
    { guestName: "Rangga Pratama", message: "You two are such a perfect match. So happy for your wedding!" },
    { guestName: "Putu Ayu Lestari", message: "Congratulations to you both — may your marriage be filled with love and blessings." },
  ],
};

function demoWishes(lang?: Lang): WishItem[] {
  return DEMO_WISHES[lang === "en" ? "en" : "id"].map((w, i) => ({ id: `demo-${i}`, ...w, createdAt: new Date().toISOString() }));
}

// Daftar ucapan: state awal dari SSR (initialWishes), lalu fetch ulang setiap ada
// RSVP baru ("rsvp-submitted"). Di preview (invitationId "preview") tampil demo.
function useWishes(invitationId: string, lang?: Lang, initialWishes?: WishItem[]) {
  const [wishes, setWishes] = useState<WishItem[]>(() => initialWishes ?? (invitationId === "preview" ? demoWishes(lang) : []));
  useEffect(() => {
    const load = () => {
      fetch(`/api/rsvp?invitationId=${invitationId}`)
        .then((r) => r.json())
        .then((data: WishItem[]) => {
          const real = Array.isArray(data) ? data.filter((w) => w.message?.trim()) : [];
          setWishes(real.length === 0 && invitationId === "preview" ? demoWishes(lang) : real);
        })
        .catch(() => {});
    };
    load();
    window.addEventListener("rsvp-submitted", load);
    return () => window.removeEventListener("rsvp-submitted", load);
  }, [invitationId, lang]);
  return wishes;
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.2 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

interface Props {
  invitationId: string;
  guestName?: string;
  guestId?: string;
  lang?: Lang;
  initialWishes?: WishItem[];
}

// Section RSVP + ucapan Solace — latar krem, judul "RSVP" tulisan tangan, form
// berinput garis-bawah (tanpa kotak) dengan pilihan hadir berbentuk pil, dan
// ucapan tamu ditampilkan sebagai kartu "surat" yang berganti dengan transisi
// geser-pudar. guestCount tetap dikirim 1 (sama seperti tema lain).
export default function RSVPSection({ invitationId, guestName, guestId, lang, initialWishes }: Props) {
  const t = getDict(lang);
  const wishes = useWishes(invitationId, lang, initialWishes);

  const [form, setForm] = useState({ guestName: guestName ?? "", attendance: "hadir", guestCount: 1, message: "", sendingGift: false });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [wishes.length]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invitationId, guestId, ...form }),
      });
      if (!res.ok) throw new Error("rsvp failed");
      setSent(true);
      window.dispatchEvent(new CustomEvent("rsvp-submitted"));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  // text-base (16px) — di bawah itu Safari/Chrome mobile auto-zoom saat input difokus.
  const fieldClass =
    "w-full rounded-none border-0 border-b border-[#2b2f18]/30 bg-transparent px-0 py-3 text-base text-[#2b2f18] placeholder:text-[#2b2f18]/40 focus:border-[#2b2f18] focus:outline-none transition-colors";
  const labelClass = "block font-groove-label text-[11px] uppercase tracking-[0.3em] text-[#2b2f18]/60";

  const wish = wishes[page % Math.max(wishes.length, 1)];
  const hasWishes = wishes.length > 0;

  return (
    <section id="rsvp" className="bg-[#f6f1e7] px-6 py-24 text-[#2b2f18] md:py-32">
      <div className="mx-auto max-w-5xl">
        <motion.div {...fadeUp()} className="mx-auto max-w-xl text-center">
          <p className="font-solace-script text-6xl md:text-7xl leading-none">RSVP</p>
          <h2 className="mt-5 font-groove-display italic text-xl md:text-2xl leading-snug text-[#2b2f18]/80">{t.rsvpHeading}</h2>
        </motion.div>

        <div className={`mt-14 md:mt-20 grid gap-16 md:gap-20 ${hasWishes ? "md:grid-cols-2 md:items-start" : "mx-auto max-w-md"}`}>
          {/* Form / sukses */}
          <motion.div {...fadeUp(0.1)}>
            <AnimatePresence mode="wait" initial={false}>
              {sent ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center py-10 text-center"
                >
                  <svg viewBox="0 0 52 52" className="h-16 w-16" fill="none" stroke="#2b2f18" strokeWidth={1.5}>
                    <motion.circle cx="26" cy="26" r="24" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                    <motion.path d="M15 27l8 8 14-16" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.6 }} />
                  </svg>
                  <p className={`mt-6 max-w-xs ${BODY}`}>{t.rsvpSuccess}</p>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} className="space-y-8 text-left">
                  <div>
                    <label className={labelClass}>{t.nameLabel}</label>
                    <input
                      required
                      placeholder={t.namePlaceholder}
                      className={fieldClass}
                      value={form.guestName}
                      onChange={(e) => setForm({ ...form, guestName: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>{t.attendanceLabel}</label>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      {[
                        { value: "hadir", label: t.attendYes },
                        { value: "tidak_hadir", label: t.attendNo },
                      ].map((opt) => {
                        const active = form.attendance === opt.value;
                        return (
                          <button
                            type="button"
                            key={opt.value}
                            onClick={() => setForm({ ...form, attendance: opt.value })}
                            className={`flex items-center justify-center gap-2 rounded-full border px-3 py-3.5 font-groove-label text-[11px] uppercase tracking-[0.18em] transition-colors ${
                              active ? "border-[#2b2f18] bg-[#2b2f18] text-[#f6f1e7]" : "border-[#2b2f18]/30 text-[#2b2f18]/70 hover:border-[#2b2f18]"
                            }`}
                          >
                            <AnimatePresence initial={false}>
                              {active && (
                                <motion.span
                                  key="tick"
                                  initial={{ width: 0, opacity: 0 }}
                                  animate={{ width: 14, opacity: 1 }}
                                  exit={{ width: 0, opacity: 0 }}
                                  transition={{ duration: 0.25 }}
                                  className="inline-flex overflow-hidden"
                                >
                                  <Check size={14} strokeWidth={2} />
                                </motion.span>
                              )}
                            </AnimatePresence>
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>{t.wishesLabel}</label>
                    <textarea className={`${fieldClass} resize-none`} rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>

                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={form.sendingGift}
                      onChange={(e) => setForm({ ...form, sendingGift: e.target.checked })}
                      className="h-4 w-4 accent-[#2b2f18]"
                    />
                    <span className="font-groove-body text-sm text-[#2b2f18]/75">{t.sendingGiftLabel}</span>
                  </label>

                  {error && <p className="font-groove-body text-sm text-red-700">{t.rsvpError}</p>}

                  <button
                    disabled={loading}
                    className="w-full rounded-md bg-[#2b2f18] py-4 font-groove-label text-sm uppercase tracking-[0.3em] text-[#f6f1e7] transition hover:bg-black disabled:opacity-50"
                  >
                    {loading ? t.sending : t.send}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Ucapan */}
          {hasWishes && (
            <motion.div {...fadeUp(0.2)}>
              <p className="font-groove-label text-[11px] uppercase tracking-[0.3em] text-[#2b2f18]/60">{t.wishesHeading}</p>

              <div className="relative mt-4 min-h-[17rem] bg-[#fdfcf8] p-8 md:p-10 shadow-[0_28px_44px_-28px_rgba(43,47,24,0.45)]">
                <span aria-hidden="true" className="absolute left-6 top-3 font-solace-script text-8xl leading-none text-[#d9c9a3]">
                  &ldquo;
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={wish.id}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="relative pt-10"
                  >
                    <p className="font-groove-display italic text-xl md:text-2xl leading-relaxed text-[#2b2f18]/90">{wish.message}</p>
                    <p className="mt-6 font-groove-label text-[11px] uppercase tracking-[0.3em] text-[#2b2f18]/80">{wish.guestName}</p>
                    <p className="mt-1 font-groove-label text-[10px] uppercase tracking-[0.2em] text-[#2b2f18]/45">
                      {new Date(wish.createdAt).toLocaleDateString(t.dateLocale, { day: "2-digit", month: "short", year: "numeric" })}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {wishes.length > 1 && (
                <div className="mt-5 flex items-center gap-4">
                  <button
                    type="button"
                    aria-label="Previous"
                    onClick={() => setPage((p) => (p - 1 + wishes.length) % wishes.length)}
                    className="rounded-full border border-[#2b2f18]/30 p-2.5 transition hover:border-[#2b2f18] hover:bg-[#2b2f18] hover:text-[#f6f1e7]"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={t.rsvpNext}
                    onClick={() => setPage((p) => (p + 1) % wishes.length)}
                    className="rounded-full border border-[#2b2f18]/30 p-2.5 transition hover:border-[#2b2f18] hover:bg-[#2b2f18] hover:text-[#f6f1e7]"
                  >
                    <ArrowRight size={16} />
                  </button>
                  <p className="font-groove-label text-[11px] tracking-[0.3em] tabular-nums text-[#2b2f18]/55">
                    {(page % wishes.length) + 1} / {wishes.length}
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
