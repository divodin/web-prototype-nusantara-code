# 09: Deployment & CI/CD (Frontend Cloudflare + Backend Go)

Website Nusantara Code memakai dua bagian yang di-deploy terpisah:

- **Frontend React** di-build ke `apps/web/dist` lalu dilayani **Cloudflare Workers (Static Assets)** lewat `wrangler.jsonc`.
- **Backend Golang** (rencana Fase 2) berada di `apps/api` dan berjalan sebagai binary/container terpisah, dengan **PostgreSQL** sebagai database dan **object storage S3-compatible** (Cloudflare R2 atau MinIO) untuk media.

Memisahkan keduanya membuat frontend tetap ringan dan murah di edge, sementara backend Go bisa diskalakan, diuji, dan di-deploy sendiri tanpa mengubah hosting statis.

## Arsitektur deploy

| Bagian | Lokasi / teknologi | Cara deploy |
| --- | --- | --- |
| Frontend | `apps/web/dist` + Cloudflare Workers Static Assets | `wrangler deploy` lewat GitHub Actions |
| Backend Go (rencana) | `apps/api` (binary/container) | Build `go build` atau image Docker, lalu jalankan di container host/VPS/PaaS |
| Database (rencana) | PostgreSQL | Layanan terkelola atau instance sendiri; migrasi SQL dari `apps/api/migrations/` |
| Media (rencana) | S3-compatible: Cloudflare R2 atau MinIO | Bucket privat/publik terbatas, diakses Go lewat S3 SDK |
| Auth (rencana) | GitHub OAuth + cookie sesi HMAC | Dikonfigurasi lewat environment backend Go |

## Frontend: Cloudflare Workers Static Assets

Hasil build Vite berada di:

```text
apps/web/dist
```

File `wrangler.jsonc` di root repo mengarahkan Cloudflare Workers ke folder tersebut:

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

Playground juga dilayani sebagai aset statis: seluruh kode pengguna berjalan di iframe sandbox pada browser masing-masing. Backend Go nanti **tidak** menjalankan kode pengguna; backend hanya menyimpan metadata dan snippet bila fitur berbagi `/playground/:id` diaktifkan.

## Backend Go: build dan jalankan (rencana Fase 2)

> **Catatan:** `apps/api` belum ada di repo. Perintah berikut adalah rencana saat backend mulai dikerjakan.

Dari folder `apps/api`:

```bash
go mod download
go vet ./...
go test ./...
go build -o bin/api ./cmd/api
./bin/api
```

Server membaca konfigurasi dari environment, bukan dari file yang di-commit:

| Variabel | Kegunaan |
| --- | --- |
| `PORT` | Port HTTP server Go (default `8080`) |
| `APP_BASE_URL` | URL publik frontend, dipakai untuk redirect OAuth dan validasi `Origin` |
| `DATABASE_URL` | DSN PostgreSQL |
| `SESSION_SECRET` | Kunci HMAC untuk menandatangani cookie sesi |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Kredensial GitHub OAuth App |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` | Konfigurasi object storage S3-compatible |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | Kredensial bucket (R2 atau MinIO) |
| `ALLOWED_ORIGIN` | Origin frontend yang boleh memanggil API bila memakai subdomain |

Langkah deploy backend yang direncanakan:

1. Jalankan migrasi database (`apps/api/migrations/`) dengan tool seperti `goose` atau `golang-migrate`.
2. Build image Docker multi-stage (build Go, lalu runtime image kecil non-root) atau binary statis.
3. Jalankan container dengan environment di atas dan health check ke `/healthz`.
4. Pasang di belakang HTTPS (reverse proxy/load balancer) dan batasi akses admin.

Contoh kerangka `Dockerfile` yang direncanakan:

```dockerfile
FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /out/api ./cmd/api

FROM gcr.io/distroless/static-debian12
COPY --from=build /out/api /api
USER nonroot:nonroot
EXPOSE 8080
ENTRYPOINT ["/api"]
```

## Menghubungkan frontend dan backend

Ada dua pilihan yang direncanakan:

1. **Subdomain `api.<domain>` (paling sederhana):** frontend memanggil `https://api.<domain>/api/...` dengan `credentials: "include"`. Backend mengizinkan origin frontend lewat CORS dan cookie memakai `Domain=.<domain>` agar tetap same-site.
2. **Same-origin `/api/*`:** letakkan reverse proxy (Caddy/Nginx, load balancer, atau Worker proxy tipis) di depan frontend dan backend. Request `/api/*` diteruskan ke Go, sisanya ke aset statis. Cara ini menghindari CORS dan paling ramah untuk cookie `SameSite=Lax`.

