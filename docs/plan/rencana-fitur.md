# Rencana Fitur: Papan Ide & Proyek Komunitas

Dokumen ini merancang fitur baru untuk menampung **ide proyek**, **proyek yang sedang berjalan**, lengkap dengan tautan **demo**, **repository**, daftar **anggota yang mengerjakan**, dan **tech stack** yang dipakai.

## Status implementasi

Per Desember 2026, **Fase 1 sudah berjalan** di aplikasi:

- Rute `/proyek`, `/proyek/:slug`, dan `/playground` sudah aktif.
- Papan ide memakai stage `usulan`, `cari-tim`, `dibangun`, dan `naik-proyek`. Ide berstage `dibangun` bisa menampilkan `progress` dan `previewUrl`.
- Halaman proyek menampilkan `progress`, `missingFeatures`, ikon stack, kontributor, serta tautan repo/demo yang tervalidasi. Proyek juga bisa menautkan `playgroundUrl`.
- Playground sudah berkembang ke versi mini IDE di browser: Monaco Editor (dimuat lewat `React.lazy`), workspace multi-file (explorer, cari lintas file, dialog in-app), dukungan HTML/CSS/JS, TypeScript, dan React via `esbuild-wasm`, 6 starter template, terminal dependency (`npm install` ke `package.json` di `localStorage` + `esm.sh`), ekspor/impor JSON, live preview sandbox, console, dan problems.

**Belum diimplementasikan:** Fase 2 CMS (Golang + PostgreSQL + object storage S3-compatible + `/admin`), penyimpanan snippet ke server, dan tautan berbagi `/playground/:id`. Rencana di bawah tetap menjadi arah pengembangan berikutnya, dengan catatan perbedaan di bagian terkait.

## Latar belakang & tujuan

Selama ini website Nusantara Code baru menampilkan jalur belajar (`Roadmap`) dan catatan panduan (`Blog`). Pengunjung belum bisa melihat apa yang sedang dikerjakan anggota, ide apa yang terbuka untuk dikerjakan bareng, atau di mana melihat hasil jadi serta kode sumbernya.

Fitur ini menjawab empat hal sekaligus:

1. **Papan Ide:** tempat anggota menitipkan masalah atau gagasan proyek yang belum dikerjakan atau masih mencari partner.
2. **Daftar Proyek Berjalan:** etalase proyek nyata yang sedang dibangun maupun yang sudah selesai oleh komunitas.
3. **Transparansi Tim & Stack:** setiap entri menampilkan siapa saja yang terlibat dan teknologi apa yang dipakai, supaya pemula tahu harus mulai belajar apa kalau ingin bergabung.
4. **Akses Demo & Repo:** pengunjung bisa langsung mencoba demo (bila sudah online) dan membuka repository kodenya untuk belajar atau berkontribusi.

---

## Model data yang diusulkan

Mengikuti pola repo di `packages/content/src/types.ts`, seluruh data disimpan terstruktur di `@ncode/content` terlebih dahulu sebelum dipindahkan ke database nanti.

### 1. Entitas Ide (`IdeaItem`)

Dipakai untuk gagasan yang masih dalam tahap diskusi atau mencari tim awal.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `slug` | `string` | Identifier unik untuk URL/key (huruf kecil + tanda hubung) |
| `title` | `string` | Judul singkat ide proyek |
| `problem` | `string` | Masalah nyata yang ingin diselesaikan |
| `proposedSolution` | `string` | Gambaran solusi atau fitur versi pertama |
| `stage` | `"usulan" \| "cari-tim" \| "dibangun" \| "naik-proyek"` | Status ide saat ini |
| `progress` | `number` (opsional) | Progres pembuatan `0`–`100`, ditampilkan sebagai progress bar |
| `neededRoles` | `string[]` | Peran yang dicari, mis. `["UI/UX", "Frontend", "Backend"]` |
| `suggestedStack` | `string[]` | Usulan teknologi awal (opsional, belum mengikat) |
| `proposer` | `{ name: string; github?: string }` | Pengusul ide |
| `discussionUrl` | `string` | Tautan issue/diskusi GitHub (opsional bila belum ada) |
| `previewUrl` | `string` | Tautan versi awal (opsional), mis. `/playground` |

### 2. Entitas Proyek (`ProjectItem`)

Dipakai untuk ide yang sudah mulai dikerjakan atau sudah punya hasil rilis.

