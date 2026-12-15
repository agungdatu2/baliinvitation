import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TEMPLATE_REGISTRY } from "@/components/templates/registry";
import { InvitationData } from "@/types/invitation";
import { recordInvitationView, ViaParam } from "@/lib/portal/track-view";
import LanguageToggle from "@/components/LanguageToggle";

// Pilih versi EN kalau lang==="en" DAN field EN-nya diisi, selain itu fallback
// ke versi ID — jadi admin boleh isi field EN bertahap (Undangan Multi-Bahasa,
// lihat komentar Invitation.bilingualEnabled di schema.prisma) tanpa bikin
// bagian yang belum diterjemahkan jadi kosong.
function pick(idValue: string | null | undefined, enValue: string | null | undefined, lang: "id" | "en") {
  if (lang === "en" && enValue) return enValue;
  return idValue ?? undefined;
}

export const dynamic = "force-dynamic";

// status ("draft" | "published") gates PUBLIC access — draft is only visible
// to a logged-in admin (preview before publishing) or via ?portal_preview.
// Guests hitting a draft/unpublished slug see the "not published" screen below.
async function getInvitation(slug: string) {
  return prisma.invitation.findUnique({
    where: { slug },
    include: { template: true, package: true },
  });
}

// Package.activeMonths (kalau diisi admin) membuat undangan expired otomatis
// eventDate + N bulan — null berarti tidak pernah expired.
function isExpired(eventDate: Date, activeMonths: number | null | undefined) {
  if (!activeMonths) return false;
  const expiresAt = new Date(eventDate);
  expiresAt.setMonth(expiresAt.getMonth() + activeMonths);
  return new Date() > expiresAt;
}

// ?g={guestCode} is the personalized/tracked link; ?to=Nama is the older untracked
// mass-broadcast link and keeps working as a fallback (spec section 2).
async function resolveGuest(invitationId: string, guestCode?: string) {
  if (!guestCode) return null;
  const guest = await prisma.guest.findUnique({ where: { guestCode } });
  if (!guest || guest.invitationId !== invitationId) return null;
  return guest;
}

// Video (.mp4/.webm/.mov) tidak valid sebagai og:image — WhatsApp/aplikasi chat
// butuh gambar statis untuk thumbnail link preview.
const VIDEO_EXT_RE = /\.(mp4|webm|mov|m3u8)(\?.*)?$/i;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const inv = await getInvitation(params.slug);
  if (!inv) return {};
  const title = inv.hostName
    ? `${inv.eventTitle ?? "Undangan"} — ${inv.hostName}`
    : `The Wedding of ${inv.groomNickname} & ${inv.brideNickname}`;

  // Setiap link undangan harus selalu punya thumbnail waktu di-share (WhatsApp,
  // dst) — jangan sampai kosong hanya karena admin belum isi Cover Image.
  // Urutan fallback: Meta Image (eksplisit dari admin) > Cover Image > foto
  // galeri pertama (bukan video) > logo brand client > foto mempelai > logo
  // BaliInvitation (jaring pengaman terakhir).
  const galleryImages = (inv.galleryImages as unknown as string[]) ?? [];
  const firstGalleryPhoto = galleryImages.find((src) => !VIDEO_EXT_RE.test(src));
  const ogImage =
    inv.metaImage ||
    inv.coverImage ||
    firstGalleryPhoto ||
    inv.hostLogo ||
    inv.groomPhoto ||
    inv.bridePhoto ||
    "/brand/logo.webp";

  return {
    title,
    description: inv.greeting ?? undefined,
    // Undangan bersifat privat — hanya untuk yang punya link. Jangan diindeks
    // mesin pencari (preview WhatsApp/OG tetap jalan karena tidak butuh indeks).
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    openGraph: {
      title,
      description: inv.greeting ?? undefined,
      images: [{ url: ogImage }],
      siteName: "BaliInvitation",
      type: "website",
    },
  };
}

