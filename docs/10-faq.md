# 10: FAQ

### Di mana saya mengubah teks website, artikel blog, ide/proyek, atau link kontak?

Semua data konten ada di `packages/content/src`:

- `site.ts` untuk teks landing page dan `site.contact.channelUrl` (link Discord/WhatsApp/form komunitas).
- `articles.ts` untuk isi catatan blog (`/blog/:slug`).
- `roadmaps.ts` untuk daftar roadmap dan langkah belajarnya.
- `ideas.ts` untuk papan ide, stage, dan progres ide.
- `projects.ts` untuk daftar proyek, progres, fitur yang belum tersedia, stack, dan kontributor.
- `playgrounds/` untuk starter template Playground.

Komponen React di `apps/web` hanya bertugas menampilkan data tersebut.

### Bagaimana cara memperbarui progres proyek atau ide?

Ubah field `progress` di `packages/content/src/projects.ts` atau `packages/content/src/ideas.ts`, lalu sesuaikan `missingFeatures` pada perubahan yang sama. Untuk ide yang sudah punya versi awal, pakai stage `dibangun` dan isi `previewUrl` (misalnya `/playground`). Kalau ide sudah resmi menjadi proyek, ubah stage menjadi `naik-proyek` agar tidak lagi tampil di papan ide. Angka progres harus mencerminkan fitur yang benar-benar sudah bisa dipakai.

### Kenapa Playground belum punya simpan ke server atau tautan berbagi?

Playground saat ini berjalan 100% di browser memakai **Monaco Editor** dan **`esbuild-wasm`** (termasuk dukungan multi-file, TypeScript/React, serta terminal dependency ke `package.json` yang tersimpan di `localStorage`). Penyimpanan snippet ke server PostgreSQL lewat **API Golang** dan tautan berbagi `/playground/:id` belum dibuat karena membutuhkan backend Fase 2, dan tetap tercatat di `missingFeatures` proyek.

### Apakah backend akan memakai Cloudflare Workers?

Tidak. Frontend tetap dilayani **Cloudflare Workers Static Assets**, tetapi backend direncanakan berupa **REST API Golang** di `apps/api` dengan **PostgreSQL** dan object storage **S3-compatible** (Cloudflare R2 atau MinIO). Cloudflare Workers tidak lagi menjadi tempat API/CMS; perannya hanya menyajikan aset statis frontend.

### Kenapa ikon Cloudflare Workers, D1, dan R2 berwarna oranye?

Ikon-ikon itu memakai warna brand Cloudflare (`#F38020` dan `#FBA94C`) supaya langsung dikenali sebagai layanan Cloudflare, bukan tercampur dengan ikon outline React/TypeScript/Vite. Ikon **D1** masih tersedia dari rencana awal, tetapi database backend sekarang direncanakan **PostgreSQL**, jadi D1 tidak dipakai. **R2** tetap relevan sebagai object storage S3-compatible untuk media. Ikon **Go** dan **PostgreSQL** sudah tersedia dengan label `Go` dan `PG`. Ikon ini dirender oleh `StackIcon.tsx`, sementara nama teknologinya tetap tersedia lewat tooltip dan pembaca layar.

### Kenapa folder paket dipisah jadi `packages/content` dan `packages/ui`?

Supaya batas tanggung jawabnya jelas:

- `packages/content` cuma berisi data dan tipe TypeScript (tanpa React).
- `packages/ui` cuma berisi komponen kecil yang bisa dipakai ulang (tanpa data).

Dengan begitu, siapa pun bisa mengedit materi belajar tanpa khawatir merusak logika tampilan.

### Boleh pakai JavaScript biasa tanpa TypeScript?

Saat ini repo sengaja dikunci pakai TypeScript strict supaya kesalahan nama field pada data roadmap/artikel atau props komponen langsung ketahuan sebelum dibuka di browser. Type juga sekaligus berfungsi sebagai dokumentasi bentuk data.

### Kenapa memakai `BrowserRouter`, bukan `HashRouter`?

`BrowserRouter` menghasilkan URL yang bersih seperti `/roadmap/uiux` dan `/blog/mulai-dari-proyek-kecil`. Dukungan fallback SPA di produksi sudah diatur di `wrangler.jsonc` (`"not_found_handling": "single-page-application"`).

### Kenapa gambar ditaruh di dua folder berbeda?

- `apps/web/src/assets`: gambar latar yang dipanggil dari CSS (`hero-bg.png`, `about-art.png`), ikut dioptimasi dan diberi hash oleh Vite.
- `apps/web/public/assets`: ikon dan ilustrasi roadmap yang dipanggil di `<img>` lewat helper `asset()`, supaya namanya tetap dan gampang diganti.

### Kenapa file CSS landing page dipecah per section?

Sebelumnya semua gaya landing page berkumpul di satu file `home.css` sepanjang lebih dari 1.200 baris sehingga susah dicari dan rawan bentrok saat beberapa orang mengedit bersamaan. Sekarang setiap section punya file CSS sendiri di `apps/web/src/styles/` (`hero.css`, `discover.css`, `about.css`, `services.css`, `blog.css`, `contact.css`, `footer.css`).

### Bagaimana cara deploy kalau saya cuma punya repo hasil fork?

Gunakan workflow GitHub Actions (`.github/workflows/deploy.yml`) yang sudah disiapkan di repo ini. Cukup pasang `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID` di Secrets repo fork milikmu, lalu setiap perubahan yang lolos PR dan di-merge ke `main` akan otomatis men-deploy frontend ke Cloudflare Workers. Backend Go (Fase 2) di-deploy terpisah sebagai container/binary dengan PostgreSQL dan media S3-compatible; penjelasan lengkapnya ada di [09: Deployment & CI/CD](09-deployment.md).

### Bagaimana kalau halaman roadmap, blog, proyek, atau Playground 404 saat di-refresh?

Itu tanda server lokal/hosting belum dikonfigurasi untuk SPA fallback. Saat development (`npm run dev`), Vite otomatis menangani ini. Di Cloudflare Workers, pastikan `"not_found_handling": "single-page-application"` tetap ada di `wrangler.jsonc`.

### Bagaimana cara menambah library atau package baru?

Untuk aplikasi web:

```bash
npm install nama-paket -w @ncode/web
```

Untuk paket konten:

```bash
npm install nama-paket -w @ncode/content
```

Jangan menjalankan `npm install nama-paket` di dalam subfolder workspace tanpa `-w` supaya lockfile tetap satu di root.

### Saya baru belajar dan mau mulai ikut kontribusi, mulai dari mana?

1. Jalankan repo di lokal (`npm install` lalu `npm run dev`).
2. Baca [08: Panduan Kontribusi](08-kontribusi.md) dan buat branch baru dari `main`.
3. Ambil tugas kecil dari [12: Rencana belajar](12-rencana-belajar.md).
4. Jalankan `npm run check`, lalu buka Pull Request untuk direview tim sebelum merge ke `main`.
