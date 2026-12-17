import { ComponentType } from "react";
import { TemplateProps } from "@/types/invitation";
import LumeTemplate from "./lume/LumeTemplate";
import ReverieTemplate from "./reverie/ReverieTemplate";
import MuseTemplate from "./muse/MuseTemplate";
import GrandOpeningTemplate from "./grand-opening/GrandOpeningTemplate";
import NocturneTemplate from "./nocturne/NocturneTemplate";
import ConfettiTemplate from "./confetti/ConfettiTemplate";
import SolaceTemplate from "./solace/SolaceTemplate";

// Daftar semua template yang tersedia. Tambah template baru cukup:
// 1. buat folder src/components/templates/<key>/
// 2. daftarkan di sini dengan key yang sama dgn Template.key di DB
export const TEMPLATE_REGISTRY: Record<string, ComponentType<TemplateProps>> = {
  lume: LumeTemplate,
  reverie: ReverieTemplate,
  muse: MuseTemplate,
  "grand-opening": GrandOpeningTemplate,
  // Terdaftar di Template DB (prisma/seed.ts) dan bisa dipilih di admin dashboard.
  // Preview via /theme-preview/nocturne.
  nocturne: NocturneTemplate,
  // Ulang tahun anak (kategori "ulang-tahun"), terdaftar di Template DB. Preview via /theme-preview/confetti.
  confetti: ConfettiTemplate,
  // Pernikahan, sedang dibangun (baru Cover + Hero). BELUM ada di Template DB — preview via /theme-preview/solace.
  solace: SolaceTemplate,
};
