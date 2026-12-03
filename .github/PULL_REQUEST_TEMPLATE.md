## Ringkasan

Ceritakan singkat apa yang kamu ubah dan kenapa perubahan ini dibutuhkan.

## Jenis perubahan

- [ ] Fitur baru
- [ ] Perbaikan bug
- [ ] Perubahan tampilan
- [ ] Dokumentasi
- [ ] Refactor
- [ ] Backend Go (Fase 2)
- [ ] Konfigurasi atau CI/CD

## Cara menguji

1.
2.
3.

## Screenshot

Kalau menyentuh UI, sertakan screenshot desktop dan mobile (mis. 1366px / 1440px dan 390px).

## Checklist sebelum review

- [ ] Pekerjaan dibuat di branch baru (bukan langsung ke `main`)
- [ ] Sudah menjalankan `npm run check` dan lolos
- [ ] Kalau menyentuh `apps/api`: `gofmt`, `go vet ./...`, dan `go test ./...` lolos
- [ ] Teks baru sudah masuk ke `packages/content`
- [ ] Tampilan dicek di layar laptop/desktop dan mobile
- [ ] Dokumentasi ikut diperbarui jika ada struktur atau alur yang berubah
- [ ] Tidak ada `console.log` atau file sementara yang terbawa
