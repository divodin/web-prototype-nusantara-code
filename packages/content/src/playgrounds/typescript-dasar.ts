import type { PlaygroundTemplate } from "../types";

export const typescriptDasarTemplate: PlaygroundTemplate = {
  slug: "typescript-dasar",
  title: "TypeScript dasar",
  description:
    "Latihan tipe, interface, dan modul: daftar materi dengan filter level yang ditulis ulang di TypeScript.",
  kind: "typescript",
  entry: "index.html",
  files: [
    {
      path: "index.html",
      content: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>TypeScript dasar</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="app">
      <p class="eyebrow">TypeScript dasar</p>
      <h1>Pilih materi belajarmu</h1>
      <p class="lead">
        File ini memakai modul TypeScript. Coba ubah tipe di
        <code>src/types.ts</code> dan lihat preview ikut berubah.
      </p>

      <div class="filters" id="filters" role="group" aria-label="Filter level"></div>
      <p class="status" id="status" role="status"></p>
      <ul class="list" id="list"></ul>
    </main>

    <script type="module" src="./src/main.ts"></script>
  </body>
</html>`,
    },
    {
      path: "styles.css",
      content: `body {
  margin: 0;
  padding: clamp(24px, 6vw, 56px) 16px;
  background: #0b1526;
  color: #f1f5fb;
  font-family: system-ui, sans-serif;
}

.app {
  width: min(720px, 100%);
  margin: 0 auto;
}

.eyebrow {
  margin: 0 0 8px;
  color: #7cb3ff;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(28px, 5vw, 42px);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.lead {
  max-width: 58ch;
  color: #b5c6e0;
  line-height: 1.6;
}

code {
  padding: 2px 6px;
  border-radius: 6px;
  background: #182c4d;
  color: #ffd23f;
  font-size: 0.9em;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 24px 0 8px;
}

.filter {
  min-height: 40px;
  padding: 6px 14px;
  border: 1px solid #294168;
  border-radius: 999px;
  background: transparent;
  color: #dbe8ff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.filter[aria-pressed="true"] {
  border-color: #7cb3ff;
  background: #7cb3ff;
  color: #0b1526;
}

.status {
  color: #8fb3e8;
  font-size: 13px;
}

.list {
  display: grid;
  gap: 10px;
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 1px solid #294168;
  border-radius: 14px;
  background: #152642;
}

.item h2 {
  margin: 0 0 4px;
  font-size: 16px;
}

.item p {
  margin: 0;
  color: #b5c6e0;
  font-size: 13px;
}

.badge {
  flex: 0 0 auto;
  padding: 4px 10px;
  border-radius: 999px;
  background: #182c4d;
  color: #ffd23f;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}`,
    },
    {
      path: "src/types.ts",
      content: `export type Level = "dasar" | "menengah" | "lanjut";

export interface Materi {
  id: number;
  judul: string;
  ringkasan: string;
  level: Level;
  durasiMenit: number;
}

export const materi: Materi[] = [
  {
    id: 1,
    judul: "HTML semantik",
    ringkasan: "Struktur halaman yang mudah dibaca manusia dan mesin.",
    level: "dasar",
    durasiMenit: 25,
  },
  {
    id: 2,
    judul: "CSS layout",
    ringkasan: "Flexbox dan grid untuk susunan yang rapi di semua layar.",
    level: "dasar",
    durasiMenit: 35,
  },
  {
    id: 3,
    judul: "DOM dan event",
    ringkasan: "Mengubah halaman sebagai reaksi terhadap aksi pengguna.",
    level: "menengah",
    durasiMenit: 40,
  },
  {
    id: 4,
    judul: "TypeScript generik",
    ringkasan: "Menulis fungsi yang aman untuk banyak tipe data.",
    level: "lanjut",
    durasiMenit: 50,
  },
];`,
    },
    {
      path: "src/dom.ts",
      content: `import type { Level, Materi } from "./types";

export function buatTombolFilter(
  level: Level | "semua",
  aktif: boolean,
  onClick: () => void
): HTMLButtonElement {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "filter";
  tombol.textContent = level === "semua" ? "Semua" : level;
  tombol.setAttribute("aria-pressed", String(aktif));
  tombol.addEventListener("click", onClick);
  return tombol;
}

export function buatKartuMateri(item: Materi): HTMLLIElement {
  const li = document.createElement("li");
  li.className = "item";

  const isi = document.createElement("div");
  const judul = document.createElement("h2");
  judul.textContent = item.judul;

  const ringkasan = document.createElement("p");
  ringkasan.textContent = item.ringkasan + " · " + item.durasiMenit + " menit";

  isi.append(judul, ringkasan);

  const badge = document.createElement("span");
  badge.className = "badge";
  badge.textContent = item.level;

  li.append(isi, badge);
  return li;
}`,
    },
    {
      path: "src/main.ts",
      content: `import { buatKartuMateri, buatTombolFilter } from "./dom";
import { materi } from "./types";
import type { Level } from "./types";

const filters = document.querySelector<HTMLDivElement>("#filters");
const list = document.querySelector<HTMLUListElement>("#list");
const status = document.querySelector<HTMLParagraphElement>("#status");

let aktif: Level | "semua" = "semua";

function render(): void {
  if (!filters || !list || !status) {
    return;
  }

  filters.replaceChildren();
  const pilihan: Array<Level | "semua"> = ["semua", "dasar", "menengah", "lanjut"];

  pilihan.forEach((level) => {
    filters.append(
      buatTombolFilter(level, level === aktif, () => {
        aktif = level;
        render();
      })
    );
  });

  const hasil = aktif === "semua"
    ? materi
    : materi.filter((item) => item.level === aktif);

  list.replaceChildren(...hasil.map(buatKartuMateri));
  status.textContent = hasil.length + " materi ditampilkan.";

  console.log("Filter aktif:", aktif, "· jumlah:", hasil.length);
}

render();`,
    },
  ],
};
