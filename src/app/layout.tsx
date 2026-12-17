import type { Metadata } from "next";
import { Cormorant, Hanken_Grotesk, Cormorant_Garamond, Dancing_Script, Bodoni_Moda, Fredoka, Pinyon_Script } from "next/font/google";
import localFont from "next/font/local";
import { GoogleTagManager } from "@next/third-parties/google";
import "./globals.css";

// Google Tag Manager — id dari user, dipasang site-wide (semua route, admin
// maupun undangan publik) lewat root layout. <GoogleTagManager> dari
// @next/third-parties sudah handle <script> gtm.js-nya; <noscript><iframe>
// fallback (wajib dipasang manual, tidak disertakan otomatis oleh komponen
// itu) ditaruh persis di awal <body> sesuai instruksi resmi Google.
const GTM_ID = "GTM-PZGFFWFK";

// Dipakai tema "Lume" (redesign fine-art/editorial paper) — self-hosted otomatis
// oleh next/font, jadi tidak butuh <link> Google Fonts dan tidak ada risiko CDN gagal.
// Heading: Cormorant. Body/label: Hanken Grotesk sebagai placeholder sementara
// pengganti "Lausanne" (font berbayar, bukan di Google Fonts) — ganti ke Lausanne
// via next/font/local begitu file .woff2 lisensinya tersedia.
const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["italic", "normal"],
  variable: "--font-groove-display",
});
const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-groove-body",
});
const hankenGroteskLabel = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-groove-label",
});
// Dipakai khusus LoadingScreen (gate video-hero) — typeface terpisah dari display utama.
const cormorantLoading = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic", "normal"],
  variable: "--font-loading-display",
});
// Dipakai khusus tema "Reverie" untuk heading (font-reverie-display) — terpisah dari
// --font-groove-display supaya tema Lume tidak ikut berubah.
const vogue = localFont({
  src: "./fonts/Vogue.otf",
  variable: "--font-reverie-display",
});
// Dipakai khusus LoadingScreen tema "Muse" (nama pasangan raksasa) — serif klasik,
// terpisah dari --font-loading-display (Cormorant, dipakai Lume & Reverie). Bukan
// EB Garamond (weight-nya mentok 400, tidak ada versi lebih tipis) — Cormorant
// Garamond dipilih karena tetap satu keluarga visual Garamond tapi punya weight 300.
const museLoadingFont = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["italic", "normal"],
  variable: "--font-muse-loading",
});
// Aksen 1 kata di headline landing page (mis. "with") — cursive, dipakai
// bersama --font-groove-display, bukan pengganti heading utama.
const dancingScript = Dancing_Script({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-script",
});
// Dipakai khusus tema "Nocturne" — serif kontras tinggi (garis tebal-tipis
// dramatis), sengaja beda keluarga dari Cormorant/Vogue/Cormorant Garamond yang
// sudah dipakai 3 tema lain, supaya "dark & moody" Nocturne kerasa beda secara
// tipografi walau palet warnanya masih berbagi token `groove-*` yang sama.
const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["italic", "normal"],
  variable: "--font-nocturne-display",
});

// Dipakai khusus tema "Confetti" (ulang tahun anak) — rounded & ceria.
const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-confetti-display",
});

// Dipakai khusus tema "Solace" — tulisan tangan tipis & anggun untuk rujukan
// ayat/doa (lebih ramping dari Dancing Script).
const pinyonScript = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-solace-script",
});

export const metadata: Metadata = {
  // Wajib supaya og:image dengan URL relatif (mis. "/brand/logo.webp") di-resolve
  // jadi URL absolut — tanpa ini, WhatsApp/aplikasi chat lain gagal fetch gambar
  // preview link (mereka butuh URL absolut, bukan relatif).
  metadataBase: new URL("https://baliinvitation.com"),
  title: "BaliInvitation - Undangan Digital",
  description:
    "BaliInvitation — undangan digital premium untuk pernikahan, ulang tahun, melaspas, dan acara lainnya. Pilih tema, kelola tamu & RSVP dari satu tempat.",
  openGraph: {
    title: "BaliInvitation - Undangan Digital",
    description: "Buat undangan pernikahan digital, kelola tamu & RSVP, semuanya dari satu tempat.",
    images: ["/brand/logo.webp"],
    siteName: "BaliInvitation",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${cormorant.variable} ${hankenGrotesk.variable} ${hankenGroteskLabel.variable} ${cormorantLoading.variable} ${vogue.variable} ${museLoadingFont.variable} ${dancingScript.variable} ${bodoniModa.variable} ${fredoka.variable} ${pinyonScript.variable}`}
    >
      <body>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {children}
      </body>
      <GoogleTagManager gtmId={GTM_ID} />
    </html>
  );
}
