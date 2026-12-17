import { notFound } from "next/navigation";
import { TEMPLATE_REGISTRY } from "@/components/templates/registry";
import { InvitationData } from "@/types/invitation";

export const dynamic = "force-dynamic";

// Preview tema tanpa undangan asli — dipakai tombol "Lihat" di admin/themes.
// Semua field foto/video/musik/galeri sengaja dikosongkan supaya tiap komponen
// jatuh ke placeholder bawaannya sendiri (picsum, DEFAULT_HERO_VIDEO_URL, dst).
// Foto stok gratis (Unsplash) khusus sampel preview tema Confetti — jangan pakai foto client.
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
const CONFETTI_SAMPLE_COVER = unsplash("1757693075207-32944391b4de");
const CONFETTI_SAMPLE_GALLERY = [
  "1757693075165-228a9952e054",
  "1636256373111-cddaa1470363",
  "1631397831385-b6023fd545ac",
  "1610851024274-0163b12f8022",
  "1790699591510-27453855f3b1",
].map(unsplash);

export default function ThemePreviewPage({
  params,
  searchParams,
}: {
  params: { key: string };
  searchParams: {
    lang?: string;
    intro?: string;
    hidden?: string;
    bg?: string;
    gallery?: string;
    // Hanya tema "confetti" — isi data sendiri lewat URL saat review lokal (mis. data
    // client asli) tanpa menyimpannya di kode: host, title, venue, place, date, time, sign, cover, photos.
    host?: string;
    title?: string;
    venue?: string;
    place?: string;
    date?: string;
    time?: string;
    sign?: string;
    cover?: string;
    photos?: string;
  };
}) {
  const Template = TEMPLATE_REGISTRY[params.key];
  if (!Template) return notFound();
  // Reverie preview default ke Inggris (bisa override manual via ?lang=id); tema
  // lain tetap default Indonesia seperti semula.
  const defaultLanguage: "id" | "en" = params.key === "reverie" ? "en" : "id";
  const language: "id" | "en" =
    searchParams.lang === "en" ? "en" : searchParams.lang === "id" ? "id" : defaultLanguage;
  // ?intro=0 lompat splash loading — mempercepat iterasi desain tanpa nunggu animasi tiap reload.
  const hasIntro = searchParams.intro !== "0";
  // ?hidden=gift,dressCode — test-only, buat coba fitur "hide section" (lihat
  // REVERIE_SECTION_KEYS) tanpa perlu bikin undangan asli.
  const hiddenSections = searchParams.hidden ? searchParams.hidden.split(",") : [];
  // ?bg=image / ?bg=slideshow — test-only, coba tipe background Reverie/Muse
  // (default "video" kalau tidak di-set, sama seperti perilaku lama).
  const backgroundType: "video" | "image" | "slideshow" =
    searchParams.bg === "image" ? "image" : searchParams.bg === "slideshow" ? "slideshow" : "video";
  // ?gallery=masonry / ?gallery=grid — test-only, coba style Gallery tanpa perlu
  // bikin undangan asli (default "default" kalau tidak di-set).
  const galleryStyle: "default" | "masonry" | "grid" =
    searchParams.gallery === "masonry" ? "masonry" : searchParams.gallery === "grid" ? "grid" : "default";

  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 60);
  const eventDateIso = eventDate.toISOString();
  // EventItem.date dikonsumsi sebagai tanggal-saja (digabung "T" + timeStart di
  // EventDetails), bukan datetime ISO lengkap — beda dari InvitationData.eventDate.
  const isConfetti = params.key === "confetti";
  const confettiDate = isConfetti && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date ?? "") ? (searchParams.date as string) : null;
  const confettiTime = isConfetti && /^\d{1,2}:\d{2}$/.test(searchParams.time ?? "") ? (searchParams.time as string) : "16:00";
  const eventDateOnly = confettiDate ?? eventDateIso.slice(0, 10);

  // Konten yang diketik langsung oleh client (greeting, quote, love story, nama
  // acara) — beda dari label UI tetap yang datang dari dict getDict() — jadi perlu
  // versi id/en sendiri di sini supaya preview bahasa Inggris benar-benar berbahasa
  // Inggris, bukan cuma UI chrome-nya saja.
  const content =
    language === "en"
      ? {
          guestName: "Guest",
          quote: "Love is patient, love is kind. It does not envy, it does not boast, it is not proud. Love never fails.",
          greeting: "With heartfelt gratitude, we invite you to celebrate our special day with us.",
          loveStory: [
            { title: "First Met", story: "We were brought together at a family gathering in Bali, and our story began from there." },
            { title: "Growing Closer", story: "Slowly we got to know each other more deeply, through ups and downs, learning to support one another." },
            { title: "The Proposal", story: "At a place full of memories for the two of us, he got down on one knee and asked if I'd spend the rest of my life with him." },
            { title: "Towards the Wedding", story: "Now we're preparing to celebrate a new chapter in our lives, and with gratitude we invite you to celebrate it with us." },
          ],
          eventNames: { akad: "Holy Matrimony", reception: "Reception" },
        }
      : {
          guestName: "Tamu Undangan",
          quote: "Kasih itu sabar, kasih itu murah hati. Ia tidak cemburu, ia tidak memegahkan diri dan tidak sombong. Kasih tidak berkesudahan.",
          greeting:
            "Om Swastyastu, dengan penuh rasa syukur kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami.",
          loveStory: [
            { title: "Awal Bertemu", story: "Kami dipertemukan dalam sebuah acara keluarga di Bali, dan sejak itu kisah kami dimulai." },
            { title: "Menjalin Kedekatan", story: "Perlahan kami saling mengenal lebih dalam, melewati suka duka, dan belajar untuk saling menguatkan satu sama lain." },
            { title: "Melamar", story: "Di tempat yang penuh kenangan bagi kami berdua, ia berlutut dan bertanya apakah saya bersedia menghabiskan sisa hidup bersamanya." },
            { title: "Menuju Pernikahan", story: "Kini kami bersiap merayakan babak baru dalam hidup kami, dan dengan penuh syukur mengundang Anda untuk turut merayakannya." },
          ],
          eventNames: { akad: "Akad Nikah", reception: "Resepsi" },
        };

  // Grand Opening (dan tema non-wedding sejenis) tidak punya akad/resepsi —
  // satu event tunggal dengan nama acaranya sendiri.
  const isGrandOpening = params.key === "grand-opening";
  const confettiEvents = [
    {
      name: "Birthday Party",
      date: eventDateOnly,
      timeStart: confettiTime,
      timeEnd: "Selesai",
      timezone: "WITA",
      venueName: searchParams.venue || "Rumah Kayla",
      location: searchParams.place || "Jl. Contoh No. 1, Denpasar, Bali",
      mapsUrl: "https://maps.google.com",
    },
  ];
  const events = isConfetti
    ? confettiEvents
    : isGrandOpening
    ? [
        {
          name: "Grand Opening",
          date: eventDateOnly,
          timeStart: "13:00",
          timeEnd: "Selesai",
          timezone: "WITA",
          venueName: "Surya Perkasa Motor",
          location: "Jl. Gatot Subroto Timur No.88, Dangin Puri Kaja, Kota Denpasar, Bali",
          mapsUrl: "https://maps.google.com",
        },
      ]
    : [
        {
          name: content.eventNames.akad,
          date: eventDateOnly,
          timeStart: "09:00",
          timeEnd: "10:00",
          venueName: "The Garden Grille",
          location: "Jl. Taman Palem Lestari No.1 Blok B 13, Cengkareng Barat, Jakarta, 11730, Indonesia",
          mapsUrl: "https://maps.google.com",
        },
        {
          name: content.eventNames.reception,
          date: eventDateOnly,
          timeStart: "12:00",
          timeEnd: "14:00",
          venueName: "The Garden Grille",
          location: "Jl. Taman Palem Lestari No.1 Blok B 13, Cengkareng Barat, Jakarta, 11730, Indonesia",
          mapsUrl: "https://maps.google.com",
        },
      ];

  const data: InvitationData = {
    slug: "preview",
    status: "published",
    language,
    templateKey: params.key,
    clientName: "Preview",
    groomNickname: "Made",
    groomFullName: "I Made Wirawan",
    groomParents: "Bapak I Wayan Contoh & Ibu Ni Kadek Contoh",
    groomInstagram: "made.wirawan",
    brideNickname: "Ayu",
    brideFullName: "Ni Ayu Kirana",
    brideParents: "Bapak I Nyoman Contoh & Ibu Ni Putu Contoh",
    brideInstagram: "ayu.kirana",
    eventTitle: isConfetti ? searchParams.title || "Ulang Tahun ke-1" : isGrandOpening ? "Grand Opening" : undefined,
    hostName: isConfetti ? searchParams.host || "Kayla Putri Anindya" : isGrandOpening ? "Surya Perkasa Motor" : undefined,
    quote: isConfetti
      ? searchParams.sign || "Ayah & Bunda"
      : params.key === "solace"
        ? // Format Solace: baris 1 = rujukan (tulisan tangan), sisanya = isi doa.
          language === "en"
          ? "Rg Veda X.85.42.\nO Lord, bestow upon this couple lasting happiness, health, and unity that is never broken, a long life, and a home full of joy together with all their descendants."
          : "Rg Veda X.85.42.\nYa Tuhanku Yang Maha Pengasih, anugrahkanlah kepada pasangan ini senantiasa kebahagiaan, kesehatan, tetap bersatu dan tidak pernah terpisahkan, panjang umur dan tinggal di rumah yang penuh kegembiraan bersama seluruh keturunannya"
        : content.quote,
    greeting: isConfetti
      ? "Dengan penuh syukur dan cinta, kami mengundang Anda untuk ikut merayakan hari bahagia si kecil."
      : isGrandOpening
      ? "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu."
      : content.greeting,
    eventDate: confettiDate ? `${confettiDate}T${confettiTime.padStart(5, "0")}:00+08:00` : eventDateIso,
    coverImage: isConfetti ? searchParams.cover || CONFETTI_SAMPLE_COVER : undefined,
    galleryImages: isConfetti
      ? searchParams.photos
        ? searchParams.photos.split(",").map((u) => u.trim()).filter(Boolean)
        : CONFETTI_SAMPLE_GALLERY
      : [
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
      "https://assets.mixkit.co/videos/34371/34371-720.mp4",
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1615966650071-855b15f29ad1?auto=format&fit=crop&w=900&q=80",
    ],
    loveStory: content.loveStory,
    events,
    bankAccounts: [
      { bank: "BCA", accountNumber: "1234567890", accountName: "I Made Wirawan" },
      { bank: "Mandiri", accountNumber: "0987654321", accountName: "Ni Ayu Kirana" },
    ],
    dressCode: [
      { label: "Ivory", hex: "#f2ede4" },
      { label: "Espresso", hex: "#2b2420" },
      { label: "Taupe", hex: "#93826d" },
      { label: "Dusty Rose", hex: "#d9b8ae" },
    ],
    hasIntro,
    maxGalleryImages: null,
    hiddenSections,
    // Musik latar contoh — "Wedding Harp" (Mixkit, no watermark/attribution),
    // instrumental harpa lembut yang related buat semua tema preview.
    musicUrl: isConfetti ? undefined : "https://assets.mixkit.co/music/672/672.mp3",
    backgroundType,
    galleryStyle,
    backgroundImage: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1600&q=85",
    backgroundSlideshowImages: [
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1600&q=85",
    ],
  };

  return <Template data={data} guestName={content.guestName} />;
}
