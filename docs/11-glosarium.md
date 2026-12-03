# 11: Glosarium

Istilah teknis yang sering muncul di repo ini, disusun alfabetis. Kalau ada istilah lain yang belum tercatat, kamu bisa menambahkannya lewat Pull Request.

| Istilah | Arti singkat |
| --- | --- |
| **API** | Antarmuka untuk bertukar data antar program, misalnya antara frontend React dan backend Golang nanti. |
| **Aset** | File pendukung tampilan seperti gambar, ikon SVG, dan font. |
| **Branch** | Cabang kerja Git supaya kita bisa mengembangkan fitur/perbaikan tanpa menyentuh `main` langsung. |
| **Build** | Proses mengompilasi TypeScript dan membundel aplikasi menjadi file produksi siap deploy. |
| **Carousel** | Deretan kartu/tab yang bisa diganti lewat tombol, dot indikator, atau keyboard. |
| **CI/CD** | Otomatisasi pengecekan kode pada PR (CI) dan deploy otomatis saat merge ke `main` (CD). |
| **Cloudflare Workers** | Platform serverless Cloudflare yang dipakai menjalankan Static Assets frontend di edge. Backend direncanakan Golang + PostgreSQL; R2 tetap dipakai sebagai object storage S3-compatible untuk media. |
| **Commit** | Catatan perubahan yang tersimpan di riwayat Git. |
| **Component** | Fungsi React yang mengembalikan elemen tampilan (JSX). |
| **Container** | Paket aplikasi beserta dependensinya (misalnya image Docker) agar backend Go bisa dijalankan konsisten di lokal dan produksi. |
| **CSS** | Bahasa untuk mengatur tata letak, warna, font, dan responsivitas halaman. |
| **Design token** | Variabel CSS di `tokens.css` untuk menyimpan warna, ukuran, radius, dan font standar. |
| **Docker** | Alat untuk membungkus backend Go menjadi image container yang siap di-deploy. |
| **Fork** | Salinan repository ke akun GitHub sendiri untuk bekerja mandiri sebelum membuka PR ke repo utama atau deploy sendiri. |
| **Go (Golang)** | Bahasa pemrograman backend yang direncanakan untuk REST API di `apps/api`. |
| **HMAC** | Teknik tanda tangan kriptografis untuk memastikan cookie sesi tidak bisa dipalsukan. |
| **Hook** | Fungsi React berawalan `use` untuk mengelola state, observer, atau efek samping. |
| **Iframe sandbox** | Elemen `<iframe>` dengan atribut `sandbox` untuk menjalankan kode pengguna di isolasi tanpa akses ke sesi aplikasi induk. |
| **IntersectionObserver** | API browser untuk mendeteksi apakah suatu section sedang tampil di layar. |
| **Monorepo** | Satu repository yang menampung beberapa paket sekaligus (`apps/web`, `apps/api` rencana, `packages/content`, `packages/ui`). |
| **Object storage** | Penyimpanan file biner (gambar, screenshot) di bucket S3-compatible seperti Cloudflare R2 atau MinIO. |
| **Papan ide** | Bagian di `/proyek` yang menampilkan ide komunitas beserta stage, peran yang dicari, dan progresnya. |
| **Playground** | Halaman `/playground` untuk mencoba HTML/CSS/JS langsung di browser dengan preview sandbox dan console. |
| **PostgreSQL** | Database relasional yang direncanakan untuk menyimpan proyek, ide, artikel, Playground, dan pengaturan situs. |
| **Progress bar** | Indikator visual progres (`role="progressbar"`) yang nilainya berasal dari field `progress` di data proyek/ide. |
| **Props** | Data yang dikirim dari komponen induk ke komponen anak. |
| **Pull Request (PR)** | Permintaan untuk mereview dan menggabungkan perubahan dari branch kerja kita ke `main`. |
| **Route** | Pemetaan alamat URL (`/`, `/roadmap/:slug`, `/blog/:slug`, `/proyek/:slug`, `/playground`) ke komponen halaman. |
| **S3** | Protokol API object storage yang dipakai Go untuk menyimpan media; kompatibel dengan Cloudflare R2 dan MinIO. |
| **Sandbox** | Lingkungan terisolasi untuk menjalankan kode; di repo ini dipakai oleh iframe preview Playground. |
| **Session cookie** | Cookie `HttpOnly; Secure; SameSite=Lax` bertanda tangan HMAC untuk menyimpan sesi login tanpa membocorkannya ke JavaScript. |
| **SPA** | Single Page Application; perpindahan halaman berjalan di browser tanpa memuat ulang seluruh dokumen HTML. |
| **State** | Data internal komponen yang bisa berubah saat pengguna berinteraksi. |
| **Static Assets** | File hasil build frontend (HTML, CSS, JS, gambar) yang disajikan langsung oleh Cloudflare Workers tanpa server aplikasi. |
| **Wrangler** | CLI resmi Cloudflare untuk menguji dan men-deploy proyek ke Cloudflare Workers. |
| **Workspace** | Paket di dalam monorepo yang dikelola npm dari root `package.json`. |
