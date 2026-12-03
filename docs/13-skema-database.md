# 13: Skema Database & ERD (Rencana Fase 2)

Dokumen ini menjelaskan rencana skema **PostgreSQL** untuk backend **Golang** di `apps/api`. Skema ini belum diimplementasikan; sumber data Fase 1 masih berupa file TypeScript di `packages/content`.

Skema ini dipakai oleh endpoint `/api/*`, panel admin `/admin`, dan fitur berbagi snippet `/playground/:id`. File biner (gambar/screenshot) **tidak** disimpan di PostgreSQL, melainkan di object storage **S3-compatible** (Cloudflare R2 atau MinIO).

## Prinsip desain

- **PostgreSQL 16+** sebagai database utama.
- Primary key memakai `uuid` dengan default `gen_random_uuid()`.
- Waktu memakai `timestamptz` (bukan timestamp tanpa zona waktu).
- Data berbentuk daftar/objek (mis. `stack`, `sections`, `files`) disimpan sebagai `jsonb`.
- Semua query memakai placeholder parameter (`$1`, `$2`, ...) lewat driver seperti `pgx`; penggabungan string SQL dilarang.
- Migrasi SQL disimpan di `apps/api/migrations/` dan tidak boleh diubah setelah diterapkan ke produksi.
- Konten baru dari anggota berstatus `pending` sampai disetujui maintainer.
- Media disimpan di bucket S3-compatible; database hanya menyimpan key objek.

## ERD

```mermaid
erDiagram
    IDEAS {
        uuid id PK
        text slug UK
        text title
        text problem
        text proposed_solution
        text stage
        smallint progress
        jsonb needed_roles
        jsonb suggested_stack
        text proposer_name
        text proposer_github
        text discussion_url
        text preview_url
        text moderation_status
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECTS {
        uuid id PK
        text slug UK
        text title
        text summary
        jsonb description
        text status
        smallint progress
        jsonb missing_features
        jsonb stack
        text repo_url
        text demo_url
        text cover_image_key FK
        text origin_idea_slug FK
        boolean published
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECT_CONTRIBUTORS {
        uuid id PK
        uuid project_id FK
        text name
        text role
        text github_handle
    }

    MEDIA_ASSETS {
        text object_key PK
        text original_name
        text mime_type
        bigint size_bytes
        text uploaded_by
        timestamptz created_at
    }

    ARTICLES {
        uuid id PK
        text slug UK
        text eyebrow
        text title
        text description
        text read_time
        boolean featured
        jsonb sections
        boolean published
        timestamptz created_at
        timestamptz updated_at
    }

    PLAYGROUNDS {
        uuid id PK
        text slug UK
        text title
        text roadmap_step_slug
        jsonb files
        text author_github
        timestamptz created_at
        timestamptz updated_at
    }

    SITE_SETTINGS {
        text key PK
        jsonb value
        timestamptz updated_at
    }

    MAINTAINERS {
        text github_handle PK
        timestamptz added_at
    }

    IDEAS ||--o| PROJECTS : "origin_idea_slug"
    PROJECTS ||--o{ PROJECT_CONTRIBUTORS : "memiliki"
    MEDIA_ASSETS ||--o{ PROJECTS : "cover_image_key"
```

## Ringkasan tabel

| Tabel | Isi | Relasi utama |
| --- | --- | --- |
| `ideas` | Ide komunitas, stage, peran yang dicari, dan status moderasi | Dirujuk `projects.origin_idea_slug` |
| `projects` | Proyek berjalan/selesai, stack, progres, repo, demo, dan sampul | Memiliki banyak `project_contributors`; merujuk `ideas` dan `media_assets` |
| `project_contributors` | Anggota yang mengerjakan proyek beserta perannya | `project_id` -> `projects.id` |
| `articles` | Catatan blog komunitas | Berdiri sendiri |
| `playgrounds` | Snippet Playground untuk tautan `/playground/:id` | Berdiri sendiri |
| `site_settings` | Pengaturan dinamis seperti `contact_channel_url` | Berdiri sendiri |
| `maintainers` | Daftar username GitHub yang boleh mengakses `/admin` | Berdiri sendiri |
| `media_assets` | Metadata file di object storage S3-compatible | Dirujuk `projects.cover_image_key` |

## Detail kolom

### `ideas`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `slug` | `text` | Unik, `not null`, pola `^[a-z0-9-]+$` |
| `title` | `text` | `not null`, maks 160 karakter |
| `problem` | `text` | `not null` |
| `proposed_solution` | `text` | `not null` |
| `stage` | `text` | `not null`, check `usulan`, `cari-tim`, `dibangun`, `naik-proyek` |
| `progress` | `smallint` | Nullable, check `0`–`100` |
| `needed_roles` | `jsonb` | Default `[]`, array string |
| `suggested_stack` | `jsonb` | Default `[]`, array string |
| `proposer_name` | `text` | `not null` |
| `proposer_github` | `text` | Nullable |
| `discussion_url` | `text` | Nullable, hanya `https://` |
| `preview_url` | `text` | Nullable, path internal atau `https://` |
| `moderation_status` | `text` | Default `pending`, check `pending`, `approved`, `rejected` |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()`, diperbarui saat edit |

### `projects`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key, default `gen_random_uuid()` |
| `slug` | `text` | Unik, `not null`, pola `^[a-z0-9-]+$` |
| `title` | `text` | `not null`, maks 160 karakter |
| `summary` | `text` | `not null`, maks 280 karakter |
| `description` | `jsonb` | Default `[]`, array paragraf |
| `status` | `text` | `not null`, check `berjalan`, `uji-coba`, `selesai` |
| `progress` | `smallint` | `not null`, check `0`–`100` |
| `missing_features` | `jsonb` | Default `[]`, array string |
| `stack` | `jsonb` | Default `[]`, array string |
| `repo_url` | `text` | `not null`, hanya `https://` |
| `demo_url` | `text` | Nullable, hanya `https://` |
| `cover_image_key` | `text` | Nullable, FK ke `media_assets.object_key` |
| `origin_idea_slug` | `text` | Nullable, FK ke `ideas.slug` |
| `published` | `boolean` | Default `false` |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