| Field | Tipe | Keterangan |
| --- | --- | --- |
| `slug` | `string` | Identifier unik untuk rute `/proyek/:slug` |
| `title` | `string` | Nama proyek |
| `summary` | `string` | Penjelasan singkat 1-2 kalimat tentang apa yang dibuat |
| `description` | `string[]` | Penjelasan lebih lengkap untuk halaman detail proyek |
| `status` | `"berjalan" \| "uji-coba" \| "selesai"` | Status pengerjaan proyek |
| `progress` | `number` | Progres pengerjaan `0`–`100`, ditampilkan sebagai progress bar |
| `missingFeatures` | `string[]` | Fitur yang belum tersedia, ditampilkan terbuka di halaman detail |
| `stack` | `string[]` | Teknologi yang dipakai, mis. `["React", "TypeScript", "Vite", "Golang", "PostgreSQL"]` |
| `contributors` | `ProjectContributor[]` | Daftar orang yang mengerjakan beserta perannya |
| `repoUrl` | `string` | Tautan repository GitHub (wajib untuk proyek aktif) |
| `demoUrl` | `string` | Tautan demo online (boleh kosong jika belum deploy) |
| `playgroundUrl` | `string` | Tautan versi awal di Playground (opsional) |
| `originIdeaSlug` | `string` | Referensi ke `IdeaItem.slug` asal (opsional) |
| `updatedAt` | `string` | Tanggal pembaruan terakhir (`YYYY-MM-DD`) |

Struktur `ProjectContributor`:

```ts
export interface ProjectContributor {
  name: string;
  role: string;
  github?: string;
}
```

---

## Rancangan halaman & alur UI

### 1. Halaman Utama Papan Ide & Proyek (`/proyek`)

Tambahkan rute baru di `apps/web/src/App.tsx`:

- `/proyek`: halaman indeks yang berisi dua tab atau dua bagian jelas:
  - **Proyek Berjalan:** menampilkan proyek berstatus `berjalan`, `uji-coba`, dan `selesai`, lengkap dengan filter berdasarkan **status** dan **stack / bidang**.
  - **Papan Ide:** menampilkan ide berstatus `usulan`, `cari-tim`, dan `dibangun`, beserta peran yang dibutuhkan, progres (bila ada), dan tombol arah untuk ikut diskusi, membuka preview, atau gabung ke tim. Ide `naik-proyek` disembunyikan karena sudah menjadi proyek.
- `/proyek/:slug`: halaman detail satu proyek (mirip pola `BlogPage.tsx` di `/blog/:slug`) yang memuat deskripsi lengkap, daftar kontributor + peran, stack, progres, fitur yang belum tersedia, tautan **Buka Repository**, **Buka Demo** (atau keterangan jujur `"Demo belum tersedia"` bila `demoUrl` masih kosong), dan **Coba versi awalnya** bila `playgroundUrl` diisi.

### 2. Ringkasan di Landing Page (`/`)

Agar pengunjung baru langsung tahu ada ide dan proyek nyata tanpa membuat halaman beranda penuh sesak:

- **Navigasi (`SiteHeader.tsx` & `packages/content/src/site.ts`):** item menu `Proyek` dan `Playground` sudah terpasang dan mengarah ke rute yang memang ada.
- **Section `Discover` / `Tentang`:** bisa menambahkan tautan langsung menuju `/proyek` atau menyambungkan bagian `Contact` (`Kontribusi Repo` / `Ajukan Ide`) dengan topik pengajuan ide baru.
- **Aturan tampilan kartu:** tampilkan data yang benar-benar ada. Hindari angka statistik palsu, avatar/nama fiktif, atau tombol demo palsu jika proyeknya memang belum di-deploy.

### 3. State UI yang wajib disiapkan

1. **Empty state:** saat filter stack/status tidak menemukan hasil, atau papan ide belum memiliki entri, tampilkan alasan dan ajakan langsung (mis. `"Belum ada proyek dengan filter ini. Reset filter atau ajukan ide lewat repo."`).
2. **Loading state (untuk Fase 2 API):** siapkan indikator muat dengan teks jelas saat data nanti diambil dari API.
3. **Error / Fallback state:** bila `demoUrl` kosong, tombol demo dinonaktifkan atau diganti keterangan status jujur, bukan link `#`.

---

## Arsitektur teknis & pentahapan implementasi

Mengacu pada struktur monorepo di `docs/04-struktur-folder.md` dan konfigurasi hosting di `docs/09-deployment.md`, fitur ini dibagi menjadi dua fase agar langsung bisa dipakai tanpa menunggu infrastruktur rumit.

### Fase 1: Data di `@ncode/content` + Alur Pull Request (sudah berjalan)

Semua data ide dan proyek disimpan di file TypeScript (`packages/content/src/projects.ts` dan `packages/content/src/ideas.ts`), lalu diekspor melalui `packages/content/src/index.ts`. Starter Playground ada di `packages/content/src/playgrounds.ts`.

**Alasan memilih pendekatan ini dulu:**

- Nol biaya server tambahan dan tetap berjalan 100% di Cloudflare Workers Static Assets (`wrangler.jsonc`).
- Mendukung tujuan komunitas Nusantara Code: anggota yang ingin mendaftarkan ide atau update status proyeknya sekalian berlatih membuat branch baru, mengedit data terstruktur, menjalankan `npm run check`, dan membuka Pull Request.
- TypeScript di `@ncode/content` otomatis memvalidasi field wajib (`title`, `status`, `stack`, `contributors`, `repoUrl`).

