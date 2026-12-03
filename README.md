# Nusantara Code

Website komunitas **Nusantara Code**, tempat kita ketemu ide baru, belajar teknologi bareng, bikin proyek kecil, lalu membagikannya ke teman-teman lain. Repo ini disusun sebagai **monorepo React** supaya materi roadmap, komponen UI, dan halaman web bisa berkembang rapi tanpa saling tabrakan.

Proyek ini juga kami pakai sebagai bahan belajar kerja tim di komunitas: struktur foldernya dibuat menyerupai repo tim sungguhan, lengkap dengan paket terpisah, panduan kontribusi, dan CI/CD frontend ke Cloudflare Workers. Backend direncanakan memakai **Golang** pada Fase 2.

## Teknologi yang dipakai

| Bagian | Teknologi |
| --- | --- |
| Build tool | Vite 6 |
| UI | React 19 + TypeScript |
| Routing | React Router 7 |
| Workspace | npm workspaces |
| Styling | CSS modular per area + design token di `tokens.css` |
| Data konten | Paket `@ncode/content` |
| Backend (rencana Fase 2) | Golang — REST API di `apps/api` |
| Database (rencana Fase 2) | PostgreSQL |
| Media (rencana Fase 2) | Object storage S3-compatible (Cloudflare R2 atau MinIO lokal) |
| Hosting & CI/CD | Frontend: Cloudflare Workers (Static Assets); backend Go: container/binary terpisah + GitHub Actions |

## Mulai cepat

Siapkan **Node.js 20+** dan **npm 10+**, lalu jalankan dari terminal:

```bash
git clone <url-repo>
cd "directory-name"
npm install
npm run dev
```

Setelah itu buka `http://localhost:5173` di browser.

## Perintah penting

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan dev server lokal |
| `npm run build` | Typecheck lalu membuat build produksi di `apps/web/dist` |
| `npm run preview` | Melihat hasil build produksi secara lokal |
| `npm run typecheck` | Mengecek TypeScript tanpa membuat build |
| `npm run check` | Menjalankan typecheck + build (wajib lolos sebelum buka PR) |

## Struktur singkat

```text
.
├─ .github/workflows/      CI check PR, deploy frontend, dan (rencana) cek Go
├─ apps/
│  ├─ web/                 Aplikasi React utama
│  └─ api/                 Backend Golang (rencana Fase 2, Go module terpisah)
├─ packages/
│  ├─ content/             Teks landing page, artikel blog, roadmap, ide/proyek, dan template Playground
│  └─ ui/                  Komponen kecil yang dipakai ulang
├─ docs/                   Panduan lengkap untuk anggota dan kontributor
├─ assets/arsip/           Aset desain lama yang tidak dipakai aplikasi
├─ package.json            Daftar workspace dan skrip utama
├─ tsconfig.base.json      Konfigurasi TypeScript bersama
└─ wrangler.jsonc          Konfigurasi Cloudflare Workers Static Assets
```

Detail setiap folder ada di [docs/04-struktur-folder.md](docs/04-struktur-folder.md).

## Halaman dan rute

| Rute | Halaman |
| --- | --- |
| `/` | Landing page: hero, carousel, tentang komunitas, roadmap, catatan blog, kontak |
| `/roadmap/uiux` | Roadmap UI/UX Design |
| `/roadmap/web-development` | Roadmap Web Development |
| `/roadmap/android-development` | Roadmap Android Development |
| `/blog/:slug` | Halaman detail catatan komunitas |
| `/proyek` | Daftar proyek, progres, dan papan ide komunitas |
| `/proyek/:slug` | Detail proyek: kontributor, stack, progres, fitur yang belum tersedia, repo/demo |
| `/playground` | Mini IDE di browser (Monaco Editor, multi-file, TS/React, terminal dependency, preview, console) |
| `*` | Halaman 404 |

## Fitur yang sudah berjalan

- **Papan ide dan proyek:** ide punya stage (`usulan`, `cari-tim`, `dibangun`, `naik-proyek`), progres opsional, dan tautan preview. Proyek menampilkan progres, fitur yang belum tersedia, ikon stack, kontributor, serta tautan repo/demo yang tervalidasi.
- **Playground / Mini IDE:** editor Monaco (dimuat dengan `React.lazy`), workspace multi-file (explorer, cari lintas file, tab, dialog in-app), dukungan HTML/CSS/JS, TypeScript, dan React lewat `esbuild-wasm`, terminal dependency (`npm install`/`uninstall`/`ls` tersimpan di `localStorage` dan di-resolve via `esm.sh`), ekspor/impor JSON, live preview sandbox, serta panel console dan problems. Belum ada penyimpanan server atau tautan berbagi `/playground/:id`.
- **Tema terang/gelap:** tersimpan di `localStorage` dan mengikuti preferensi sistem saat pertama dibuka.

## Cara berkontribusi

Kalau mau ikut mengubah kode, konten, atau dokumentasi:

1. **Jangan push langsung ke `main`.** Buat branch baru dari `main` (kalau kamu bekerja dari repo fork, tetap buat branch baru di forkmu).
2. Kerjakan perubahan di branch tersebut, lalu jalankan `npm run check`.
3. Buka **Pull Request (PR)** ke `main` supaya perubahanmu bisa direview dulu sebelum di-merge ke `main`.

Panduan lengkapnya ada di [CONTRIBUTING.md](CONTRIBUTING.md) dan [docs/08-kontribusi.md](docs/08-kontribusi.md).

## Dokumentasi

Mulai baca dari [docs/README.md](docs/README.md):

| Dokumen | Cocok untuk |
| --- | --- |
| [01: Pengenalan](docs/01-pengenalan.md) | Anggota yang baru masuk repo |
| [02: Arsitektur monorepo](docs/02-arsitektur-monorepo.md) | Yang ingin tahu kenapa foldernya dibagi tiga paket |
| [03: Memulai](docs/03-memulai.md) | Yang baru pertama kali menjalankan project |
| [04: Struktur folder](docs/04-struktur-folder.md) | Yang mau menambah file atau halaman baru |
| [05: Alur aplikasi](docs/05-alur-aplikasi.md) | Yang ingin paham React, routing, papan ide/proyek, dan Playground |
| [06: Desain dan CSS](docs/06-desain-dan-css.md) | Yang mengurus tampilan, token, ikon, dan responsif |
| [07: Data konten, roadmap, proyek, dan Playground](docs/07-data-roadmap.md) | Yang mau mengubah teks, blog, kontak, roadmap, ide/proyek, atau template Playground |
| [08: Kontribusi](docs/08-kontribusi.md) | Semua kontributor (alur branch, PR, review) |
| [09: Deployment & CI/CD](docs/09-deployment.md) | Yang mengurus deploy frontend ke Cloudflare Workers dan backend Go dari fork atau repo utama |
| [10: FAQ](docs/10-faq.md) | Pertanyaan dan kendala yang sering ditemui |
| [11: Glosarium](docs/11-glosarium.md) | Daftar istilah teknis sehari-hari di repo |
| [12: Rencana belajar](docs/12-rencana-belajar.md) | Latihan bertahap empat minggu untuk belajar bareng |
| [13: Skema database & ERD](docs/13-skema-database.md) | Rencana tabel PostgreSQL, relasi, dan ERD Mermaid untuk backend Go |

## Lisensi

Proyek ini dirilis di bawah lisensi MIT. Lihat detail lengkapnya di [LICENSE.md](LICENSE.md).
