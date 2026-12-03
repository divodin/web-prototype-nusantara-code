# Sumber Desain

Catatan ini merangkum asal desain website dan pemetaan aset dari versi prototipe statis ke monorepo React, supaya keputusan visual awalnya tidak hilang saat anggota tim berganti.

## Frame sumber

Desain awal dibuat di FigCraft pada frame `overlay roadmap` dengan tiga halaman roadmap:

| Halaman | ID frame |
| --- | --- |
| UI/UX | `60129542312` |
| Web Development | `60129542145` |
| Android Development | `55834575057` |

Struktur tiap halaman roadmap terdiri dari:

- kartu `HOME` (radius 30),
- daftar tahap belajar di sisi utama,
- dua kartu penjelas di sidebar (satu kartu putih, satu kartu biru),
- navigasi pindah roadmap dan footer putih.

Catatan: pada desain awal UI/UX dan Android masing-masing memiliki enam tahap, sedangkan versi prototipe yang dimigrasikan memakai empat tahap yang lebih ringkas. Sumber data aktif sekarang ada di `packages/content/src/roadmaps.ts`.

## Pemetaan aset dari versi statis

| Aset lama | Lokasi sekarang | Kegunaan |
| --- | --- | --- |
| `image 2.png` | `apps/web/src/assets/hero-bg.png` | Latar hero landing page dan roadmap |
| `ytt.png` | `apps/web/src/assets/about-art.png` | Ilustrasi bagian Tentang Kami |
| `Group 5.svg` | `apps/web/public/assets/icon-belajar.svg` | Ikon fitur Belajar |
| `Group 6.svg` | `apps/web/public/assets/icon-kolaborasi.svg` | Ikon fitur Berkolaborasi |
| `layer1.svg` | `apps/web/public/assets/icon-berkembang.svg` | Ikon fitur Berkembang Bersama |
| `ui ux.png` | `apps/web/public/assets/roadmap-uiux.png` | Kartu samping UI/UX |
| `web dev.png` | `apps/web/public/assets/roadmap-web.png` | Kartu samping Web |
| `Android Dev.png` | `apps/web/public/assets/roadmap-android.png` | Kartu samping Android |
| `belajar.png` | `apps/web/public/assets/roadmap-learn.png` | Kartu belajar UI/UX & Web |
| `Ilustrasi Pembelajaran Android Modern.png` | `apps/web/public/assets/roadmap-android-learn.png` | Kartu belajar Android |
| `memory_arrow-right-bold.svg` | diganti komponen | Diganti `ArrowIcon` berbasis `currentColor` di `@ncode/ui` |

Aset desain lain yang tidak dipakai aplikasi disimpan di `assets/arsip` sebagai referensi desain.

## Ikon tahap roadmap

Ikon tahap yang sebelumnya ditulis inline di HTML sudah diekstrak ke:

```text
apps/web/public/assets/roadmap/step-uiux-01.svg ... step-uiux-04.svg
apps/web/public/assets/roadmap/step-web-01.svg  ... step-web-06.svg
apps/web/public/assets/roadmap/step-android-01.svg ... step-android-04.svg
```

Ikon UI/UX dan Android sempat memakai placeholder bentuk sederhana. Sekarang delapan file tersebut sudah diganti dengan aset asli dari `assets/arsip/` agar sesuai desain awal:

| File tujuan | Aset sumber |
| --- | --- |
| `step-uiux-01.svg` | `assets/arsip/Group 3.svg` |
| `step-uiux-02.svg` | `assets/arsip/Group 7.svg` |
| `step-uiux-03.svg` | `assets/arsip/Group 2.svg` |
| `step-uiux-04.svg` | `assets/arsip/Group 4.svg` |
| `step-android-01.svg` | `assets/arsip/Vector 7.svg` |
| `step-android-02.svg` | `assets/arsip/Vector 8.svg` |
| `step-android-03.svg` | `assets/arsip/Vector 5.svg` |
| `step-android-04.svg` | `assets/arsip/Group 9.svg` |

Ikon stack proyek tidak memakai file gambar terpisah. `StackIcon.tsx` merender SVG inline; React/TypeScript/Vite memakai gaya outline, sedangkan Cloudflare Workers, D1, dan R2 memakai oranye brand supaya mudah dibedakan. Ikon D1 dipertahankan dari rencana awal, tetapi database backend sekarang direncanakan PostgreSQL; ikon Go dan PostgreSQL sudah tersedia dengan label `Go` dan `PG`.

## Identitas visual yang dijaga

- Kontras biru-putih dengan dukungan mode terang dan gelap (`tokens.css`) serta aksen kuning hangat `#ffd23f` (`--sun`) sebagai warna sorotan komunitas.
- Skala radius tiga tingkat (`24px` untuk blok utama, `16px` untuk kartu, `12px` untuk tombol, tab, dan kontrol).
- Judul display `Archivo Black` tegak untuk H1 dan H2, serta `Inter` (`400` sampai `800`) secara konsisten untuk subjudul kartu, navigasi bacaan, dan isi teks di seluruh halaman (`Poppins` khusus wordmark logo).
- Ruang napas di kiri-kanan shell halaman (`--page-gutter`), framing awan hero yang proporsional di layar laptop, alas terang `--image-mat` untuk ilustrasi bertepi putih pada mode gelap, serta padding internal pada ikon SVG di section Tentang Kami.