**Langkah kerja Fase 1:**

- [x] Tambah tipe `IdeaItem`, `ProjectItem`, `ProjectContributor`, `PlaygroundTemplate`, dan tipe pendukung di `packages/content/src/types.ts`, lalu ekspor dari `packages/content/src/index.ts`.
- [x] Buat `packages/content/src/ideas.ts`, `projects.ts`, dan `playgrounds.ts`, isi dengan entri nyata (proyek website Nusantara Code, ide Playground/CMS, dan dua template starter).
- [x] Tambah halaman `apps/web/src/pages/ProjectsPage.tsx`, `ProjectDetailPage.tsx`, dan `PlaygroundPage.tsx` beserta CSS modular `projects.css` dan `playground.css`.
- [x] Tambah filter status dan filter teknologi proyek yang interaktif (akses keyboard, empty state, dan target sentuh minimal `44x44px`).
- [x] Daftarkan rute `/proyek`, `/proyek/:slug`, dan `/playground` di `apps/web/src/App.tsx`, lalu tambahkan item navigasi `Proyek` dan `Playground` di `packages/content/src/site.ts` dan `SiteHeader.tsx`.
- [x] Siapkan formulir GitHub Issue untuk mengajukan ide baru (`idea-proposal`) dan mendaftarkan/memperbarui proyek (`project-update`).

### Fase 2: Rencana CMS Komunitas dengan Golang + PostgreSQL + S3-compatible

Jika tim sudah siap mengelola ide, proyek berjalan, catatan blog, dan pengaturan situs langsung dari antarmuka web (tanpa harus membuka editor dan membuat Pull Request setiap kali memperbarui konten), sistem dikembangkan menjadi **CMS ringan dengan REST API Golang** di `apps/api`, terpisah dari frontend statis Cloudflare (lihat `docs/09-deployment.md`).

#### Mengapa Custom Mini CMS (Golang + PostgreSQL + S3-compatible)

- **Pemisahan frontend dan backend yang jelas:** frontend React tetap statis di Cloudflare Workers Static Assets, sedangkan API CMS berjalan sebagai binary/container Go di `apps/api`. Frontend memanggil `/api/*` lewat reverse proxy same-origin atau subdomain `api.<domain>`.
- **Jadi bahan belajar backend tim:** anggota bisa ikut belajar membuat REST API di Go, migrasi PostgreSQL, validasi input, auth GitHub OAuth, dan upload media ke object storage S3-compatible (R2/MinIO) di dalam monorepo yang sama.
- **Alternatif sementara sebelum Fase 2 penuh:** bila butuh edit cepat tanpa membangun panel admin kustom dulu, tim juga bisa memakai CMS berbasis Git (seperti Pages CMS / Sveltia CMS) yang langsung menulis PR/commit ke file di `@ncode/content`.

#### Ruang lingkup data yang dikelola CMS

1. **Papan Ide & Proyek Berjalan:** pengajuan ide baru dari anggota, moderasi status (`pending` -> `approved` / `rejected`), pembaruan progres (`berjalan`, `uji-coba`, `selesai`), link demo, repo, stack, dan kontributor.
2. **Catatan Komunitas (Blog):** menggantikan atau melengkapi `packages/content/src/articles.ts` agar pengurus bisa menerbitkan catatan baru tanpa rebuild manual.
3. **Pengaturan Situs (`site_settings`):** mengelola tautan kanal komunitas (`contact.channelUrl`) dan pengumuman aktif tanpa mengubah kode.
4. **Roadmap (opsional tahap akhir):** tahap belajar tetap boleh dipertahankan di `@ncode/content` bila jarang berubah, atau dimigrasikan ke PostgreSQL jika pengurus sering menambah jalur baru.

#### Skema database PostgreSQL