### `project_contributors`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `project_id` | `uuid` | `not null`, FK `projects.id`, `on delete cascade` |
| `name` | `text` | `not null` |
| `role` | `text` | `not null` |
| `github_handle` | `text` | Nullable |

### `articles`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `slug` | `text` | Unik, `not null` |
| `eyebrow` | `text` | `not null` |
| `title` | `text` | `not null` |
| `description` | `text` | `not null` |
| `read_time` | `text` | `not null`, mis. `"6 menit baca"` |
| `featured` | `boolean` | Default `false` |
| `sections` | `jsonb` | Default `[]`, array `{ heading, body[] }` |
| `published` | `boolean` | Default `false` |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

### `playgrounds`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `id` | `uuid` | Primary key |
| `slug` | `text` | Unik, `not null`, dipakai di `/playground/:id` |
| `title` | `text` | `not null` |
| `roadmap_step_slug` | `text` | Nullable |
| `files` | `jsonb` | Default `[]`, array `{ path, content }` |
| `author_github` | `text` | Nullable |
| `created_at` | `timestamptz` | Default `now()` |
| `updated_at` | `timestamptz` | Default `now()` |

### `site_settings`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `key` | `text` | Primary key, mis. `contact_channel_url` |
| `value` | `jsonb` | `not null` |
| `updated_at` | `timestamptz` | Default `now()` |

### `maintainers`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `github_handle` | `text` | Primary key |
| `added_at` | `timestamptz` | Default `now()` |

### `media_assets`

| Kolom | Tipe | Aturan |
| --- | --- | --- |
| `object_key` | `text` | Primary key, UUID acak |
| `original_name` | `text` | Nama file asli untuk ditampilkan |
| `mime_type` | `text` | Check `image/png`, `image/jpeg`, `image/webp` |
| `size_bytes` | `bigint` | Check `> 0` dan `<= 2097152` (2 MB) |
| `uploaded_by` | `text` | Handle GitHub pengunggah |
| `created_at` | `timestamptz` | Default `now()` |

## Constraint & index penting

| Objek | Definisi | Alasan |
| --- | --- | --- |
| `ideas.slug` | Unique | URL/identifier ide stabil |
| `projects.slug` | Unique | Rute `/proyek/:slug` |
| `articles.slug` | Unique | Rute `/blog/:slug` |
| `playgrounds.slug` | Unique | Tautan `/playground/:id` |
| `ideas (moderation_status, created_at desc)` | Index | Antrean moderasi admin |
| `projects (published, status, updated_at desc)` | Index | Daftar proyek publik dan filter status |
| `project_contributors (project_id)` | Index | Mengambil kontributor per proyek |
| `articles (published, updated_at desc)` | Index | Daftar artikel terbit |
| `playgrounds (author_github)` | Index | Daftar snippet milik satu anggota |
| `media_assets (created_at desc)` | Index | Daftar upload terbaru |
| `project_contributors (project_id, github_handle)` | Unique | Mencegah kontributor ganda pada satu proyek |

## Aturan validasi & keamanan data

- `slug` hanya boleh `^[a-z0-9-]+$`; validasi di Go sebelum query.
- URL eksternal (`repo_url`, `demo_url`, `discussion_url`) wajib `https://`; tolak `javascript:`, `data:`, dan `vbscript:`.
- `moderation_status` hanya boleh diubah oleh maintainer; ide publik hanya yang `approved`.
- `projects.published = true` hanya untuk proyek yang boleh tampil publik.
- `media_assets.mime_type` divalidasi dari *magic bytes* file, bukan hanya header `Content-Type`.
- File `SVG` ditolak untuk upload publik karena berpotensi menyisipkan script.
- Query wajib memakai parameter binding; jangan menyusun SQL dengan penggabungan string.
- Perubahan `updated_at` dilakukan eksplisit di query atau lewat trigger.

## Alur migrasi

1. Buat file migrasi baru di `apps/api/migrations/`, misalnya `0001_init.up.sql` dan `0001_init.down.sql`.
2. Jalankan dengan `goose` atau `golang-migrate` sebelum API versi baru aktif.
3. Seed data awal dari `packages/content/src/` (`ideas.ts`, `projects.ts`, `articles.ts`, `site.ts`).
4. Uji migrasi di database lokal (PostgreSQL/MinIO) sebelum produksi.
5. Jangan mengubah migrasi yang sudah diterapkan; buat migrasi baru untuk perbaikan.
6. Backup database sebelum migrasi produksi.

## Referensi

- [07: Data konten, roadmap, proyek, dan Playground](07-data-roadmap.md)
- [09: Deployment & CI/CD](09-deployment.md)
- [Rencana fitur: Papan Ide & Proyek Komunitas](plan/rencana-fitur.md)
