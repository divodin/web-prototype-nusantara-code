# 09: Deployment & CI/CD (Cloudflare Workers)

Website Nusantara Code di-deploy ke **Cloudflare Workers (Static Assets)** menggunakan konfigurasi di `wrangler.jsonc` dan otomasi GitHub Actions di `.github/workflows/`.

Pilihan Cloudflare Workers ini sengaja diambil supaya nanti saat komunitas siap menambahkan backend API atau CMS (misalnya Worker API + D1/R2/KV), semuanya bisa berjalan di Worker yang sama tanpa harus pindah layanan hosting.

## Yang di-build dan di-deploy

Hasil build Vite berada di:

```text
apps/web/dist
```

File `wrangler.jsonc` di root repo sudah mengarahkan Cloudflare Workers ke folder tersebut:

```jsonc
{
  "name": "nusantara-code",
  "compatibility_date": "2026-11-01",
  "assets": {
    "directory": "./apps/web/dist",
    "not_found_handling": "single-page-application"
  }
}
```

Pengaturan `"not_found_handling": "single-page-application"` membuat semua rute React Router (seperti `/roadmap/uiux`, `/blog/mulai-dari-proyek-kecil`, `/proyek/website-nusantara-code`, atau `/playground`) otomatis menyajikan `index.html` saat di-refresh atau dibuka langsung, tanpa error 404.

Playground juga dilayani sebagai aset statis: seluruh kode pengguna berjalan di iframe sandbox pada browser masing-masing, jadi tidak perlu Worker API atau database tambahan untuk versi awal ini.

## Kenapa pakai CI/CD di repo fork?

Kalau kamu mengerjakan proyek ini lewat **repo hasil fork** karena tidak punya akses langsung menghubungkan dashboard Cloudflare ke repository aslinya, **GitHub Actions CI/CD** menyelesaikan masalah itu dengan rapi:

1. **Pull Request (`ci.yml`)**: setiap PR yang masuk ke `main` otomatis menjalankan `npm ci` dan `npm run check` (`tsc --noEmit` + `vite build`). Tidak butuh token Cloudflare apa pun, jadi kontributor eksternal pun PR-nya tetap tervalidasi.
2. **Merge / Push ke `main` (`deploy.yml`)**: begitu PR direview dan di-merge ke `main` pada repo fork milikmu, workflow otomatis mem-build `apps/web/dist` lalu men-deploy-nya ke akun Cloudflare milikmu memakai `wrangler`.

Artinya kamu tetap bisa menjaga alur kontribusi lewat branch baru dan PR, sementara proses deploy ke Cloudflare Workers berjalan otomatis dari repo forkmu sendiri.

## Cara setup Secrets di GitHub (sekali saja)

Agar `.github/workflows/deploy.yml` bisa men-deploy ke akun Cloudflare-mu:

1. Buka dashboard Cloudflare -> **My Profile -> API Tokens -> Create Token**.
2. Gunakan template **Edit Cloudflare Workers** (pastikan punya izin `Workers Scripts: Edit` untuk akun yang dituju).
3. Salin **Account ID** dari sidebar halaman Workers & Pages di dashboard Cloudflare.
4. Di repo GitHub fork milikmu, masuk ke **Settings -> Secrets and variables -> Actions -> New repository secret**, lalu tambahkan dua secret ini:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
5. (Opsional) Jika nama Worker di akun Cloudflare-mu berbeda, ubah nilai `"name"` di `wrangler.jsonc` melalui branch/PR.

Catatan keamanan: jika seseorang mem-fork repo ini dan belum mengisi kedua secret tersebut, workflow `deploy.yml` akan melewati langkah deploy dengan pesan pemberitahuan sehingga build pada fork baru tidak langsung merah.

## Deploy manual dari komputer lokal (opsional)

Kalau sewaktu-waktu perlu uji deploy manual dari laptop:

```bash
npm run check
npx wrangler login
npx wrangler deploy
```

Untuk sekadar mengecek hasil build produksi secara lokal tanpa deploy:

```bash
npm run check
npm run preview
```

## Rencana pengembangan CMS di Cloudflare Workers nanti

Saat nanti tim siap menambahkan CMS atau form kontak yang tersimpan ke database:

1. Tambahkan entry point Worker (mis. `apps/api/src/index.ts` atau `src/worker.ts`) dan pasang `"main"` di `wrangler.jsonc`.
2. Tambahkan `"run_worker_first": ["/api/*"]` di blok `"assets"` supaya request ke `/api/*` ditangani script Worker lebih dulu, sementara halaman React dan aset statis tetap dilayani langsung oleh Static Assets.
3. Hubungkan binding Cloudflare seperti **D1** (database SQLite), **R2** (storage gambar), atau **KV**, lalu hubungkan bagian Blog/Roadmap/Contact di `@ncode/content` atau `apps/web` ke endpoint API tersebut.

## Checklist rilis

- [ ] `npm run check` lolos di PR sebelum merge ke `main`.
- [ ] Secret `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID` terpasang di repo fork yang men-deploy.
- [ ] Rute `/`, `/roadmap/uiux`, `/blog/mulai-dari-proyek-kecil`, `/proyek`, `/proyek/website-nusantara-code`, `/playground`, dan URL acak (404) tetap aman saat di-refresh langsung.
- [ ] Preview Playground tetap berjalan setelah build produksi (iframe sandbox tidak diblokir header hosting).
- [ ] Gambar, ikon, dan tampilan dicek di layar laptop (`1366px`) dan mobile (`390px`).
