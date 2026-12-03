# 06: Desain dan CSS

## Prinsip styling

1. **Token semantik dulu, nilai langsung belakangan.** Warna terang/gelap, font, gutter halaman, radius tiga tingkat, dan bayangan utama didefinisikan di `tokens.css` agar mode terang (`:root`) dan mode gelap (`[data-theme="dark"]`) sinkron di seluruh rute.
2. **Satu file untuk satu area.** Tiap bagian punya CSS masing-masing supaya file tidak membengkak dan gampang diedit tanpa takut merusak section lain.
3. **Nama kelas mengikuti struktur (BEM sederhana).** Contohnya `.service__title` atau `.contact__topic`.
4. **Tampilan desktop terjaga, laptop & mobile tetap lega.** Ukuran tinggi dan spacing memakai `clamp()` serta `min()` supaya di layar laptop (`1366x768`) maupun ponsel (`390x844`) konten tidak menempel ke tepi atau terlihat terlalu zoom.

## Urutan pemuatan CSS

`apps/web/src/main.tsx` memuat stylesheet dengan urutan berikut:

```text
tokens.css
header.css
hero.css
discover.css
about.css
services.css
blog.css
contact.css
footer.css
reveal.css
roadmap.css
blog-detail.css
projects.css
```

Taruh CSS baru di file area yang sesuai (atau buat file baru dan impor di `main.tsx`), jangan mengimpor CSS acak dari dalam file komponen. Khusus `playground.css` (yang memecah gaya mini IDE ke `apps/web/src/styles/playground/`), file tersebut diimpor oleh `PlaygroundPage.tsx` agar ikut ter-code-split bersama `React.lazy`.

## Tipografi, radius, dan aksen hangat

- **Hierarki font**: `Archivo Black` tegak (`font-weight: 400`, tanpa miring buatan) hanya untuk judul utama hero dan section (`H1` dan `H2`); `Inter` (`font-weight: 400..800`) untuk seluruh judul kartu, navigasi bacaan, dan isi teks di halaman beranda, roadmap, maupun artikel; `Poppins` khusus untuk wordmark logo `.site-logo` dan `.site-footer__brand`.
- **Skala radius terukur**: `--radius-block: 24px` untuk blok utama (`hero`, `discover`, `services`, `contact`, `rm-hero`), `--radius-card: 16px` untuk kartu (`.approach`, `.post-featured`, `.rm-step`, `.rm-card`, `.article-body`), dan `--radius-control: 12px` untuk tombol, tab, pill topik, switcher, dan input/toggle tema.
- **Aksen hangat (`--sun`)**: kuning hangat `#ffd23f` (`--sun-ink: #102c58`) dipakai sebagai sorotan interaktif berenergi komunitas (tombol aksi `.approach__cta`, tab aktif `.discover__tab`, chip terpilih `.contact__topic.is-selected`, penanda halaman aktif `.site-nav a.is-active`).

## Tema terang dan gelap (`useTheme`)

`apps/web/src/hooks/useTheme.ts` membaca preferensi dari `localStorage` (`ncode-theme`) dengan fallback ke `prefers-color-scheme`, menuliskan `data-theme="light" | "dark"` pada `<html>`, dan memperbarui `<meta name="theme-color">`. Tombol toggle berada di header (`SiteHeader.tsx`).

| Token | Mode Terang | Mode Gelap (`[data-theme="dark"]`) | Kegunaan |
| --- | --- | --- | --- |
| `--bg-page` | `#ffffff` | `#0b1526` | Latar utama dokumen & footer |
| `--bg-card` | `#ffffff` | `#152642` | Kartu artikel, langkah roadmap, tombol netral |
| `--bg-surface` | `#f2f7ff` | `#122138` | Blok `.discover`, `.services`, `.contact`, dan latar subhalaman |
| `--bg-surface-alt` | `#e6f0ff` | `#182c4d` | Preview tab `.discover`, sorotan artikel utama |
| `--bg-error` | `#fef3f2` | `#2d1518` | Latar status validasi error kontak |
| `--ink` | `#102c58` | `#f1f5fb` | Teks judul & isi utama |
| `--ink-muted` | `#526685` | `#b5c6e0` | Teks deskripsi & metadata sekunder |
| `--ink-error` | `#b42318` | `#fca5a5` | Teks validasi error kontak |
| `--accent-text` | `#0657d6` | `#7cb3ff` | Teks & tautan aksen biru pada permukaan kartu/blok |
| `--border-line` | `#d7e3f4` | `#294168` | Garis pemisah daftar & kartu |
| `--border-control` | `#6f88ad` | `#7d9bc9` | Border kontrol interaktif (>= 3:1 terhadap kartu/blok) |
| `--focus-ring` | `#0657d6` | `#ffd23f` | Garis `:focus-visible` `3px` di luar blok biru |
| `--image-mat` | `transparent` | `#f2f7ff` | Alas terang di belakang ilustrasi PNG bertepi putih |
| `--blue` | `#0866f5` | `#0866f5` | Warna brand utama (teks di atasnya tetap `--white` `#ffffff`) |

## Animasi in/out yang terarah