| Tabel | Kolom utama | Kegunaan |
| --- | --- | --- |
| `ideas` | `id uuid`, `slug text unique`, `title text`, `problem text`, `proposed_solution text`, `stage text`, `needed_roles jsonb`, `suggested_stack jsonb`, `proposer_name text`, `proposer_github text`, `discussion_url text`, `moderation_status text`, `created_at timestamptz`, `updated_at timestamptz` | Menyimpan ide masuk beserta status moderasi dan peran yang dicari |
| `projects` | `id uuid`, `slug text unique`, `title text`, `summary text`, `description jsonb`, `status text`, `stack jsonb`, `repo_url text`, `demo_url text`, `cover_image_key text`, `origin_idea_slug text`, `published boolean`, `updated_at timestamptz` | Menyimpan proyek aktif/selesai, stack, tautan repo & demo |
| `project_contributors` | `id uuid`, `project_id uuid references projects(id)`, `name text`, `role text`, `github_handle text` | Menyimpan daftar anggota yang mengerjakan proyek |
| `articles` | `id uuid`, `slug text unique`, `eyebrow text`, `title text`, `description text`, `read_time text`, `featured boolean`, `sections jsonb`, `published boolean`, `updated_at timestamptz` | Menyimpan artikel/catatan komunitas |
| `playgrounds` | `id uuid`, `slug text unique`, `title text`, `roadmap_step_slug text`, `files jsonb`, `author_github text`, `created_at timestamptz`, `updated_at timestamptz` | Menyimpan snippet Playground untuk tautan `/playground/:id` |
| `site_settings` | `key text primary key`, `value jsonb`, `updated_at timestamptz` | Menyimpan konfigurasi dinamis seperti `contact_channel_url` |
| `maintainers` | `github_handle text primary key`, `added_at timestamptz` | Daftar username GitHub yang boleh mengakses `/admin` |
| `media_assets` | `object_key text primary key`, `original_name text`, `mime_type text`, `size_bytes bigint`, `uploaded_by text`, `created_at timestamptz` | Metadata file di object storage S3-compatible |

Migrasi SQL disimpan di `apps/api/migrations/` dan dijalankan sebelum API versi baru aktif. Semua query memakai placeholder parameter (`$1`, `$2`, ...) lewat driver seperti `pgx`; penggabungan string SQL dilarang. Detail kolom, constraint, dan ERD Mermaid ada di [13: Skema database & ERD](../13-skema-database.md).

#### Media & unggah aset (S3-compatible: R2 / MinIO)

- Screenshot demo proyek atau gambar sampul catatan blog disimpan ke bucket **S3-compatible** (Cloudflare R2 di produksi, MinIO saat lokal), bukan disimpan sebagai file biner besar di Git. Backend Go mengakses bucket lewat S3 SDK.
- Endpoint upload hanya menerima MIME `image/png`, `image/jpeg`, `image/webp` dengan batas ukuran jelas (mis. maks `2 MB`), lalu menyajikan aset melalui `/api/media/:key` dengan header cache yang tepat. Database hanya menyimpan key objek, bukan file biner.

#### Autentikasi & pembagian peran (`GitHub OAuth`)

Karena anggota Nusantara Code sudah memakai GitHub untuk kolaborasi repo, autentikasi memakai **GitHub OAuth** dengan sesi berupa cookie `HttpOnly; Secure; SameSite=Lax` yang ditandatangani HMAC di server Go, atau ditambah Cloudflare Access khusus jalur `/admin`:

1. **Pengunjung publik:** membaca proyek terbit, ide yang sudah disetujui, blog, dan roadmap.
2. **Anggota terautentikasi (login GitHub):** mengirim usulan ide baru (`POST /api/ideas`) dengan handle GitHub terverifikasi otomatis, serta mengajukan pembaruan proyek tempat ia terdaftar sebagai kontributor.
3. **Admin / Pengurus (daftar username GitHub di environment/tabel `maintainers`):** memoderasi ide masuk (`approved` / `rejected`), menaikkan ide menjadi proyek berjalan, mengelola proyek/blog, mengunggah gambar, dan mengubah `site_settings`.

#### Rancangan endpoint API Golang (`/api/*`)

| Method & Path | Akses | Fungsi |
| --- | --- | --- |
| `GET /api/projects` | Publik | Daftar proyek terbit (mendukung filter `?status=` dan `?stack=`) |
| `GET /api/projects/:slug` | Publik | Detail proyek beserta daftar kontributor |
| `GET /api/ideas` | Publik | Daftar ide yang disetujui (`moderation_status = 'approved'`) |
| `GET /api/articles` & `/api/articles/:slug` | Publik | Daftar dan detail catatan komunitas |
| `GET /api/playgrounds/:id` | Publik | Mengambil snippet Playground untuk tautan berbagi |
| `POST /api/playgrounds` | Anggota login | Menyimpan snippet Playground baru |
| `GET /api/auth/login` & `/api/auth/callback` | Publik | Alur login GitHub OAuth dan verifikasi sesi |
| `POST /api/ideas` | Anggota login | Mengirim usulan ide baru (otomatis berstatus `pending`) |
| `GET /api/admin/overview` | Admin | Antrean ide `pending`, draf proyek, dan draf artikel |
| `PATCH /api/admin/ideas/:id` | Admin | Setujui/tolak ide atau konversi langsung menjadi entri di `projects` |
| `POST / PATCH / DELETE /api/admin/projects` | Admin | Tambah, ubah, publikasikan, atau arsipkan proyek & kontributor |
| `POST / PATCH /api/admin/articles` | Admin | Kelola catatan blog komunitas |
| `PATCH /api/admin/settings` | Admin | Ubah `contact_channel_url` dan pengaturan umum |
| `POST /api/admin/upload` | Admin | Unggah screenshot/gambar ke bucket S3-compatible (R2/MinIO) |

