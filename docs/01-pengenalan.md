# 01: Pengenalan

## Apa yang kita bangun di sini?

Nusantara Code adalah website komunitas belajar teknologi. Lewat web ini, teman-teman bisa lihat jalur belajar (roadmap) yang sesuai minat, membaca catatan komunitas, lalu ikut terlibat di proyek bareng.

Secara garis besar ada lima kelompok halaman:

1. **Landing page (`/`)**: halaman utama berisi hero, carousel kegiatan, perkenalan komunitas, daftar roadmap, catatan blog, dan bagian kontak.
2. **Halaman roadmap (`/roadmap/:slug`)**: detail langkah belajar untuk UI/UX Design, Web Development, dan Android Development.
3. **Halaman catatan blog (`/blog/:slug`)**: bacaan ringkas seputar cara mulai proyek, alur kolaborasi Git, dan cara memilih roadmap.
4. **Papan ide dan daftar proyek (`/proyek`, `/proyek/:slug`)**: etalase proyek komunitas, progres pengerjaan, fitur yang belum tersedia, serta ide yang masih mencari tim atau sedang dibangun.
5. **Playground (`/playground`)**: mini IDE di browser dengan Monaco Editor, explorer multi-file, TypeScript/React (`esbuild-wasm`), terminal dependency (`localStorage`), preview sandbox, panel console/problems, dan ekspor/impor JSON, supaya anggota bisa langsung mencoba tanpa instalasi lokal.

Alamat yang tidak dikenal diarahkan ke halaman 404.

## Kenapa dibuat sebagai monorepo React?

Versi prototipe awal website ini memakai HTML, CSS, dan JavaScript statis. Cara itu cepat di awal, tapi mulai terasa repot begitu halamannya bertambah:

- header dan footer harus disalin ulang ke tiap file HTML,
- teks tersebar di berbagai file,
- perubahan kecil di satu tempat rawan bikin halaman lain berantakan.

Dengan pindah ke monorepo React, **data konten**, **komponen bersama**, dan **aplikasi web** dipisah ke foldernya masing-masing tapi tetap ada di satu repository. Jadi belajar struktur tim terasa nyata tanpa harus mengelola banyak repo terpisah.

## Yang bisa dipelajari anggota komunitas

Repo ini sengaja dirapikan seperti proyek tim kecil supaya siapa pun yang bergabung bisa terbiasa dengan:

- membaca struktur folder sebelum langsung ngoding,
- memisahkan data (`packages/content`) dari komponen UI (`apps/web`),
- membuat komponen yang bersih dan mudah dipakai ulang,
- membiasakan alur **branch baru -> Pull Request -> review -> merge ke `main`**,
- merawat dokumentasi seiring perubahan kode.

## Prinsip kerja tim

1. **Semua copy dan data ada di `packages/content`.** Komponen cukup menerima dan menampilkan data.
2. **Komponen tetap ramping.** Satu komponen mengurus satu bagian tampilan saja.
3. **CSS dipecah per area.** Token warna ada di `tokens.css`, sedangkan tiap section punya file CSS sendiri supaya gampang dirawat.
4. **Satu PR, satu fokus.** Perubahan kecil jauh lebih cepat direview dibanding satu PR raksasa yang mencampur banyak hal.

## Peta singkat repository

```text
apps/web           aplikasi React utama yang dilihat pengunjung
packages/content   data teks, artikel blog, kontak, roadmap, ide/proyek, dan template Playground
packages/ui        komponen kecil: ArrowIcon, IconSlot, Eyebrow, SectionTitle
docs               panduan kerja dan catatan teknis tim
assets/arsip       arsip aset desain lama yang tidak dibundel ke aplikasi
```

## Istilah yang sering kamu temui

| Istilah | Arti singkat |
| --- | --- |
| Workspace | Paket di dalam satu repo yang dikelola bareng lewat npm |
| Paket | Folder dengan `package.json` sendiri, misalnya `@ncode/content` |
| Komponen | Fungsi React yang merender potongan tampilan |
| Hook | Fungsi React berawalan `use` untuk mengelola state atau efek |
| Route | Pemetaan alamat URL ke halaman |
| Design token | Variabel CSS untuk warna, font, radius, dan bayangan |
| SPA | Single Page Application, perpindahan halaman berjalan mulus tanpa reload penuh |

## Lanjut baca ke mana?

Buka [03: Memulai](03-memulai.md) untuk menjalankan project di laptopmu, lalu cek [04: Struktur folder](04-struktur-folder.md) sebelum mulai mengedit file.
