# Dokumentasi Nusantara Code

Dokumentasi ini ditulis seperti catatan tim untuk teman-teman komunitas, baik yang baru pertama kali buka repo, yang mau memperbaiki tampilan, maupun yang mengurus deployment frontend ke Cloudflare Workers dan backend Golang.

## Mau mulai dari mana?

Kalau baru pertama kali buka repo ini:

1. [01: Pengenalan](01-pengenalan.md)
2. [03: Memulai](03-memulai.md)
3. [04: Struktur folder](04-struktur-folder.md)
4. [05: Alur aplikasi](05-alur-aplikasi.md)

Kalau sudah bisa menjalankan aplikasinya dan mau ikut kontribusi:

1. [08: Kontribusi](08-kontribusi.md)
2. [06: Desain dan CSS](06-desain-dan-css.md) atau [07: Data konten, roadmap, proyek, dan Playground](07-data-roadmap.md)
3. [12: Rencana belajar](12-rencana-belajar.md)

Kalau mengurus rilis atau fork CI/CD:

1. [02: Arsitektur monorepo](02-arsitektur-monorepo.md)
2. [09: Deployment & CI/CD](09-deployment.md)
3. [13: Skema database & ERD](13-skema-database.md)

## Daftar isi

| Dokumen | Isi ringkas |
| --- | --- |
| [01: Pengenalan](01-pengenalan.md) | Tujuan proyek, latar belakang monorepo, dan cara kerja tim |
| [02: Arsitektur monorepo](02-arsitektur-monorepo.md) | Cara kerja npm workspaces dan batas antar paket |
| [03: Memulai](03-memulai.md) | Instalasi, perintah npm, dan solusi kendala umum |
| [04: Struktur folder](04-struktur-folder.md) | Peta folder lengkap dan tempat menaruh file baru |
| [05: Alur aplikasi](05-alur-aplikasi.md) | Routing, papan ide/proyek, Playground, carousel, blog, dan kontak |
| [06: Desain dan CSS](06-desain-dan-css.md) | Design token, CSS modular, ikon stack/roadmap, breakpoint, dan aksesibilitas |
| [07: Data konten, roadmap, proyek, dan Playground](07-data-roadmap.md) | Skema konten, artikel, kontak, roadmap, ide/proyek, dan template Playground |
| [08: Kontribusi](08-kontribusi.md) | Alur wajib branch baru, Pull Request, dan review sebelum merge ke `main` |
| [09: Deployment & CI/CD](09-deployment.md) | Setup Cloudflare Workers untuk frontend, backend Golang, PostgreSQL, dan GitHub Actions untuk repo fork maupun utama |
| [10: FAQ](10-faq.md) | Jawaban dari pertanyaan yang paling sering muncul |
| [11: Glosarium](11-glosarium.md) | Istilah teknis yang sering dipakai di repo |
| [12: Rencana belajar](12-rencana-belajar.md) | Latihan empat minggu untuk anggota komunitas |
| [13: Skema database & ERD](13-skema-database.md) | Rencana tabel PostgreSQL, relasi, constraint, dan ERD Mermaid |
| [design/sumber-desain.md](design/sumber-desain.md) | Catatan asal desain dan pemetaan aset dari versi awal |

## Aturan dokumentasi

- Pakai path file yang memang ada di repo.
- Jelaskan alasan keputusan tim, bukan sekadar daftar perintah.
- Kalau perubahan kodemu mengubah cara pakai atau struktur folder, perbarui dokumennya di Pull Request yang sama.