- Scroll reveal (`reveal.css` + `useRevealInOut.ts`) dibedakan per section agar tidak seragam: blok `Tentang Kami` menggeser ilustrasi secara horizontal (`translateX(-18px)`), blok `Roadmap` menggeser daftar track dari kanan (`translateX(14px)`) dengan jeda berurutan, dan blok `Artikel` memberi penekanan halus pada panduan utama. Footer tidak dianimasikan agar tetap membumi.
- Perpindahan tab di `#discover` dan pesan validasi di `#contact` memakai transisi keluar-masuk singkat, dan seluruh animasi otomatis dinonaktifkan saat `prefers-reduced-motion: reduce`.

## Breakpoint responsif

Setiap file CSS mengatur breakpoint-nya sendiri di bagian bawah file agar perubahan lokal tidak bocor ke halaman lain:

- **`1440px+`**: lebar penuh `.page` mencapai `1440px` dengan margin luar simetris.
- **`~960px` sampai `1439px` (laptop & tablet landscape)**: `--page-gutter` memberi ruang kiri-kanan yang jelas; tinggi hero menyesuaikan viewport (`calc(100svh - 56px)`) sehingga awan kanan-kiri dan tombol CTA tetap terlihat utuh; `.about` tetap dibatasi `min(1280px, 100%)`.
- **`<= 1120px` (tablet)**: sidebar roadmap turun ke bawah daftar tahap; `.services__grid` menjadi 1 kolom di `<= 1080px`; `.blog__layout` berubah menjadi 1 kolom di `<= 1040px`.
- **`<= 900px` / `<= 720px` (mobile)**: seluruh grid menyusun 1 kolom, header bertumpuk rapi dengan kontrol tema tetap mudah dijangkau, padding mengecil ke skala mobile.
- **`<= 520px` (ponsel sempit)**: enam item navigasi utama disusun sebagai grid **3×2** yang seimbang, bukan satu baris panjang yang pecah ke baris berikutnya. Pola ini mencegah label terpotong dan menjaga target sentuh tetap lega di lebar `320px`–`390px`.

## Ukuran ikon dan aset

- Ikon SVG pada bagian Tentang Komunitas (`.about__icon`) memakai kotak `40x40px` dengan `padding: 9px` supaya bentuk SVG di dalamnya punya ruang napas dan tidak menempel ke sudut kotak.
- Gambar latar CSS berada di `apps/web/src/assets`, sedangkan ikon dan ilustrasi komponen `<img>` berada di `apps/web/public/assets` dan diakses lewat `asset()`.
- Ikon tahap roadmap memakai kotak `64x64px` dengan `object-fit: contain`. Ikon UI/UX dan Android memakai aset asli dari `assets/arsip/`, jadi bentuknya harus tetap dikenali saat diperkecil dan tidak diganti dengan placeholder.
- Ikon stack proyek memakai tile `40x40px` dengan ikon SVG `20x20px` di dalamnya (`.stack-icons`). React, TypeScript, Vite, dan CodeMirror mengikuti warna teks aksen, sedangkan Cloudflare Workers, D1, dan R2 memakai oranye brand `#F38020`/`#FBA94C` agar ketiganya langsung terbedakan. Ikon **Go** dan **PostgreSQL** memakai warna teks aksen dengan label singkat `Go` dan `PG` agar tetap terbaca di mode terang/gelap.

## Status, progres, dan badge

- Badge stage ide memakai `.status-badge--stage-*`. Stage `dibangun` diberi latar biru penuh dengan teks putih, sedangkan `usulan`/`cari-tim` memakai latar permukaan dan border aksen.
- Progress bar memakai `.progress-track` + `.progress-track__fill` dengan `role="progressbar"` dan `aria-valuenow`. Warna isian mengikuti `--blue`, sedangkan track memakai `--bg-surface-alt` agar tetap terbaca di mode terang maupun gelap.
- Angka progres harus berasal dari data nyata di `@ncode/content`; jangan menaikkan persentase tanpa menambah atau menyelesaikan fitur yang sesuai.

## Aksesibilitas yang dijaga

- Pairing warna teks penting diperiksa terhadap standar kontras WCAG AA (`>= 4.5:1` untuk teks normal, `>= 3:1` untuk komponen non-teks/border kontrol).
- Elemen interaktif (tautan navigasi, tombol tema, CTA hero, tab jalur belajar, pilihan topik kontak, dan navigasi subhalaman) memiliki target sentuh minimal `44px`.
- Semua kontrol dapat diakses lewat keyboard (`Tab`, `Enter`, `Space`, dan panah kiri/kanan pada daftar tab) dengan indikator `:focus-visible` yang kontras (putih di atas latar biru, `--focus-ring` di atas latar halaman terang/gelap).

## Checklist sebelum membuka PR tampilan

- [ ] Pakai token semantik di `tokens.css` (jangan hardcode hex baru tanpa alasan).
- [ ] Uji mode terang dan mode gelap di lebar layar `1440x900`, `1366x768`, `1024x768`, dan `390x844` serta zoom `200%`.
- [ ] Pastikan tidak ada scroll horizontal dan tidak ada teks atau ikon yang terpotong.
- [ ] Cek badge stage, progress bar, dan ikon stack di `/proyek` pada mode terang/gelap serta lebar `390px`.
- [ ] Cek preview Playground tetap berjalan di iframe sandbox dan panel console tidak menyebabkan overflow.
- [ ] Pastikan fokus keyboard terlihat di beranda maupun subhalaman, dan `npm run check` lolos.
