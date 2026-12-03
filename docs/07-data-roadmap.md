# 07: Data Konten, Roadmap, Proyek, dan Playground

## Di mana semua data disimpan?

Semua konten dan teks disimpan di `packages/content/src`:

| File | Isinya |
| --- | --- |
| `site.ts` | Teks landing page: hero, carousel, tentang, layanan, header blog, kontak, footer |
| `articles.ts` | Daftar catatan/artikel komunitas untuk kartu blog dan rute `/blog/:slug` |
| `roadmaps.ts` | Data tiga roadmap belajar beserta tahapan dan kartu samping |
| `ideas.ts` | Papan ide komunitas, stage, progres, peran yang dicari, dan tautan preview |
| `projects.ts` | Daftar proyek, status, progres, fitur yang belum tersedia, stack, kontributor, dan tautan repo/demo |
| `playgrounds/` | Starter template Playground multi-file (`halaman-profil`, `daftar-tugas`, `landing-page`, `typescript-dasar`, `react-typescript`, `proyek-kosong`) |
| `types.ts` | Tipe TypeScript agar bentuk data selalu konsisten |
| `index.ts` | Daftar ekspor paket `@ncode/content` |

Paket ini bebas dari React dan murni menyimpan data serta tipe.

## Mengisi tautan kontak komunitas (penting untuk admin/pengelola)

Bagian **Kontak** di landing page memakai field `channelUrl` di `packages/content/src/site.ts`:

```ts
contact: {
  eyebrow: "TERHUBUNG / KONTAK",
  title: ["Punya ide atau pertanyaan", "untuk komunitas?"],
  description: [
    "Pilih topik yang paling dekat dengan minatmu,",
    "lalu siapkan pesan singkat untuk diskusi bareng.",
  ],
  question: "Topik apa yang ingin kamu bahas?",
  topics: ["Website", "UI/UX Design", "Aplikasi Android", "Kontribusi Repo"],
  channelUrl: "",
  channelLabel: "Buka kanal komunitas",
  copyButtonLabel: "Salin ringkasan topik",
  pendingLabel: "Tautan kanal langsung komunitas segera ditambahkan.",
  note: "Klik salah satu topik di atas, lalu salin draf pesan untuk dikirim saat menghubungi pengurus komunitas.",
}
```

- **Saat `channelUrl` masih kosong (`""`):** pengunjung bisa memilih topik lalu menyalin draf pesan yang siap ditempel ke admin/pengurus, dan di layar tampil keterangan jujur bahwa tautan langsung segera ditambahkan.
- **Kalau tautan Discord, grup WhatsApp, GitHub Discussions, atau Google Form sudah siap:** cukup isi `channelUrl` di `packages/content/src/site.ts` (contoh: `channelUrl: "https://discord.gg/kode-undangan"`). Tombol kontak di `Contact.tsx` otomatis berubah menjadi tautan menuju kanal tersebut tanpa perlu menyentuh komponen React.
- Jika nantinya kanal kontak diganti form backend lewat CMS/API Golang, komponen `Contact.tsx` bisa langsung mengirim request ke endpoint `/api/contact` yang dilayani `apps/api`.

## Menambah atau mengedit catatan blog

Buka `packages/content/src/articles.ts`. Setiap artikel mengikuti tipe `BlogPost`:

```ts
interface BlogPost {
  slug: string;
  eyebrow: string;
  title: string;
  description: string;
  linkLabel: string;
  readTime: string;
  featured?: boolean;
  sections: {
    heading: string;
    body: string[];
  }[];
}
```

Cukup tambahkan item baru ke array `articles` dengan `slug` unik (huruf kecil + tanda hubung). Halaman `/blog/:slug` dan navigasi antar artikel akan langsung terbarui otomatis.

## Skema roadmap

Setiap roadmap di `packages/content/src/roadmaps.ts` memakai bentuk berikut:

```ts
interface Roadmap {
  slug: string;
  label: string;
  title: string;
  subtitle: string;
  steps: RoadmapStep[];
  cards: [RoadmapCard, RoadmapCard];
}
```