export default async function InvitationPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { to?: string; g?: string; portal_preview?: string; lang?: string; intro?: string };
}) {
  const inv = await getInvitation(params.slug);
  if (!inv) return notFound();

  const Template = TEMPLATE_REGISTRY[inv.template.key];
  if (!Template) return notFound();

  // Portal's "Preview undangan" button opens this same page with ?portal_preview={token}
  // so the client can see their draft without it counting as a real guest view.
  const isPortalPreview = Boolean(searchParams.portal_preview) && searchParams.portal_preview === inv.portalToken;

  // Admin yang login boleh preview draft/unpublished lewat slug langsung
  // (tombol "Lihat" di /admin) tanpa perlu portal_preview token.
  const session = await getServerSession(authOptions);
  const isAdminPreview = Boolean(session);

  if (inv.status !== "published" && !isPortalPreview && !isAdminPreview) {
    return (
      <div className="min-h-screen bg-groove-bg flex items-center justify-center px-6 text-center">
        <div>
          <p className="font-groove-label uppercase tracking-widest text-xs text-groove-secondary mb-3">
            BaliInvitation
          </p>
          <p className="font-groove-body text-groove-ink">
            Undangan ini belum dipublikasikan. Silakan hubungi mempelai untuk informasi lebih lanjut.
          </p>
        </div>
      </div>
    );
  }

  // Expired check dilewati untuk portal preview supaya admin/client tetap bisa
  // lihat isinya walau masa aktif paketnya sudah lewat.
  if (!isPortalPreview && !inv.neverExpires && isExpired(inv.eventDate, inv.package?.activeMonths)) {
    return (
      <div className="min-h-screen bg-groove-bg flex items-center justify-center px-6 text-center">
        <div>
          <p className="font-groove-label uppercase tracking-widest text-xs text-groove-secondary mb-3">
            BaliInvitation
          </p>
          <p className="font-groove-body text-groove-ink">
            Undangan ini sudah tidak aktif. Silakan hubungi mempelai untuk informasi lebih lanjut.
          </p>
        </div>
      </div>
    );
  }

  // Diambil di server supaya WishesSection (Reverie) tidak render kosong lalu
  // "meletup" jadi penuh begitu fetch client selesai — lihat komentar
  // InvitationData.initialWishes.
  const wishRsvps = await prisma.rSVP.findMany({
    where: { invitationId: inv.id, message: { not: null } },
    orderBy: { createdAt: "desc" },
    select: { id: true, guestName: true, message: true, createdAt: true },
  });
  const initialWishes = wishRsvps
    .filter((w) => w.message?.trim())
    .map((w) => ({ ...w, createdAt: w.createdAt.toISOString() }));

  const guest = await resolveGuest(inv.id, searchParams.g);
  const viaParam: ViaParam = guest ? "guest" : searchParams.to ? "to" : "direct";
  if (!isPortalPreview && !isAdminPreview) {
    await recordInvitationView({
      invitationId: inv.id,
      guest,
      viaParam,
      userAgent: headers().get("user-agent"),
    });
  }

  const guestName = guest?.name ?? (searchParams.to ? decodeURIComponent(searchParams.to) : undefined);

  // Toggle ID/EN cuma berlaku kalau admin aktifkan bilingualEnabled untuk
  // undangan ini — kalau tidak, ?lang= di URL diabaikan dan tetap pakai
  // bahasa default (inv.language) apapun query-nya.
  const requestedLang = searchParams.lang === "en" || searchParams.lang === "id" ? searchParams.lang : undefined;
  const resolvedLang: "id" | "en" = inv.bilingualEnabled && requestedLang ? requestedLang : (inv.language as "id" | "en");

  const loveStoryRaw =
    (inv.loveStory as unknown as (InvitationData["loveStory"][number] & { titleEn?: string; storyEn?: string })[]) ?? [];
  const eventsRaw = (inv.events as unknown as (InvitationData["events"][number] & { nameEn?: string })[]) ?? [];

  const data: InvitationData = {
    id: inv.id,
    slug: inv.slug,
    status: inv.status as "draft" | "published",
    language: resolvedLang,
    templateKey: inv.template.key,
    clientName: inv.clientName,
    clientPhone: inv.clientPhone ?? undefined,
    clientNotes: inv.clientNotes ?? undefined,
    groomNickname: inv.groomNickname,
    groomFullName: inv.groomFullName,
    groomParents: inv.groomParents,
    groomInstagram: inv.groomInstagram ?? undefined,
    groomPhoto: inv.groomPhoto ?? undefined,
    brideNickname: inv.brideNickname,
    brideFullName: inv.brideFullName,
    brideParents: inv.brideParents,
    brideInstagram: inv.brideInstagram ?? undefined,
    bridePhoto: inv.bridePhoto ?? undefined,
    eventTitle: pick(inv.eventTitle, inv.eventTitleEn, resolvedLang),
    hostName: inv.hostName ?? undefined,
    hostLogo: inv.hostLogo ?? undefined,
    hostLogoSize: inv.hostLogoSize as InvitationData["hostLogoSize"],
    coverImage: inv.coverImage ?? undefined,
    metaImage: inv.metaImage ?? undefined,
    quote: pick(inv.quote, inv.quoteEn, resolvedLang),
    greeting: pick(inv.greeting, inv.greetingEn, resolvedLang),
    musicUrl: inv.musicUrl ?? undefined,
    livestreamUrl: inv.livestreamUrl ?? undefined,
    livestreamNote: inv.livestreamNote ?? undefined,
    heroVideoUrl: inv.heroVideoUrl ?? undefined,
    reverieGateImage: inv.reverieGateImage ?? undefined,
    reverieSaveTheDateImage: inv.reverieSaveTheDateImage ?? undefined,
    reverieFooterImage: inv.reverieFooterImage ?? undefined,
    weddingGiftImage: inv.weddingGiftImage ?? undefined,
    backgroundType: inv.backgroundType as InvitationData["backgroundType"],
    backgroundImage: inv.backgroundImage ?? undefined,
    backgroundColor: inv.backgroundColor ?? undefined,
    backgroundSlideshowImages: (inv.backgroundSlideshowImages as unknown as string[]) ?? [],
    hiddenSections: (inv.hiddenSections as unknown as string[]) ?? [],
    eventDate: inv.eventDate.toISOString(),
    galleryImages: (inv.galleryImages as unknown as string[]) ?? [],
    galleryStyle: (inv.galleryStyle as InvitationData["galleryStyle"]) ?? "default",
    loveStory: loveStoryRaw.map((item) => ({
      title: resolvedLang === "en" && item.titleEn ? item.titleEn : item.title,
      story: resolvedLang === "en" && item.storyEn ? item.storyEn : item.story,
    })),
    events: eventsRaw.map((event) => ({
      ...event,
      name: resolvedLang === "en" && event.nameEn ? event.nameEn : event.name,
    })),
    bankAccounts: (inv.bankAccounts as unknown as InvitationData["bankAccounts"]) ?? [],
    dressCode: (inv.dressCode as unknown as InvitationData["dressCode"]) ?? [],
    // ?intro=0 hanya dihormati untuk preview portal/admin (dipakai generator screenshot sosmed).
    hasIntro: isPortalPreview && searchParams.intro === "0" ? false : inv.package?.hasIntro ?? true,
    maxGalleryImages: inv.package?.maxGalleryImages ?? null,
    initialWishes,
  };

  return (
    <>
      <Template data={data} guestName={guestName} guestId={guest?.id} />
      {inv.bilingualEnabled && <LanguageToggle currentLang={resolvedLang} searchParams={searchParams} />}
    </>
  );
}
