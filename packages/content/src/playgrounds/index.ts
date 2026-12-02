import type { PlaygroundTemplate } from "../types";
import { daftarTugasTemplate } from "./daftar-tugas";
import { halamanProfilTemplate } from "./halaman-profil";
import { landingPageTemplate } from "./landing-page";
import { proyekKosongTemplate } from "./proyek-kosong";
import { reactTypescriptTemplate } from "./react-typescript";
import { typescriptDasarTemplate } from "./typescript-dasar";

export const playgrounds: PlaygroundTemplate[] = [
  halamanProfilTemplate,
  daftarTugasTemplate,
  landingPageTemplate,
  typescriptDasarTemplate,
  reactTypescriptTemplate,
  proyekKosongTemplate,
];

export function findPlayground(slug?: string): PlaygroundTemplate | undefined {
  if (!slug) {
    return undefined;
  }

  return playgrounds.find((template) => template.slug === slug);
}