#### Rancangan panel admin (`/admin`) di frontend

- Tambahkan rute `/admin` di `apps/web/src/App.tsx` menggunakan `React.lazy` (code splitting) agar pengunjung biasa tidak ikut mengunduh kode halaman admin.
- Komponen inti panel admin:
  - **Antrean Moderasi Ide:** daftar ide baru dengan tombol setujui, tolak (dengan alasan opsional), atau tombol **Jadikan Proyek Aktif** yang otomatis menyalin judul, deskripsi awal, dan pengusul ke form proyek.
  - **Editor Proyek:** form judul, ringkasan, pilihan status (`berjalan`, `uji-coba`, `selesai`), input tag `stack`, pengelola baris `contributors` (nama, peran, GitHub), URL `repoUrl`, URL `demoUrl`, dan unggah screenshot ke bucket S3-compatible.
  - **Editor Blog & Pengaturan Kontak:** form artikel terstruktur dan input `channelUrl` kontak.
- Setiap tampilan di `/admin` wajib memiliki loading state yang jelas, empty state saat antrean kosong, dialog konfirmasi sebelum hapus/tolak (dapat ditutup dengan `Escape`), dan feedback error bila API gagal.

#### Strategi migrasi aman tanpa memutus fitur berjalan

1. **Seed awal dari `@ncode/content`:** buat skrip migrasi/seed SQL yang membaca data awal dari `packages/content/src/` (`projects.ts`, `ideas.ts`, `articles.ts`, `site.ts`) ke database PostgreSQL agar data Fase 1 langsung tersedia di Fase 2.
2. **Progressive fallback:** selama masa transisi, jika API sedang gagal atau belum diaktifkan di environment lokal (`npm run dev` tanpa server Go), frontend tetap bisa membaca data statis dari `@ncode/content` atau menampilkan pesan error yang jujur.
3. **Cache publik:** endpoint `GET` publik di-cache di reverse proxy/CDN (atau Redis opsional) dan otomatis di-invalidate setiap admin menyimpan perubahan di `/api/admin/*`.

---

## Playground / Mini IDE (sudah berjalan di browser)

Playground aktif di `/playground` sebagai **mini IDE multi-file** memakai **Monaco Editor** dan **`esbuild-wasm`** dengan preview sandbox, terminal dependency (`localStorage`), panel console, dan panel problems. Rute berbagi `/playground/:id` dan penyimpanan server masih berupa rencana tahap berikutnya.

### Kenapa fitur ini relevan untuk Nusantara Code

- **Rencana:** pemula yang membuka `/roadmap/web-development` bisa langsung mencoba latihan HTML/CSS/JS lewat tombol **Coba di Playground** tanpa terhambat instalasi awal. Tombol ini belum dipasang di halaman roadmap.
- **Rencana:** anggota yang mendiskusikan masalah kode atau prototipe ringan di **Papan Ide & Proyek** bisa membagikan tautan snippet (`/playground/:id`) agar mudah direview teman komunitas. Tautan snippet belum tersedia karena penyimpanan server belum dibuat.

### Tata letak yang sudah berjalan

#### Desktop & Tablet

- Workspace full-height dengan top bar, activity bar, sidebar (Explorer multi-file & Search lintas file), tab editor Monaco + breadcrumbs, panel preview yang bisa di-resize (dengan mode device desktop/tablet/ponsel), panel bawah (Console, Problems, Terminal), serta status bar.
- Mendukung pintasan keyboard (`Ctrl/Cmd+S`, `Ctrl/Cmd+Enter`, `Ctrl/Cmd+B`, `Ctrl/Cmd+J`, `Ctrl/Cmd+Shift+F`, `Ctrl/Cmd+\``, `F11`), ekspor/impor JSON, dialog in-app, dan tema terang/gelap.
- Pada tablet (`700–900px`, tinggi `>= 560px`), tab **Kode** menampilkan editor dan preview bertumpuk sekaligus, sedangkan tab **Panel** menampilkan editor di atas panel agar konteks kode tetap terlihat.

#### Mobile

- Sidebar tampil sebagai drawer overlay lengkap dengan switcher **Explorer / Cari** dan tombol aksi file ramah sentuh.
- Editor, Preview, dan Panel bawah (Console/Problems/Terminal) berganti via tab atas (`File`, `Kode`, `Preview`, `Panel`), minimap dimatikan, word wrap aktif, dan status bar disederhanakan.
- Tab panel menyesuaikan lebar hingga layar `320px` (ikon tab disembunyikan di bawah `380px`), dan topbar/status bar menghormati `safe-area-inset` pada perangkat berponi.

### Komponen engine editor & runner kode

