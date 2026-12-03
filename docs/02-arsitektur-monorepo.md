# 02: Arsitektur Monorepo

## Kenapa pakai monorepo?

Monorepo berarti kita menaruh beberapa paket yang saling berkaitan di satu repository yang sama. Di Nusantara Code ada tiga paket npm, ditambah satu modul Go yang direncanakan untuk Fase 2:

| Paket | Lokasi | Tugas utamanya |
| --- | --- | --- |
| `@ncode/web` | `apps/web` | Aplikasi React yang di-build dan di-deploy ke Cloudflare Workers Static Assets |
| `@ncode/content` | `packages/content` | Data konten, artikel blog, kontak, roadmap, ide/proyek, template Playground, dan tipe TypeScript (bebas React) |
| `@ncode/ui` | `packages/ui` | Komponen UI kecil yang bebas data |
| Backend Go (rencana) | `apps/api` | REST API Golang, PostgreSQL, auth GitHub OAuth, dan media S3-compatible (Go module terpisah) |

Semua paket ini terhubung lewat **npm workspaces** di `package.json` root:

```json
{
  "workspaces": ["apps/*", "packages/*"]
}
```

Begitu kamu menjalankan `npm install` di root repo, npm memasang seluruh dependensi lalu menyambungkan `@ncode/content` dan `@ncode/ui` ke dalam `node_modules` secara lokal.

## Pembagian tugas tiap paket

### `packages/content`

Semua teks, daftar artikel, tautan kontak, tahapan roadmap, data ide/proyek komunitas, dan starter template Playground disimpan di sini. Dengan pemisahan ini:

- tim penulis konten bisa mengubah teks tanpa menyentuh JSX atau CSS,
- struktur data dijaga oleh TypeScript sehingga field yang kelupaan langsung ketahuan,
- ke depannya, kalau website sudah ditambah CMS atau API Golang, sumber data bisa diadaptasi dari satu pintu.

Paket ini murni TypeScript tanpa mengimpor React.

### `packages/ui`

Berisi komponen presentasional kecil yang tidak bergantung pada data website:

- `ArrowIcon`: ikon panah berbasis `currentColor`
- `IconSlot`: pembungkus ikon dengan dukungan rotasi/flip
- `Eyebrow`: label kategori kecil di atas judul
- `SectionTitle`: judul section
- `LineBreaks`: pemecah array teks menjadi baris dengan `<br />`
- `cx`: penggabung nama kelas CSS

### `apps/web`

Di sinilah semuanya dirakit:

- halaman landing, roadmap, detail blog, papan ide/proyek, detail proyek, Playground, dan 404,
- hook untuk carousel tab, active section, reveal animasi, tema, dan meta tab browser,
- CSS modular per section,
- aset gambar dan ikon.

### `apps/api` (rencana Fase 2)

Backend tidak ikut npm workspaces karena ditulis dalam **Golang**. Saat Fase 2 dimulai, folder ini berisi:

- `go.mod` dan `go.sum` untuk dependensi Go,
- `cmd/api/main.go` sebagai entry point server HTTP,
- handler REST untuk proyek, ide, artikel, Playground, auth, dan admin,
- koneksi **PostgreSQL** (misalnya lewat `pgx`) serta migrasi SQL,
- integrasi **S3 SDK** untuk object storage S3-compatible (Cloudflare R2 atau MinIO lokal),
- `Dockerfile` untuk deploy sebagai container.

Frontend memanggil backend lewat HTTP (`fetch`) ke `/api/*`, bukan lewat `import`. Saat development, Vite mem-proxy `/api` ke `http://localhost:8080` tempat `go run ./cmd/api` berjalan.

## Aturan arah impor

Biar tidak muncul dependensi melingkar, arah impornya cuma satu jalur:

```text
apps/web          -> packages/ui
apps/web          -> packages/content
apps/web          -> HTTP /api/*  (backend Go, bukan impor kode)
packages/ui       -> react
packages/content  -> tidak mengimpor paket internal lain
```

Artinya:

- `packages/content` jangan mengimpor `@ncode/ui`.
- `packages/ui` jangan mengimpor `@ncode/content`.
- Hanya `apps/web` yang boleh mengimpor keduanya.

## Kenapa tidak perlu build paket internal terpisah?

`packages/content` dan `packages/ui` mengekspor file `.ts` / `.tsx` sumbernya langsung:

```json
{
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": { ".": "./src/index.ts" }
}
```

Vite dan `tsc` membaca file tersebut secara langsung. Keuntungannya buat tim yang sedang belajar: ubah satu baris di `site.ts`, simpan, dan browser langsung update tanpa perlu menunggu build library terpisah.

## Konfigurasi TypeScript bersama

`tsconfig.base.json` di root menampung aturan dasar untuk semua paket:

- `strict: true`: mencegah bug tipe lolos diam-diam,
- `verbatimModuleSyntax: true`: impor tipe harus ditulis dengan `import type`,
- `noUnusedLocals` dan `noUnusedParameters`: menjaga kode tetap bersih dari variabel menganggur,
- `moduleResolution: "bundler"`: cocok dengan cara kerja Vite.

## Menambah paket baru nanti

Kalau suatu saat tim butuh paket npm baru (misalnya `packages/api-client` sebagai pembungkus `fetch` ke backend Go):

1. Buat folder `packages/nama-paket`.
2. Tambah `package.json` dengan `"private": true` dan `exports` mengarah ke `./src/index.ts`.
3. Tambah `tsconfig.json` yang mengextend `../../tsconfig.base.json`.
4. Tambahkan paket itu ke `dependencies` di `apps/web/package.json`.
5. Jalankan `npm install` dari root untuk memperbarui link workspace.