Yang **tidak** dipakai lagi: menjalankan API/CMS sebagai Worker dengan binding D1. Backend adalah proses Go terpisah dengan PostgreSQL.

## Development lokal

Jalankan dua proses di terminal berbeda:

```bash
# terminal 1 — frontend
npm run dev

# terminal 2 — backend Go (setelah apps/api ada)
cd apps/api
go run ./cmd/api
```

Vite mem-proxy `/api` ke `http://localhost:8080`, jadi frontend cukup memanggil `/api/...` tanpa mengubah kode saat pindah ke produksi. Untuk media lokal, jalankan MinIO dan arahkan `S3_ENDPOINT` ke instance tersebut.

## Kenapa pakai CI/CD di repo fork?

Kalau kamu mengerjakan proyek ini lewat **repo hasil fork** karena tidak punya akses langsung menghubungkan dashboard Cloudflare ke repository aslinya, **GitHub Actions CI/CD** menyelesaikan masalah itu dengan rapi:

1. **Pull Request (`ci.yml`)**: setiap PR yang masuk ke `main` otomatis menjalankan `npm ci` dan `npm run check` (`tsc --noEmit` + `vite build`). Setelah backend Go ada, CI juga menjalankan `go vet ./...` dan `go test ./...` di `apps/api`. Tahap ini tidak butuh token Cloudflare atau secret produksi, jadi kontributor eksternal pun PR-nya tetap tervalidasi.
2. **Merge / Push ke `main` (`deploy.yml`)**: begitu PR direview dan di-merge ke `main` pada repo fork milikmu, workflow otomatis mem-build `apps/web/dist` lalu men-deploy-nya ke akun Cloudflare milikmu memakai `wrangler`.

Deploy backend Go direncanakan sebagai workflow terpisah (misalnya `deploy-api.yml`) karena target hosting-nya berbeda dari frontend.

## Cara setup Secrets di GitHub (sekali saja)

### Frontend Cloudflare

Agar `.github/workflows/deploy.yml` bisa men-deploy ke akun Cloudflare-mu:

1. Buka dashboard Cloudflare -> **My Profile -> API Tokens -> Create Token**.
2. Gunakan template **Edit Cloudflare Workers** (pastikan punya izin `Workers Scripts: Edit` untuk akun yang dituju).
3. Salin **Account ID** dari sidebar halaman Workers & Pages di dashboard Cloudflare.
4. Di repo GitHub fork milikmu, masuk ke **Settings -> Secrets and variables -> Actions -> New repository secret**, lalu tambahkan dua secret ini:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
5. (Opsional) Jika nama Worker di akun Cloudflare-mu berbeda, ubah nilai `"name"` di `wrangler.jsonc` melalui branch/PR.

### Backend Go (rencana)

Simpan secret backend di **GitHub Actions Secrets** dan di secret manager host produksi (bukan di repo):

- `DATABASE_URL`
- `SESSION_SECRET`
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`

Catatan keamanan: jika seseorang mem-fork repo ini dan belum mengisi secret frontend, workflow `deploy.yml` akan melewati langkah deploy dengan pesan pemberitahuan sehingga build pada fork baru tidak langsung merah.

## Deploy manual dari komputer lokal (opsional)

Frontend:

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

Backend Go (setelah `apps/api` ada):

```bash
cd apps/api
go build -o bin/api ./cmd/api
DATABASE_URL="postgres://..." SESSION_SECRET="..." ./bin/api
```

## Checklist rilis

- [ ] `npm run check` lolos di PR sebelum merge ke `main`.
- [ ] Secret `CLOUDFLARE_API_TOKEN` dan `CLOUDFLARE_ACCOUNT_ID` terpasang di repo fork yang men-deploy frontend.
- [ ] Rute `/`, `/roadmap/uiux`, `/blog/mulai-dari-proyek-kecil`, `/proyek`, `/proyek/website-nusantara-code`, `/playground`, dan URL acak (404) tetap aman saat di-refresh langsung.
- [ ] Preview Playground tetap berjalan setelah build produksi (iframe sandbox tidak diblokir header hosting).
- [ ] Gambar, ikon, dan tampilan dicek di layar laptop (`1366px`) dan mobile (`390px`).
- [ ] (Saat backend aktif) `go vet ./...` dan `go test ./...` lolos, migrasi PostgreSQL sudah dijalankan, dan `/healthz` merespons sehat.
- [ ] (Saat backend aktif) Secret backend hanya ada di environment/secret manager, tidak pernah masuk repo.