| Komponen | Pilihan Aktif | Catatan |
| --- | --- | --- |
| **Code Editor** | **Monaco Editor** (`@monaco-editor/react` + `monaco-editor`) | Dimuat dengan `React.lazy` agar halaman utama (`/`) tetap ringan; mendukung IntelliSense HTML/CSS/JS/TS/JSX/TSX dan tema kustom. |
| **Runner Web & TS/React** | **`esbuild-wasm`** + `<iframe sandbox="allow-scripts allow-forms">` | Membundel modul JS/TS/JSX/TSX serta CSS di browser; dependency di `package.json` di-resolve ke `esm.sh` + `importmap`. |
| **Cakupan Roadmap Android** | Tidak dijalankan di browser | Eksekusi native Kotlin/Android Studio tetap diarahkan ke panduan lokal/repo tanpa klaim palsu "compile APK di browser". |

### Pentahapan implementasi Playground

1. **Tahap 1 (Client-Side Mini IDE, tanpa backend) — sudah berjalan:**
   - [x] Rute `/playground` dimuat lazy di `apps/web/src/App.tsx` dengan `PlaygroundPage.tsx`, `components/playground/`, `playground/`, dan CSS modular di `styles/playground/`.
   - [x] Enam starter template di `packages/content/src/playgrounds/` (`halaman-profil`, `daftar-tugas`, `landing-page`, `typescript-dasar`, `react-typescript`, `proyek-kosong`).
   - [x] Draf tersimpan otomatis ke `localStorage` (`ncode-playground:v2:project:<id>`) setelah 500 ms, plus ekspor/impor JSON, dialog in-app, terminal dependency (`npm install`/`uninstall`/`ls`), dan reset ke starter.
   - [x] Auto-run dengan jeda 650 ms (plus pembatalan build lama) dan tombol **Jalankan** untuk build ulang manual.
2. **Tahap 2 (Simpan & Bagikan Snippet lewat API Go + PostgreSQL) — belum:**
   - Tambahkan tabel `playgrounds` di PostgreSQL (`id`, `slug`, `title`, `roadmap_step_slug`, `files jsonb`, `author_github`, `created_at`, `updated_at`).
   - Endpoint `GET /api/playgrounds/:id` (publik) dan `POST /api/playgrounds` (anggota login GitHub) agar kode bisa dibagikan lewat tautan `/playground/:id`.

### Keamanan sandbox eksekusi kode (Wajib)

- **`iframe` preview memakai `sandbox="allow-scripts allow-forms"` tanpa `allow-same-origin`:** `allow-forms` dibutuhkan agar contoh seperti **Daftar tugas** bisa submit, sedangkan tanpa `allow-same-origin` kode pengguna tidak bisa membaca cookie sesi, `localStorage` aplikasi utama, atau memanipulasi DOM halaman induk.
- **Validasi `postMessage`:** komunikasi `console.log` dan error dari iframe ke panel Console memverifikasi `event.source === previewIframe.contentWindow`, mengecek penanda `__ncodePlayground`, memvalidasi level (`log`/`warn`/`error`), memotong pesan maksimal 500 karakter, dan merendernya sebagai teks React biasa (tanpa HTML mentah).
- **Batas eksekusi:** tidak menjalankan kode user di server Go (semua eksekusi murni di browser masing-masing pengunjung), dan daftar log dibatasi 40 entri terakhir.

---

## Rencana Keamanan (Security Plan)

Karena website ini berkembang dari situs statis menjadi platform dengan **input pengguna (ide, proyek, tautan eksternal)**, **CMS (`/admin` + Golang + PostgreSQL + object storage S3-compatible)**, dan **Playground eksekusi kode di browser**, keamanan dirancang berlapis sejak fase awal.

### 1. Keamanan Frontend, XSS, & Tautan Eksternal

- **Tanpa render HTML mentah:** seluruh judul ide, deskripsi proyek, catatan blog, dan log console Playground dirender sebagai teks React biasa; hindari `dangerouslySetInnerHTML`. Jika ke depan artikel blog mendukung Markdown, wajib lewat parser aman tanpa HTML mentah (atau sanitasi ketat seperti DOMPurify sebelum render).
- **Validasi skema protokol URL (`https:` only):** seluruh tautan eksternal (`repoUrl`, `demoUrl`, `discussionUrl`, `contact.channelUrl`) wajib divalidasi di frontend maupun API agar hanya menerima protokol `https://` (menolak `javascript:`, `data:`, atau `vbscript:` untuk mencegah XSS lewat tautan).
- **Perlindungan link eksternal:** semua tautan ke demo atau repo pihak ketiga memakai `target="_blank" rel="noopener noreferrer"` dan menampilkan tujuan domain secara jelas.

### 2. Isolasi Sandbox Playground (`/playground`)

