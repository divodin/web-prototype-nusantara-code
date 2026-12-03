# 04: Struktur Folder

## Peta folder lengkap

```text
.
├─ .github/
│  ├─ workflows/
│  │  ├─ ci.yml               cek typecheck & build pada PR (+ go vet/go test saat backend ada)
│  │  └─ deploy.yml           deploy otomatis frontend ke Cloudflare Workers saat merge ke main
│  ├─ ISSUE_TEMPLATE/
│  │  ├─ idea-proposal.yml    formulir pengajuan ide komunitas
│  │  └─ project-update.yml   formulir pendaftaran/pembaruan proyek
│  └─ PULL_REQUEST_TEMPLATE.md
├─ apps/
│  ├─ web/
│  │  ├─ public/
│  │  │  ├─ assets/
│  │  │  │  ├─ roadmap/       ikon tiap tahap roadmap
│  │  │  │  ├─ icon-belajar.svg
│  │  │  │  ├─ icon-kolaborasi.svg
│  │  │  │  ├─ icon-berkembang.svg
│  │  │  │  ├─ roadmap-uiux.png
│  │  │  │  ├─ roadmap-web.png
│  │  │  │  ├─ roadmap-android.png
│  │  │  │  ├─ roadmap-android-learn.png
│  │  │  │  └─ roadmap-learn.png
│  │  │  └─ favicon.svg
│  │  ├─ src/
│  │  │  ├─ assets/           gambar latar untuk CSS (hero-bg.png, about-art.png)
│  │  │  ├─ components/
│  │  │  │  ├─ home/          komponen per bagian landing page
│  │  │  │  ├─ layout/        SiteHeader.tsx dan SiteFooter.tsx
│  │  │  │  ├─ playground/    komponen UI mini IDE (ActivityBar, BottomPanel, Dialog, EditorPane, FileExplorer, PreviewPane, SearchPanel, TerminalPanel, dll.)
│  │  │  │  ├─ StackIcon.tsx   pemetaan nama teknologi ke ikon SVG
│  │  │  │  ├─ StackList.tsx   daftar stack berbasis ikon
│  │  │  │  └─ ScrollManager.tsx
│  │  │  ├─ hooks/            useActiveSection.ts, useDialog.ts, useEditorWorkspace.ts, usePageMeta.ts, usePlaygroundShortcuts.ts, usePlaygroundUi.ts, usePreviewRunner.ts, useProjectActions.ts, useProjectPersistence.ts, useRevealInOut.ts, useTerminal.ts, useTheme.ts, useToast.ts
│  │  │  ├─ lib/              asset.ts, display.ts
│  │  │  ├─ pages/            HomePage.tsx, RoadmapPage.tsx, BlogPage.tsx, ProjectsPage.tsx, ProjectDetailPage.tsx, PlaygroundPage.tsx, NotFoundPage.tsx
│  │  │  ├─ playground/       engine Playground (dependencies.ts, esbuild.ts, helpers.ts, monaco.ts, packageJson.ts, paths.ts, preview.ts, previewHtml.ts, storage.ts, types.ts, viewport.ts, terminal/ berisi index.ts, npm.ts, files.ts, types.ts)
│  │  │  ├─ styles/
│  │  │  │  ├─ tokens.css
│  │  │  │  ├─ header.css
│  │  │  │  ├─ hero.css
│  │  │  │  ├─ discover.css
│  │  │  │  ├─ about.css
│  │  │  │  ├─ services.css
│  │  │  │  ├─ blog.css
│  │  │  │  ├─ blog-detail.css
│  │  │  │  ├─ projects.css
│  │  │  │  ├─ playground.css barrel yang mengimpor stylesheet modular di styles/playground/
│  │  │  │  ├─ playground/    shell.css, sidebar.css, editor.css, preview.css, panel.css, overlays.css, responsive.css
│  │  │  │  ├─ contact.css
│  │  │  │  ├─ footer.css
│  │  │  │  ├─ reveal.css
│  │  │  │  └─ roadmap.css
│  │  │  ├─ App.tsx
│  │  │  └─ main.tsx
│  │  ├─ index.html
│  │  ├─ package.json
│  │  ├─ tsconfig.json
│  │  └─ vite.config.ts
│  └─ api/                    backend Golang (rencana Fase 2, Go module terpisah)
│     ├─ cmd/api/main.go      entry point server HTTP
│     ├─ internal/            handler, auth, database, storage
│     ├─ migrations/          file migrasi SQL PostgreSQL
│     ├─ go.mod
│     └─ Dockerfile
├─ packages/
│  ├─ content/
│  │  └─ src/                 index.ts, site.ts, roadmaps.ts, articles.ts, ideas.ts, projects.ts, playgrounds/, types.ts
│  └─ ui/
│  │  └─ src/                 ArrowIcon.tsx, Eyebrow.tsx, IconSlot.tsx, LineBreaks.tsx, SectionTitle.tsx, cx.ts
├─ docs/                      dokumentasi tim
├─ assets/arsip/              arsip aset desain lama
├─ wrangler.jsonc             konfigurasi Cloudflare Workers Static Assets
├─ CONTRIBUTING.md
├─ LICENSE.md
├─ README.md
├─ package.json
└─ tsconfig.base.json
```

