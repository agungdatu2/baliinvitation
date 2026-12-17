"use client";

import { motion } from "motion/react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";

const fadeIn = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: false, amount: 0.4 },
  transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] as const },
});

// Kolom `quote` cuma satu string, jadi formatnya: BARIS PERTAMA = sumber/rujukan
// (mis. "Rg Veda X.85.42." — tampil sebagai tulisan tangan), baris sisanya =
// isi doa/ayat. Kalau cuma satu baris (atau baris pertama terlalu panjang untuk
// jadi rujukan), seluruhnya dianggap isi dan bagian rujukan dilewati.
function splitQuote(raw: string): { reference: string | null; text: string } {
  const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length >= 2 && lines[0].length <= 48) return { reference: lines[0], text: lines.slice(1).join(" ") };
  return { reference: null, text: lines.join(" ") };
}

// Section ayat/doa pembuka Solace — latar putih gading, rujukan bertulisan
// tangan, garis vertikal tipis yang "tergambar" turun, lalu doa dengan jarak
// huruf lebar di tengah. Muncul SEBELUM section mempelai.
export default function VerseSection({ data }: { data: InvitationData }) {
  const t = getDict(data.language);
  const { reference, text } = splitQuote(data.quote || t.defaultPrayerQuote);

  return (
    <section id="verse" className="bg-[#fdfcf8] text-[#3f4034] px-6 py-24 md:py-36">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        {reference && (
          <motion.p {...fadeIn()} className="font-solace-script text-6xl md:text-7xl leading-tight text-[#2b2f18]/85">
            {reference}
          </motion.p>
        )}

        <motion.span
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: false, amount: 0.8 }}
          transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className={`block h-14 md:h-16 w-px origin-top bg-[#3f4034]/45 ${reference ? "mt-10 md:mt-12" : ""}`}
        />

        <motion.p
          {...fadeIn(0.3)}
          className="mt-10 md:mt-12 font-groove-label text-[15px] md:text-lg leading-[2] md:leading-[2.1] tracking-[0.06em] text-[#3f4034]/85"
        >
          {text}
        </motion.p>
      </div>
    </section>
  );
}