- **Isolasi iframe ketat:** preview memakai `<iframe sandbox="allow-scripts allow-forms">` **tanpa** `allow-same-origin` sehingga kode user di dalam preview tidak bisa membaca cookie sesi, `localStorage` aplikasi utama, atau mengakses DOM induk.
- **Subdomain preview terpisah (opsional Tahap 2):** jika suatu saat preview perlu `localStorage` atau API origin sendiri, layani preview dari origin terpisah (mis. `preview.<domain>`), bukan origin aplikasi utama yang menyimpan sesi login CMS.
- **Kontrol `postMessage` & batas payload:** listener pesan dari iframe wajib memeriksa `event.source === previewIframe.contentWindow`, memvalidasi struktur payload log (`type`, `level`, `message`), memotong log berlebihan (anti freeze tab), dan membatasi ukuran total proyek snippet (mis. maks `256 KB` per playground).

### 3. Autentikasi, Sesi, & Otorisasi Server-Side (CMS & API)

- **Alur GitHub OAuth aman:** login `/api/auth/login` menghasilkan parameter `state` acak (`crypto/rand` di Go) yang disimpan pada cookie singkat untuk mencegah *Login CSRF* pada `/api/auth/callback`.
- **Cookie sesi bertanda tangan:** token sesi ditandatangani HMAC-SHA256 (paket `crypto/hmac` di Go) dan dikirim lewat cookie `HttpOnly; Secure; SameSite=Lax; Path=/` dengan batas kedaluwarsa jelas (mis. 7 hari), tidak disimpan di `localStorage` supaya tidak rentan dicuri bila terjadi XSS.
- **Proteksi CSRF untuk mutasi:** seluruh request `POST`, `PATCH`, `DELETE` ke `/api/*` wajib memverifikasi header `Origin` cocok dengan domain aplikasi (ditambah pengecekan token/header khusus untuk form non-GET).
- **Verifikasi peran di sisi server:** seluruh endpoint `/api/admin/*` dan modifikasi proyek wajib memeriksa identitas GitHub + peran `maintainer` / kepemilikan kontributor langsung di server Go (bukan sekadar menyembunyikan tombol `/admin` di React). Opsional: tambahkan lapisan **Cloudflare Access** di depan `/admin` dan `/api/admin/*` untuk otorisasi ganda.

### 4. Keamanan Database (PostgreSQL), Validasi Input, & Anti-Spam

- **Query berparameter wajib:** seluruh query ke PostgreSQL wajib memakai placeholder parameter (`$1`, `$2`, ...) lewat driver seperti `pgx`. Penggabungan string SQL langsung dilarang untuk mencegah SQL Injection.
- **Validasi skema & batas panjang input:** setiap payload API divalidasi di server Go (panjang maksimum `title`, `summary`, jumlah `stack` dan `contributors`, format `slug` hanya `^[a-z0-9-]+$`).
- **Rate limiting & anti-bot:** aktifkan rate limiting di reverse proxy/CDN atau middleware Go pada rute publik tulis (`POST /api/ideas`, `POST /api/playgrounds`, `/api/auth/login`). Jika terjadi spam kiriman ide publik, tambahkan verifikasi **Cloudflare Turnstile** sebelum request diterima backend Go.
- **Alur moderasi sebelum tayang:** ide atau pengajuan proyek baru dari anggota otomatis berstatus `pending` dan baru tampil di halaman publik setelah disetujui maintainer.

### 5. Keamanan Upload Media (S3-compatible: R2 / MinIO)

- **Validasi magic bytes di server Go:** pemeriksaan file unggahan tidak boleh hanya mengandalkan ekstensi nama file atau header `Content-Type`; backend Go wajib memeriksa *magic bytes* file untuk memastikan isinya benar-benar `PNG`, `JPEG`, atau `WebP`.
- **Tolak upload `SVG` publik:** file `SVG` dapat menyisipkan tag `<script>` atau event handler XSS jika dibuka langsung di browser, sehingga unggahan screenshot dibatasi ke format gambar raster (`PNG`, `JPEG`, `WebP`) dengan batas ukuran ketat (mis. maks `2 MB`).
- **Nama file acak & header aman:** simpan objek di bucket S3-compatible memakai key UUID acak (mencegah *path traversal* dan penimpaan file) serta sajikan lewat `/api/media/:key` dengan header `X-Content-Type-Options: nosniff` dan `Content-Security-Policy: default-src 'none'`.

### 6. HTTP Security Headers & Content Security Policy (CSP)

