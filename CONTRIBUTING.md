# Panduan Kontribusi Nusantara Code

Makasih sudah mau ikut mengembangkan website komunitas Nusantara Code!

Biar kerja tim tetap rapi dan `main` selalu aman untuk langsung di-deploy, semua kontribusi wajib mengikuti alur ini (frontend ke Cloudflare Workers, sedangkan backend Golang menyusul di Fase 2):

1. **Jangan commit atau push langsung ke `main`.** Selalu buat branch baru (misalnya `feat/nama-fitur`, `fix/nama-bug`, `docs/judul`, `refactor/area`, atau `chore/tugas`). Kalau kamu memakai repo hasil fork, buat branch baru di forkmu lalu ajukan Pull Request ke `main`.
2. Jalankan `npm install` dan `npm run dev` dari root repo untuk mengecek aplikasi secara lokal.
3. Simpan teks, artikel blog, tautan kontak, data roadmap, ide/proyek, dan template Playground di `packages/content`; komponen umum di `packages/ui`; halaman serta styling per bagian di `apps/web`; dan (saat Fase 2 dimulai) kode backend Golang di `apps/api`. Jaga agar `progress`, `stage`, dan `missingFeatures` tetap sesuai kondisi nyata.
4. Jalankan `npm run check` sebelum push agar kita yakin typecheck dan build lolos.
5. Buka Pull Request ke `main` dan tunggu proses **review** dari rekan tim sebelum di-merge ke `main`.
6. Sertakan screenshot desktop dan mobile jika perubahanmu menyentuh tampilan.

Detail langkah Git, format commit, dan checklist review bisa dibaca di [docs/08-kontribusi.md](docs/08-kontribusi.md). Kalau ada yang masih membingungkan, buka issue atau diskusi dulu bersama tim.
