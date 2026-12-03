# 05: Alur Aplikasi

## Dari HTML ke React

Saat pengunjung membuka website:

1. Browser memuat `apps/web/index.html` yang punya elemen `<div id="root"></div>`.
2. `/src/main.tsx` memuat semua file CSS utama (`tokens.css`, `header.css`, CSS tiap section landing page, `roadmap.css`, `blog-detail.css`, dan `projects.css`), lalu me-mount `<App />`. CSS Playground (`playground.css`) dimuat lazy bersama `PlaygroundPage`.
3. `App.tsx` menjalankan `BrowserRouter`, memasang `ScrollManager`, lalu memilih halaman lewat `<Routes>` (dengan `React.lazy` + `Suspense` untuk `/playground`).

## Peta rute

| URL | Komponen halaman | Fungsi |
| --- | --- | --- |
| `/` | `HomePage` | Landing page lengkap |
| `/roadmap/:slug` | `RoadmapPage` | Detail roadmap (`uiux`, `web-development`, `android-development`) |
| `/blog/:slug` | `BlogPage` | Detail catatan/artikel komunitas |
| `/proyek` | `ProjectsPage` | Daftar proyek berjalan dan papan ide komunitas |
| `/proyek/:slug` | `ProjectDetailPage` | Detail proyek, kontributor, stack, progres, repo, dan demo |
| `/playground` | `PlaygroundPage` (lazy) | Mini IDE di browser: Monaco Editor, multi-file, TS/React, terminal dependency, preview, dan console |
| `*` | `NotFoundPage` | Halaman 404 saat rute atau slug tidak ditemukan |

Karena memakai `BrowserRouter`, server hosting wajib mengarahkan path rute SPA ke `index.html`. Di Cloudflare Workers, perilaku ini sudah ditangani oleh `"not_found_handling": "single-page-application"` di `wrangler.jsonc`.

## Rencana alur backend Golang (Fase 2)

Saat backend aktif, alurnya menjadi:

1. Browser memuat aset statis React dari Cloudflare Workers Static Assets seperti sekarang.
2. Untuk data dinamis (proyek, ide, artikel, Playground, admin), frontend memanggil `fetch("/api/...")`.
3. Di produksi, request `/api/*` diteruskan ke **server Go** (`apps/api`) lewat reverse proxy same-origin atau subdomain `api.<domain>`.
4. Server Go memvalidasi sesi (cookie `HttpOnly; Secure; SameSite=Lax` bertanda tangan HMAC), membaca/menulis **PostgreSQL**, dan menyimpan media ke object storage **S3-compatible** (Cloudflare R2 atau MinIO).
5. Saat development, Vite mem-proxy `/api` ke `http://localhost:8080` tempat `go run ./cmd/api` berjalan.

Belum ada kode backend di repo; poin di atas adalah rencana Fase 2.

## Susunan komponen di `HomePage`

```text
HomePage
├─ Hero (membungkus SiteHeader)
├─ Discover (carousel 3 kartu + kontrol + dots)
├─ About
├─ Services (kartu pendekatan + daftar 3 roadmap)
├─ Blog (3 kartu catatan yang mengarah ke /blog/:slug)
├─ Contact (pemilih topik + tombol aksi salin / buka tautan komunitas)
└─ SiteFooter
```

## Navigasi antar section dan halaman

Menu utama memakai anchor ke section landing page (`#home`, `#about`, `#roadmap`, `#contact`), ditambah tautan rute ke `/proyek` dan `/playground`:

- Saat sedang di `/`, klik menu akan langsung menggulir ke section terkait, sedangkan menu `Proyek` dan `Playground` berpindah ke halaman rutenya.
- Saat berada di halaman rute, `SiteHeader` mengarah ke `/#section` untuk menu anchor, lalu `ScrollManager` menunggu render selesai sebelum menggulir ke elemen target.
- `useActiveSection` memakai `IntersectionObserver` untuk menandai menu yang sedang terlihat di layar landing page. Menu rute memakai `aria-current="page"` saat rutenya aktif.