Tambahkan security headers lewat middleware server Go untuk respons API, dan lewat file `apps/web/public/_headers` untuk aset statis Cloudflare:

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Content-Security-Policy`:
  - `frame-ancestors 'none'` (mencegah *clickjacking* halaman utama maupun `/admin`)
  - `object-src 'none'` dan `base-uri 'self'`
  - `script-src 'self'` (sesuaikan secara terukur hanya untuk aset lokal Monaco atau `esbuild-wasm`, tanpa mengizinkan `'unsafe-eval'` di halaman utama atau `/admin`)

### 7. Secrets, Supply Chain, & Keamanan CI/CD

- **Manajemen rahasia:** `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `SESSION_SECRET`, `DATABASE_URL`, dan kredensial `S3_*` hanya disimpan di **GitHub Actions Secrets** dan secret manager host backend Go. `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` hanya dipakai untuk deploy frontend. Tidak ada secret yang ditulis di repo, `wrangler.jsonc`, atau file environment yang di-commit.
- **Prinsip *least privilege* di CI/CD:** workflow PR (`.github/workflows/ci.yml`) tetap hanya menjalankan `npm ci` dan `npm run check` (plus `go vet`/`go test` saat backend ada) tanpa akses ke token Cloudflare, database, atau secret produksi (sesuai pemisahan di `docs/09-deployment.md`), sehingga PR dari fork eksternal aman dievaluasi.
- **Audit dependensi:** kunci versi lewat `package-lock.json` (`npm ci`) dan jalankan `npm audit` secara berkala saat menambah paket baru seperti editor Playground atau validator API.

---

## Ringkasan stack fitur, CMS, & Playground

| Lapisan | Teknologi | Peran |
| --- | --- | --- |
| Frontend & Routing | React 19, TypeScript, React Router 7 | Halaman `/proyek`, `/proyek/:slug`, dan `/playground` sudah aktif; `/admin` masih rencana Fase 2 |
| Styling | CSS modular + design token (`tokens.css`) | Konsisten dengan tema biru-putih-navy-kuning situs |
| Sumber Data Fase 1 | `@ncode/content` (file TS + validasi PR) | Skema `IdeaItem`, `ProjectItem`, starter template Playground, dan seed awal CMS |
| Playground saat ini | Monaco Editor + `esbuild-wasm` + `iframe sandbox` | Mini IDE multi-file di browser, TS/React, terminal dependency (`localStorage`), dan console/problems |
| Hosting | Frontend: Cloudflare Workers (Static Assets); backend: container/binary Go | SPA routing & aset statis; request `/api/*` diteruskan ke server Go lewat reverse proxy atau subdomain |
| Backend CMS & Snippet (Fase 2) | Golang REST API (`apps/api`) | REST API publik, auth GitHub OAuth + cookie HMAC, validasi input, dan `/api/admin/*` |
| Database & Media (Fase 2) | PostgreSQL + object storage S3-compatible (Cloudflare R2 / MinIO) | Penyimpanan data dengan query berparameter, media raster tervalidasi, dan cache publik |
| Proteksi Tambahan (Fase 2) | Rate limiting reverse proxy/middleware Go (+ Turnstile & Cloudflare Access opsional) | Anti-spam form ide, proteksi brute-force API, dan lapis akses `/admin` |

---

## Checklist eksekusi

### Fase 1 (sudah dicek)

- [x] Seluruh proyek dan ide yang ditampilkan memakai data nyata; ide yang masih awal ditandai lewat stage dan progres.
- [x] Tautan `repoUrl`, `demoUrl`, dan `discussionUrl` tervalidasi hanya protokol `https://` tanpa skema `javascript:` atau `data:`.
- [x] Filter `/proyek`, progress bar, ikon stack, dan panel Playground di `390px` dapat dioperasikan via keyboard dengan target sentuh yang lega.
- [x] `iframe` preview Playground terisolasi memakai `sandbox="allow-scripts allow-forms"` tanpa `allow-same-origin`, serta pesan `postMessage` diverifikasi sumbernya dan dirender sebagai teks biasa.
- [x] Bundle Playground dimuat via `React.lazy` supaya tidak menambah berat muat awal landing page.
- [x] `npm run check` (`tsc --noEmit` + `vite build`) lolos sebelum PR digabung ke `main`.

### Fase 2 (belum)

- [ ] Rute tulis `/api/ideas`, `/api/playgrounds`, `/api/admin/*`, dan `/api/admin/upload` memverifikasi cookie sesi `HttpOnly`, pengecekan CSRF `Origin`, hak akses server-side, serta query PostgreSQL berparameter.
- [ ] Upload gambar ke bucket S3-compatible memverifikasi magic bytes raster (`PNG`, `JPEG`, `WebP`), menolak `SVG`, memakai key UUID acak, dan menyajikan header `nosniff`.
- [ ] Security headers (`CSP`, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Strict-Transport-Security`) aktif di produksi, dan seluruh secret dikelola lewat secret manager host backend Go / GitHub Secrets.
- [ ] Migrasi PostgreSQL di `apps/api/migrations/` sudah dijalankan, `go vet ./...` dan `go test ./...` lolos, serta `/healthz` merespons sehat.
- [ ] `npm audit` bebas kerentanan kritis dan halaman `/admin` punya loading, empty, error, serta konfirmasi hapus yang lengkap.