| Field | Kegunaan |
| --- | --- |
| `slug` | Potongan URL, misalnya `web-development` |
| `label` | Label tombol pindah roadmap di bagian bawah halaman |
| `title` | Judul utama di hero halaman roadmap |
| `subtitle` | Kalimat pengantar di bawah judul |
| `steps` | Daftar tahap belajar |
| `cards` | Dua kartu penjelas di sidebar |

## Menambah tahap atau roadmap baru

1. Tambahkan objek tahap di `steps` pada `packages/content/src/roadmaps.ts`, atau buat objek roadmap baru di array `roadmaps`.
2. Letakkan ikon tahap di `apps/web/public/assets/roadmap/` dengan penamaan huruf kecil dan tanda hubung (`step-nama-01.svg`).
3. Gunakan aset asli untuk ikon (beberapa ikon UI/UX dan Android berasal dari `assets/arsip/`), bukan placeholder bentuk sederhana.
4. Jalankan `npm run check` lalu buka `/roadmap/<slug>` di `npm run dev` untuk memeriksa tampilan desktop maupun mobile.

## Skema papan ide (`IdeaItem`)

Ide komunitas berada di `packages/content/src/ideas.ts` dan tampil di `/proyek`.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `slug` | `string` | Identifier unik (huruf kecil + tanda hubung) |
| `title` | `string` | Judul singkat ide |
| `problem` | `string` | Masalah nyata yang ingin diselesaikan |
| `proposedSolution` | `string` | Gambaran solusi versi pertama |
| `stage` | `"usulan" \| "cari-tim" \| "dibangun" \| "naik-proyek"` | Status ide saat ini |
| `progress` | `number` (opsional, `0`–`100`) | Progres pembuatan, ditampilkan sebagai progress bar |
| `neededRoles` | `string[]` | Peran yang dicari |
| `suggestedStack` | `string[]` (opsional) | Usulan teknologi, belum mengikat |
| `proposer` | `{ name: string; github?: string }` | Pengusul ide |
| `discussionUrl` | `string` (opsional) | Tautan issue/diskusi `https://` |
| `previewUrl` | `string` (opsional) | Tautan versi awal, mis. `/playground` |

Aturan stage:

- `usulan`: ide baru, belum ada tim.
- `cari-tim`: sudah ada gambaran solusi, butuh partner.
- `dibangun`: sudah punya versi awal; isi `progress` dan `previewUrl` bila tersedia.
- `naik-proyek`: ide sudah dipindahkan menjadi entri di `projects.ts`, sehingga tidak lagi ditampilkan di papan ide.

Progres ide harus jujur. Saat ini ide **Playground latihan web di browser** memakai `stage: "dibangun"` dan `progress: 85` karena mini IDE di browser (Monaco, multi-file, TypeScript/React, terminal dependency) sudah berjalan, tetapi penyimpanan snippet di server dan tautan berbagi `/playground/:id` belum selesai.

## Skema proyek (`ProjectItem`)

Proyek berada di `packages/content/src/projects.ts` dan tampil di `/proyek` serta `/proyek/:slug`.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `slug` | `string` | Identifier unik untuk rute detail |
| `title` | `string` | Nama proyek |
| `summary` | `string` | Ringkasan 1–2 kalimat untuk kartu |
| `description` | `string[]` | Penjelasan lengkap di halaman detail |
| `status` | `"berjalan" \| "uji-coba" \| "selesai"` | Status pengerjaan |
| `progress` | `number` (`0`–`100`) | Progres pengerjaan yang ditampilkan sebagai progress bar |
| `missingFeatures` | `string[]` | Fitur yang belum tersedia, ditampilkan sebagai daftar terbuka |
| `stack` | `string[]` | Teknologi yang dipakai, dirender sebagai ikon |
| `contributors` | `ProjectContributor[]` | Nama, peran, dan GitHub kontributor |
| `repoUrl` | `string` | Tautan repository (`https://`) |
| `demoUrl` | `string` (opsional) | Demo online (`https://`), kosongkan bila belum ada |
| `playgroundUrl` | `string` (opsional) | Tautan versi awal, mis. `/playground` |
| `originIdeaSlug` | `string` (opsional) | Referensi ke ide asal |
| `updatedAt` | `string` | Tanggal pembaruan (`YYYY-MM-DD`) |