## Papan ide dan daftar proyek (`/proyek`)

- Data proyek berada di `packages/content/src/projects.ts` dan ide di `packages/content/src/ideas.ts`.
- `ProjectsPage` menampilkan dua bagian: filter proyek berdasarkan status dan teknologi, lalu papan ide yang masih berstatus `usulan`, `cari-tim`, atau `dibangun`. Ide berstage `naik-proyek` tidak lagi ditampilkan di papan karena sudah pindah menjadi proyek.
- Stage ide yang dipakai: `usulan` (baru masuk), `cari-tim` (butuh partner), `dibangun` (sudah punya versi awal), dan `naik-proyek` (sudah menjadi proyek). Field `progress` dan `previewUrl` bersifat opsional dan hanya ditampilkan bila datanya ada.
- Ide yang sudah punya versi awal memakai stage `dibangun`, menampilkan progres pembuatan, dan menyediakan tautan langsung ke Playground.
- Filter disimpan sebagai state lokal, punya empty state dengan tombol reset, dan hasilnya diumumkan lewat `role="status"`.
- `ProjectDetailPage` merender deskripsi, kontributor, stack, progres, daftar fitur yang belum tersedia, serta tautan repository/demo. Tautan hanya ditampilkan setelah lolos validasi `https://`; bila demo belum ada, halaman menampilkan keterangan jujur, bukan tautan `#`.
- Proyek yang punya `playgroundUrl` menampilkan bagian **Coba versi awalnya** yang mengarah ke Playground.
- Stack ditampilkan sebagai ikon lewat `StackIcon`/`StackList`; nama teknologi tetap tersedia untuk pembaca layar dan tooltip. Ikon khusus yang sudah tersedia: React, TypeScript, Vite, Golang, PostgreSQL, Cloudflare Workers, D1, R2, dan CodeMirror. Ikon Go memakai label `Go`; PostgreSQL memakai silinder database berlabel `PG`.
- Progres proyek dan ide memakai `role="progressbar"` dengan `aria-valuenow`, sementara fitur yang belum selesai ditulis sebagai daftar agar tidak ada klaim berlebihan.
- Pengajuan ide dan pembaruan proyek memakai formulir GitHub Issue di `.github/ISSUE_TEMPLATE/`.

## Playground / Mini IDE (`/playground`)

- Template starter berada di `packages/content/src/playgrounds/` (`halaman-profil`, `daftar-tugas`, `landing-page`, `typescript-dasar`, `react-typescript`, dan `proyek-kosong`).
- Halaman `/playground` dimuat memakai `React.lazy` di `App.tsx` agar bundle Monaco Editor dan `esbuild-wasm` tidak membebani landing page.
- Workspace mendukung explorer multi-file (buat, ubah nama, hapus dengan dialog in-app), tab file, pencarian lintas file, pintasan keyboard (`Ctrl/Cmd+S`, `Ctrl/Cmd+Enter`, `Ctrl/Cmd+B`, `Ctrl/Cmd+J`, `Ctrl/Cmd+Shift+F`, `Ctrl/Cmd+\``, `F11`), ekspor/impor proyek JSON, dan reset template.
- Kode JS/TS/JSX/TSX dibundel di browser dengan `esbuild-wasm`; dependency di `package.json` dapat dikelola lewat tab **Terminal** (`npm install`, `npm uninstall`, `npm ls`, `npm init`) dan di-resolve melalui `esm.sh` + `importmap` saat preview berjalan.
- Draf proyek disimpan otomatis ke `localStorage` (`ncode-playground:v2:project:<id>` dan `ncode-playground:v2:last`, dengan migrasi otomatis dari draf v1) setelah jeda 500 ms; preferensi panel disimpan di `ncode-playground:v2:ui`.
- Saat **Otomatis** aktif, build & preview dijalankan ulang setelah jeda 650 ms (dengan token pembatalan agar build lama tidak menimpa perubahan terbaru). Tombol **Jalankan** memaksa build ulang langsung.
- Preview memakai `<iframe sandbox="allow-scripts allow-forms">` tanpa `allow-same-origin`, supaya contoh dengan form tetap bisa dicoba tetapi kode pengguna tidak bisa mengakses sesi aplikasi. Pesan console hanya diterima bila `event.source` cocok dengan iframe preview, lalu dirender sebagai teks React biasa.
- Panel bawah memiliki tiga tab: **Console** (maks 200 log terbaru), **Problems** (error/warning build `esbuild-wasm` yang bisa diklik untuk melompat ke baris terkait), dan **Terminal** (maks 300 baris log).
- Di layar `<= 900px`, Playground memakai tab tampilan **File / Kode / Preview / Panel**. Pada tablet `700–900px` dengan tinggi `>= 560px`, tab **Kode** menampilkan editor dan preview bertumpuk sekaligus, sedangkan tab **Panel** menampilkan editor di atas panel. Di ponsel sempit, tab panel menyesuaikan lebar (ikon disembunyikan di bawah `380px`) dan area status/topbar mengikuti `safe-area-inset`.
- Penyimpanan snippet ke server dan tautan berbagi `/playground/:id` masih masuk daftar fitur yang belum tersedia, bersama backend Go, PostgreSQL, dan media S3-compatible (R2/MinIO) yang direncanakan di Fase 2.

