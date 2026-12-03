import type { ProjectItem } from "./types";

export const projects: ProjectItem[] = [
  {
    slug: "website-nusantara-code",
    title: "Website Nusantara Code",
    summary:
      "Situs komunitas untuk mengenalkan jalur belajar, catatan panduan, dan karya nyata anggota.",
    description: [
      "Website ini menjadi rumah pertama Nusantara Code: pengunjung bisa membaca roadmap belajar, membuka catatan komunitas, dan melihat proyek yang sedang dikerjakan bersama.",
      "Halaman dibangun sebagai aplikasi React dengan TypeScript dan Vite, lalu disajikan sebagai aset statis lewat Cloudflare Workers. Konten teks disimpan terpisah di paket @ncode/content supaya perubahan materi bisa ditinjau lewat pull request.",
      "Fokus berikutnya adalah menambah papan ide dan daftar proyek berjalan seperti yang sedang kamu lihat, lengkap dengan tautan repository dan demo bila sudah tersedia.",
    ],
    status: "berjalan",
    progress: 78,
    missingFeatures: [
      "Penyimpanan dan berbagi snippet Playground lewat tautan (/playground/:id)",
      "CMS dan halaman admin (Golang + PostgreSQL) untuk moderasi ide tanpa pull request",
      "Unggah screenshot proyek lewat object storage S3-compatible (R2/MinIO)",
    ],
    stack: ["React", "TypeScript", "Vite", "Cloudflare Workers"],
    contributors: [
      {
        name: "Tim Nusantara Code",
        role: "Web Development & Desain",
      },
    ],
    repoUrl:
      "https://github.com/divodin/web-prototype-nusantara-code",
    playgroundUrl: "/playground",
    updatedAt: "2026-12-02",
  },
];

export function findProject(slug?: string) {
  if (!slug) {
    return undefined;
  }

  return projects.find((project) => project.slug === slug);
}
