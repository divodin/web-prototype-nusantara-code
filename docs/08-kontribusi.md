# 08: Panduan Kontribusi

Dokumen ini adalah kesepakatan kerja kita bersama di komunitas Nusantara Code. Tujuannya sederhana: supaya perubahan sekecil apa pun gampang direview, tidak saling menimpa, dan branch `main` selalu dalam kondisi aman untuk di-deploy.

## Aturan utama: wajib branch baru dan review sebelum merge

**Jangan pernah commit atau push langsung ke `main`.**

Setiap perubahan (baik menambah roadmap, memperbaiki CSS, maupun merapikan dokumentasi) harus lewat alur:

1. Buat branch baru dari `main`.
2. Kerjakan dan uji perubahanmu di branch tersebut.
3. Buka **Pull Request (PR)** ke `main`.
4. Tunggu proses **review** dari anggota/pengurus lain sebelum di-merge ke `main`.

## Sebelum mulai ngoding

1. Jalankan project di laptopmu sesuai panduan [03: Memulai](03-memulai.md).
2. Cek [04: Struktur folder](04-struktur-folder.md) supaya tahu file mana yang perlu disentuh.
3. Ambil satu pekerjaan yang fokus. Satu PR sebaiknya menyelesaikan satu hal saja.
4. Kalau perubahanmu cukup besar, diskusikan dulu lewat Issue supaya tidak kerja dua kali.

## Alur Git langkah demi langkah

### 1. Kalau kamu bekerja dari repo fork

Pastikan repo forkmu selalu sinkron dengan repo utama (`upstream`), lalu perbarui `main`:

```bash
git switch main
git pull
```

### 2. Buat branch baru

Pakai awalan nama branch yang jelas menggambarkan isinya:

| Awalan | Dipakai untuk | Contoh |
| --- | --- | --- |
| `feat/` | Fitur atau halaman baru | `feat/roadmap-data-science` |
| `fix/` | Perbaikan bug atau tampilan | `fix/hero-padding-laptop` |
| `docs/` | Pembaruan dokumentasi | `docs/panduan-deployment` |
| `refactor/` | Merapikan kode tanpa mengubah hasil | `refactor/pecah-css-section` |
| `chore/` | Konfigurasi, CI/CD, dependensi | `chore/setup-deploy` |

Contoh membuat branch:

```bash
git switch -c feat/roadmap-data-science
```

### 3. Kerjakan dan cek sebelum commit

Jalankan `npm run dev` sambil bekerja. Sebelum membuat commit, wajib jalankan:

```bash
npm run check
```

Kalau masih ada error TypeScript atau build, bereskan dulu sebelum di-commit.

Kalau perubahanmu menyentuh backend Golang (setelah Fase 2 dimulai), jalankan juga dari `apps/api`:

```bash
gofmt -w .
go vet ./...
go test ./...
```

### 4. Format pesan commit

Gunakan format singkat yang langsung menjelaskan hasilnya:

```text
jenis(area): ringkasan singkat
```

Contoh:

```text
feat(content): tambah artikel panduan proyek pertama
fix(hero): beri jarak horizontal di layar laptop
docs(deploy): jelaskan alur github actions untuk frontend dan backend go
```

### 5. Push dan buka Pull Request ke `main`

```bash
git push -u origin feat/roadmap-data-science
```

Buka Pull Request dari branch barumu menuju `main` (baik di repo yang sama maupun dari forkmu). GitHub Actions (`.github/workflows/ci.yml`) akan otomatis menjalankan `npm run check` pada PR tersebut. Setelah backend Go ada, CI juga menjalankan `go vet` dan `go test` di `apps/api`.

## Mengisi deskripsi Pull Request

Supaya reviewer cepat paham konteksnya, isi template PR dengan jelas:

1. **Apa yang berubah**: ringkasan 2–3 kalimat.
2. **Kenapa perlu diubah**: masalah apa yang diselesaikan.
3. **Cara menguji**: langkah klik atau rute yang harus dibuka reviewer.
4. **Screenshot**: wajib disertakan kalau mengubah tampilan (desktop/laptop dan mobile).

## Proses review

Reviewer membaca kode sekaligus mencoba aplikasinya jika perlu. Hal yang biasanya dicek:

- perubahan sesuai tujuan PR dan tidak melebar ke mana-mana,
- file diletakkan di tempat yang semestinya (konten di `packages/content`, komponen umum di `packages/ui`, styling di file CSS section yang tepat, kode backend di `apps/api`),
- tampilan aman di desktop, laptop (`1366px`), dan mobile (`390px`/`320px` bila menyentuh navigasi),
- data ide/proyek tetap jujur: `progress`, `missingFeatures`, dan `stage` sesuai kondisi sebenarnya,
- perubahan Playground tidak membuka akses ke sesi aplikasi (iframe tetap `sandbox` tanpa `allow-same-origin`),
- kalau menyentuh backend Go: query PostgreSQL memakai parameter binding, sesi tetap `HttpOnly`, dan `go vet`/`go test` hijau,
- pengecekan `npm run check` di CI hijau.

Saat memberi atau menerima masukan:

- Bedakan mana masukan yang **wajib** diperbaiki sebelum merge dan mana yang sekadar **saran**.
- Jelaskan alasannya dengan ramah; kalau ada perbedaan pendapat, diskusikan pertimbangan teknisnya secara terbuka di PR.
- Perbaikan hasil review dikerjakan di branch yang sama lalu di-push ulang.

## Standar kode singkat

- **TypeScript:** hindari `any` (pakai `unknown` lalu persempit), pakai `import type` untuk impor tipe, dan bersihkan variabel yang tidak dipakai.
- **React:** satu komponen satu tanggung jawab, hook selalu di level teratas komponen, pakai `key` yang stabil (bukan indeks array).
- **CSS:** manfaatkan variabel di `tokens.css`, ikuti pola BEM, hindari `!important`, dan tulis style di file area yang sesuai.
- **Konten:** pisahkan semua teks di `packages/content`, jangan campur JSX ke dalam data konten.
- **Go (backend, Fase 2):** jalankan `gofmt`, gunakan `context.Context` pada handler/database, tangani error secara eksplisit, dan jangan menaruh secret di kode atau `go.mod`.

## Definisi selesai (Definition of Done)

Sebuah pekerjaan siap di-merge ke `main` kalau:

- [ ] Dikerjakan di branch baru (bukan langsung ke `main`).
- [ ] `npm run check` lolos secara lokal dan di CI Pull Request.
- [ ] Kalau menyentuh backend Go: `gofmt`, `go vet ./...`, dan `go test ./...` lolos di `apps/api`.
- [ ] Tampilan sudah dicek di laptop/desktop dan mobile jika menyentuh UI.
- [ ] Tidak ada `console.log` atau file sementara yang ikut ter-commit.
- [ ] Dokumentasi diperbarui jika struktur, data, rute, atau cara pakai ikut berubah.
- [ ] `progress`, `missingFeatures`, dan stage ide/proyek konsisten dengan fitur yang benar-benar sudah ada.
- [ ] Sudah direview dan disetujui sebelum merge ke `main`.
