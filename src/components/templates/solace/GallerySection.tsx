"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, MotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { InvitationData } from "@/types/invitation";
import { getDict } from "@/lib/i18n/lume";

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m3u8)(\?.*)?$/i;

// Bentuk & perataan vertikal bergantian per foto supaya "film strip"-nya tidak
// monoton: lengkung (arch), persegi panjang, persegi.
const SHAPES = [
  { aspect: "aspect-[3/4]", arch: true, align: "self-start" },
  { aspect: "aspect-[4/5]", arch: false, align: "self-end" },
  { aspect: "aspect-square", arch: false, align: "self-center" },
  { aspect: "aspect-[3/4]", arch: true, align: "self-end" },
  { aspect: "aspect-[4/5]", arch: false, align: "self-start" },
] as const;

function useDims() {
  const [size, setSize] = useState({ vw: 1200, vh: 800 });
  useEffect(() => {
    const update = () => setSize({ vw: window.innerWidth, vh: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const { vw, vh } = size;
  const mobile = vw < 768;
  // Area strip = 69% tinggi layar; foto tertinggi beraspek 3:4 (tinggi = lebar x 4/3),
  // jadi lebarnya dibatasi supaya tidak menabrak judul / penunjuk di bawah.
  const itemW = Math.round(Math.min(vw * (mobile ? 0.72 : 0.3), vh * 0.69 * 0.75 * 0.95));
  return { vw, itemW, gap: mobile ? 20 : 40 };
}

// Section "Gallery" Solace — film strip bergeser horizontal mengikuti scroll
// vertikal (section di-"pin" selama foto-foto lewat). Foto yang sedang di tengah
// membesar & tegak, tetangganya mengecil, miring tipis, dan meredup; gambar di
// dalam bingkai ikut bergeser (parallax). Kata "Gallery" tulisan tangan raksasa
// bergerak lebih lambat di belakang. Klik foto -> tampilan penuh (portal).
export default function GallerySection({ data, images: imagesProp }: { data: InvitationData; images?: string[] }) {
  const t = getDict(data.language);
  const images = useMemo(() => (imagesProp ?? data.galleryImages ?? []).filter((src) => src && !VIDEO_EXT_RE.test(src)), [imagesProp, data.galleryImages]);
  const n = images.length;

  const { vw, itemW, gap } = useDims();
  const travel = Math.max(0, (n - 1) * (itemW + gap));
  const sidePad = Math.max(0, (vw - itemW) / 2);

  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const trackX = useTransform(progress, [0, 1], [0, -travel]);
  const wordX = useTransform(progress, [0, 1], [0, -travel * 0.3]);
  const barScale = useTransform(progress, [0, 1], [0, 1]);

  const [current, setCurrent] = useState(0);
  useMotionValueEvent(progress, "change", (v) => setCurrent(n > 1 ? Math.round(v * (n - 1)) : 0));

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const close = useCallback(() => setLightboxIndex(null), []);
  const step = useCallback((dir: 1 | -1) => setLightboxIndex((i) => (i === null ? i : (i + dir + n) % n)), [n]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIndex, close, step]);

  if (n === 0) return null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-[#2b2f18] text-[#f6f1e7]"
      style={{ height: `calc(${travel}px + 100svh)` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Kata raksasa di belakang — bergerak lebih lambat dari foto (parallax) */}
        <div className="pointer-events-none absolute left-[6vw] top-1/2 -translate-y-1/2" aria-hidden="true">
          <motion.p
            style={{ x: wordX }}
            className="whitespace-nowrap font-solace-script text-[34vw] md:text-[24vw] leading-none text-[#f6f1e7]/[0.07] select-none"
          >
            {t.navGallery}
          </motion.p>
        </div>

        {/* Judul kecil */}
        <div className="absolute inset-x-0 top-8 md:top-12 text-center">
          <p className="font-groove-label text-[11px] md:text-xs uppercase tracking-[0.4em] text-[#d9c9a3]">{t.navGallery}</p>
          <p className="mt-3 font-groove-display italic text-xl md:text-3xl text-[#f6f1e7]/85">{t.galleryHeading}</p>
        </div>

        {/* Film strip */}
        <motion.div
          style={{ x: trackX, paddingLeft: sidePad, paddingRight: sidePad, columnGap: gap }}
          className="absolute inset-x-0 top-[17%] bottom-[14%] flex w-max items-stretch"
        >
          {images.map((src, i) => (
            <Frame key={`${src}-${i}`} src={src} i={i} n={n} progress={progress} width={itemW} onOpen={() => setLightboxIndex(i)} />
          ))}
        </motion.div>

        {/* Penunjuk: nomor + garis progres */}
        <div className="absolute inset-x-0 bottom-6 md:bottom-9 px-6 md:px-16 flex items-center gap-4">
          <p className="font-groove-label text-xs tracking-[0.3em] tabular-nums text-[#f6f1e7]/80">
            {String(current + 1).padStart(2, "0")} <span className="text-[#f6f1e7]/40">/ {String(n).padStart(2, "0")}</span>
          </p>
          <div className="relative h-px flex-1 bg-[#f6f1e7]/20">
            <motion.div style={{ scaleX: barScale }} className="absolute inset-0 origin-left bg-[#d9c9a3]" />
          </div>
          <p className="hidden md:block font-groove-label text-[11px] uppercase tracking-[0.3em] text-[#f6f1e7]/50">Scroll</p>
        </div>
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightboxIndex !== null && (
              <motion.div
              key="lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-[9500] flex items-center justify-center bg-black/90 p-4"
              onClick={close}
            >
              <button onClick={close} aria-label="Close" className="absolute right-5 top-5 rounded-full border border-white/30 p-2 text-white hover:bg-white/10">
                <X size={20} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous"
                className="absolute left-3 md:left-8 rounded-full border border-white/30 p-2 text-white hover:bg-white/10"
              >
                <ChevronLeft size={22} />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img
                key={lightboxIndex}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                src={images[lightboxIndex]}
                alt=""
                onClick={(e) => e.stopPropagation()}
                className="max-h-[88vh] max-w-[92vw] object-contain"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                aria-label="Next"
                className="absolute right-3 md:right-8 rounded-full border border-white/30 p-2 text-white hover:bg-white/10"
              >
                <ChevronRight size={22} />
              </button>
              <p className="absolute bottom-5 left-1/2 -translate-x-1/2 font-groove-label text-xs tracking-[0.3em] text-white/70 tabular-nums">
                {lightboxIndex + 1} / {n}
              </p>
            </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}

function Frame({
  src,
  i,
  n,
  progress,
  width,
  onOpen,
}: {
  src: string;
  i: number;
  n: number;
  progress: MotionValue<number>;
  width: number;
  onOpen: () => void;
}) {
  const shape = SHAPES[i % SHAPES.length];
  // d = jarak foto ini dari "fokus" (0 = tepat di tengah layar, ±1 = tetangganya)
  const d = useTransform(progress, (v) => (n > 1 ? v * (n - 1) - i : 0));
  const scale = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 1.2) * 0.1);
  const rotate = useTransform(d, (v) => Math.max(-1.2, Math.min(1.2, v)) * -3);
  const opacity = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 1.6) * 0.28);
  const imgX = useTransform(d, (v) => v * -42);

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      aria-label={`Photo ${i + 1}`}
      style={{ width, scale, rotate, opacity }}
      className={`${shape.align} shrink-0 cursor-zoom-in`}
    >
      <div className={`relative w-full overflow-hidden bg-[#1c1f0d] ${shape.aspect} ${shape.arch ? "rounded-t-[999px]" : "rounded-[3px]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <motion.img src={src} alt="" draggable={false} style={{ x: imgX, scale: 1.25 }} className="h-full w-full object-cover" />
      </div>
    </motion.button>
  );
}
