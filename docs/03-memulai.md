# 03: Memulai Project di Lokal

## Yang perlu disiapkan

- **Node.js 20+**
- **npm 10+**
- **Git**

Pastikan versinya cukup dengan perintah:

```bash
node -v
npm -v
```

## Backend Golang (rencana Fase 2)

> **Catatan:** backend belum ada di repo saat ini. Bagian ini disiapkan agar saat Fase 2 dimulai, semua orang tahu perkakas yang dibutuhkan.

Saat backend mulai dikerjakan, siapkan tambahan:

- **Go 1.22+** (`go version`)
- **PostgreSQL 16+** (lokal lewat Docker/instalasi langsung)
- **MinIO** (opsional, pengganti Cloudflare R2 saat lokal) atau kredensial R2

Perintah yang direncanakan, dijalankan dari root repo:

```bash
cd apps/api
go mod download
go run ./cmd/api
```

Server Go berjalan di `http://localhost:8080`. Jalankan `npm run dev` di terminal terpisah; Vite akan mem-proxy request `/api` ke server Go tersebut. Migrasi database dijalankan dengan tool migrasi yang disepakati tim (misalnya `goose` atau `golang-migrate`) sebelum API dipakai.

## Instalasi awal

Dari folder root repository:

```bash
npm install
```

Perintah ini memasang dependensi untuk semua workspace sekaligus menyambungkan `@ncode/content` dan `@ncode/ui`.

## Menjalankan server development

```bash
npm run dev
```

Setelah Vite siap, buka alamat yang muncul di terminal (biasanya `http://localhost:5173`). Perubahan apa pun di `apps/web`, `packages/content`, atau `packages/ui` akan langsung tampil di browser.

## Daftar perintah yang sering dipakai

| Perintah | Fungsinya |
| --- | --- |
| `npm run dev` | Menjalankan dev server lokal |
| `npm run build` | Mengecek TypeScript lalu membuild output produksi |
| `npm run preview` | Menjalankan hasil build dari `apps/web/dist` di lokal |
| `npm run typecheck` | Mengecek tipe TypeScript saja |
| `npm run check` | Menjalankan `typecheck` + `build` sebelum kamu push atau buka PR |

Selalu jalankan perintah di atas dari **root repo**, bukan dari dalam folder `apps/web`.

## Mencoba latihan pertama

Supaya langsung kebayang alurnya, coba latihan kecil ini (di branch uji coba sendiri):

1. Buka `packages/content/src/site.ts`, ubah teks `site.hero.cta.label`, simpan, dan lihat perubahannya di browser.
2. Buka `apps/web/src/styles/tokens.css`, ubah warna `--blue`, lihat efeknya ke tombol dan link, lalu kembalikan lagi.
3. Buka `/proyek` untuk melihat papan ide dan progres proyek, lalu coba `/playground` untuk mengubah contoh HTML/CSS/JS.
4. Jalankan `npm run check` untuk melihat bagaimana TypeScript dan Vite memeriksa proyek.

## Masalah yang sering kejadian

### `Cannot find module '@ncode/content'`

Biasanya `npm install` belum dijalankan dari root repo setelah struktur workspace berubah. Jalankan `npm install` dari root.

### `npm run build` gagal padahal `npm run dev` jalan

Dev server Vite tidak memblokir error TypeScript. Saat `npm run build` atau `npm run check` berjalan, `tsc --noEmit` memeriksa seluruh tipe lebih dulu. Jalankan `npm run typecheck` dan perbaiki mulai dari error paling atas.

### Gambar atau ikon tidak muncul

- Gambar latar yang dipakai CSS disimpan di `apps/web/src/assets` dan dipanggil pakai path relatif CSS (`url("../assets/...")`).
- Ikon/gambar yang dipakai di komponen `<img>` disimpan di `apps/web/public/assets` dan dipanggil lewat helper `asset("nama-file.png")`.
- Ikon tahap roadmap ada di `apps/web/public/assets/roadmap/`. Beberapa ikon UI/UX dan Android memakai aset asli dari `assets/arsip/`; jangan menggantinya dengan placeholder bentuk sederhana.

### TypeScript protes soal impor tipe

Repo ini memakai `verbatimModuleSyntax`. Kalau yang diimpor hanya tipe/interface, pakai `import type`:

```ts
import type { Roadmap } from "@ncode/content";
```

### Gaya penulisan kode

Saat ini repo belum mengunci ESLint atau Prettier supaya anggota baru tidak langsung pusing oleh setup linter. Cukup ikuti kerapian file di sekitarnya: indentasi 2 spasi dan tanda kutip ganda. Untuk kode Go nanti, wajibkan `gofmt` dan `go vet` sebelum PR.

## Langkah berikutnya

- Kenali peta folder: [04: Struktur folder](04-struktur-folder.md)
- Pahami alur React & routing: [05: Alur aplikasi](05-alur-aplikasi.md)
- Pelajari alur branch & Pull Request: [08: Kontribusi](08-kontribusi.md)