## Cara kerja Blog dan Contact

### Blog (`Blog.tsx` dan `BlogPage.tsx`)

- Data 3 catatan komunitas berada di `packages/content/src/articles.ts`.
- Kartu pertama memakai variasi `post--featured` untuk menandai panduan awal yang paling relevan.
- Klik tautan kartu akan berpindah ke `/blog/:slug` tanpa reload, lengkap dengan navigasi antar artikel di bagian bawah.

### Contact (`Contact.tsx`)

Bagian kontak dirancang supaya fungsional walaupun tautan komunitas eksternal (seperti Discord, WhatsApp, atau Google Form) belum dimasukkan:

1. Pengunjung memilih salah satu topik (`Website`, `UI/UX Design`, `Aplikasi Android`, `Kontribusi Repo`).
2. Jika `site.contact.channelUrl` di `packages/content/src/site.ts` **masih kosong**, tombol utama menyalin draf pesan berisi topik pilihan ke clipboard (dengan validasi kalau topik belum dipilih, serta fallback teks manual kalau clipboard browser dibatasi).
3. Begitu `site.contact.channelUrl` diisi URL aktif nanti, tombol utama otomatis berubah menjadi tautan menuju kanal tersebut.

## State yang dipakai aplikasi

| State | Lokasi | Tujuannya |
| --- | --- | --- |
| Tab, panel, dan fade carousel | `Discover.tsx` | Sinkronisasi tombol tab, dots, keyboard arrow, dan animasi panel |
| Section aktif header | `useActiveSection` | Garis bawah menu saat scroll di landing page |
| Tema terang/gelap | `useTheme` | Menyimpan pilihan di `localStorage` dan menulis `data-theme` |
| Filter status & teknologi proyek | `ProjectsPage.tsx` | Menyaring kartu proyek dan memicu empty state |
| Template, file, terminal, auto-run, dan log Playground | `PlaygroundPage.tsx` + hook `usePlaygroundUi`, `usePreviewRunner`, `useProjectActions`, `useEditorWorkspace`, `useProjectPersistence`, `useTerminal`, `useToast` | Menjaga file proyek, panel IDE, status build, terminal, console, dan autosave |
| Draf & preferensi Playground | `localStorage` (`ncode-playground:v2:*`) | Menyimpan pekerjaan per proyek dan ukuran panel agar tidak hilang saat refresh |
| Topik & status salin kontak | `Contact.tsx` | Menjaga pilihan topik dan menampilkan status validasi/salin |

Aplikasi sengaja belum memakai state manager global (Redux/Zustand) karena semua state masih bersifat lokal per fitur.