Halaman detail hanya menampilkan tautan eksternal setelah lolos validasi `https://`. Kalau `demoUrl` kosong, halaman menulis keterangan jujur bahwa demo belum tersedia, bukan tombol `#`. Progres dan `missingFeatures` harus diperbarui bersamaan agar tidak ada klaim selesai yang berlebihan.

## Skema template Playground (`PlaygroundTemplate`)

Template berada di `packages/content/src/playgrounds/` (digabung lewat `index.ts`) dan tampil sebagai pilihan di `/playground`.

```ts
type PlaygroundTemplateKind = "static" | "typescript" | "react";

interface PlaygroundFile {
  path: string;
  content: string;
}

interface PlaygroundTemplate {
  slug: string;
  title: string;
  description: string;
  kind: PlaygroundTemplateKind;
  entry: string;
  files: PlaygroundFile[];
}
```

- Setiap proyek otomatis mendapat draf `localStorage` dengan kunci `ncode-playground:v2:project:<id>` (draf lama v1 dimigrasikan otomatis).
- Menambah template baru cukup membuat file modul di `packages/content/src/playgrounds/` lalu mendaftarkannya di `playgrounds/index.ts`.
- Playground saat ini berjalan 100% di browser (termasuk bundel TS/React lewat `esbuild-wasm` dan dependency `package.json` lewat `esm.sh`). Penyimpanan snippet ke server dan tautan berbagi `/playground/:id` masih menunggu tahap **API Go + PostgreSQL** (Fase 2).

## Rencana penyimpanan di PostgreSQL (Fase 2)

Selama Fase 1, semua data di atas tetap berupa file TypeScript di `packages/content`. Saat backend Golang aktif, data dinamis akan dipindahkan bertahap ke **PostgreSQL**:

| Data | Rencana tabel | Catatan |
| --- | --- | --- |
| Ide | `ideas` | Ditambah `moderation_status` dan `created_at`/`updated_at` |
| Proyek | `projects` + `project_contributors` | Stack dan deskripsi disimpan sebagai `jsonb`/tabel turunan |
| Artikel | `articles` | `sections` disimpan sebagai `jsonb` |
| Playground | `playgrounds` | `files` disimpan sebagai `jsonb`, diakses lewat `/playground/:id` |
| Pengaturan situs | `site_settings` | Key-value untuk `contact_channel_url` dan pengumuman |
| Maintainer | `maintainers` | Daftar username GitHub yang boleh mengakses `/admin` |

Gambar sampul dan screenshot **tidak** disimpan di PostgreSQL; file biner masuk ke object storage **S3-compatible** (Cloudflare R2 di produksi, MinIO saat lokal), sedangkan database hanya menyimpan key/URL-nya.

Detail kolom, relasi, constraint, dan ERD Mermaid ada di [13: Skema database & ERD](13-skema-database.md).

## Aturan penulisan konten

- Simpan semua teks di `packages/content`, jangan menaruh JSX di paket konten.
- Untuk teks beberapa baris, simpan sebagai array string agar komponen `LineBreaks` yang memisahkannya dengan `<br />`.
- Pastikan `slug` dan `id` selalu unik karena dipakai sebagai URL dan React `key`.
- Untuk tautan eksternal (`repoUrl`, `demoUrl`, `discussionUrl`), gunakan `https://` dan tautan yang benar-benar bisa dibuka publik.
- Untuk tautan internal seperti `previewUrl: "/playground"` atau `playgroundUrl`, gunakan path yang memang ada di `App.tsx`.
- Jangan menaikkan `progress` tanpa menambah atau menyelesaikan fitur yang sesuai, dan pindahkan fitur yang selesai dari `missingFeatures` pada perubahan yang sama.
- Hindari pemakaian `as any` supaya TypeScript tetap bisa menangkap field yang kurang.