Ikon tahap roadmap di `apps/web/public/assets/roadmap/` memakai aset SVG asli. Sebagian ikon UI/UX dan Android diambil dari `assets/arsip/` supaya tampilannya sesuai desain awal, bukan placeholder. Ikon stack proyek dirender oleh `StackIcon.tsx`; tersedia ikon React, TypeScript, Vite, Golang, PostgreSQL, Cloudflare Workers, D1, R2, dan CodeMirror. Ikon Go memakai label `Go`, sedangkan PostgreSQL memakai silinder database berlabel `PG`. Nama teknologi tetap tersedia lewat `title` dan teks pembaca layar di `StackList.tsx`.

## Mau ubah sesuatu? Cek tabel ini dulu

| Kebutuhan | Lokasi file |
| --- | --- |
| Ubah teks hero, tentang, roadmap intro, footer | `packages/content/src/site.ts` |
| Isi/ganti tautan kontak komunitas (Discord/WA/form) | `packages/content/src/site.ts` pada field `site.contact.channelUrl` |
| Tambah atau edit catatan/artikel blog | `packages/content/src/articles.ts` |
| Tambah atau edit proyek komunitas | `packages/content/src/projects.ts` |
| Tambah atau edit ide di papan ide | `packages/content/src/ideas.ts` |
| Tambah atau edit template Playground | `packages/content/src/playgrounds/` (daftar ekspor di `index.ts`) |
| Tambah tahap atau jalur roadmap baru | `packages/content/src/roadmaps.ts` |
| Tambah komponen khusus landing page | `apps/web/src/components/home/` |
| Tambah komponen UI bersama bebas data | `packages/ui/src/` lalu ekspor di `index.ts` |
| Ubah design token (warna, font, radius) | `apps/web/src/styles/tokens.css` |
| Ubah CSS satu section tertentu | File section yang sesuai di `apps/web/src/styles/` |
| Tambah gambar latar CSS | `apps/web/src/assets/` |
| Tambah ikon/gambar komponen `<img>` | `apps/web/public/assets/` lalu pakai `asset()` |
| Atur deploy frontend Cloudflare Workers | `wrangler.jsonc` dan `.github/workflows/deploy.yml` |
| Tambah handler atau integrasi backend Go (rencana) | `apps/api/internal/` |
| Tambah migrasi database PostgreSQL (rencana) | `apps/api/migrations/` |
| Atur deploy backend Go (rencana) | `apps/api/Dockerfile` dan environment PostgreSQL/S3 |

## Konvensi penamaan file & kelas

| Jenis | Gaya | Contoh |
| --- | --- | --- |
| Komponen React | PascalCase | `DiscoverCard.tsx`, `BlogPage.tsx` |
| Hook | camelCase diawali `use` | `useRevealInOut.ts` |
| File CSS | kebab-case per area | `hero.css`, `blog-detail.css` |
| Kelas CSS | BEM sederhana | `.post__title`, `.contact__topic` |
| Data konten | camelCase | `site`, `roadmaps`, `articles` |
| Tipe TypeScript | PascalCase | `Roadmap`, `BlogPost`, `SiteContent` |

## Menjaga struktur tetap sehat

- Jangan mengimpor paket lain pakai path relatif seperti `../../packages/content/src/site`; selalu impor lewat `@ncode/content` atau `@ncode/ui`.
- Jangan menempel teks konten panjang langsung di JSX komponen.
- Jangan meninggalkan file eksperimen atau skrip sementara di dalam `apps/web/src`.
