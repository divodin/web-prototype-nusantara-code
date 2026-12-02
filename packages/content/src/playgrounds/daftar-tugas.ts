import type { PlaygroundTemplate } from "../types";

export const daftarTugasTemplate: PlaygroundTemplate = {
  slug: "daftar-tugas",
  title: "Daftar tugas",
  description:
    "Latihan DOM: tambah item ke daftar, tampilkan jumlah, dan coba console untuk melihat alurnya.",
  kind: "static",
  entry: "index.html",
  files: [
    {
      path: "index.html",
      content: `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Daftar tugas</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="app">
      <h1>Daftar tugas hari ini</h1>
      <form id="form">
        <label for="tugas">Tugas baru</label>
        <div class="row">
          <input
            id="tugas"
            name="tugas"
            placeholder="Contoh: baca materi DOM"
            autocomplete="off"
          />
          <button type="submit">Tambah</button>
        </div>
      </form>
      <p id="status" role="status">Belum ada tugas.</p>
      <ul id="daftar"></ul>
    </main>

    <script src="script.js"></script>
  </body>
</html>`,
    },
    {
      path: "styles.css",
      content: `body {
  margin: 0;
  padding: 32px 16px;
  background: #f2f7ff;
  color: #102c58;
  font-family: system-ui, sans-serif;
}

.app {
  width: min(520px, 100%);
  margin: 0 auto;
  padding: 28px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 20px 40px -24px rgba(16, 44, 88, 0.35);
}

h1 {
  margin: 0 0 20px;
  font-size: 26px;
}

label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 700;
}

.row {
  display: flex;
  gap: 8px;
}

input {
  flex: 1;
  min-height: 44px;
  padding: 8px 12px;
  border: 1.5px solid #6f88ad;
  border-radius: 10px;
  font: inherit;
}

button {
  min-height: 44px;
  padding: 8px 16px;
  border: 0;
  border-radius: 10px;
  background: #0866f5;
  color: #ffffff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

#status {
  color: #526685;
  font-size: 14px;
}

ul {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}

li {
  padding: 10px 12px;
  border-bottom: 1px solid #d7e3f4;
}`,
    },
    {
      path: "script.js",
      content: `const form = document.querySelector("#form");
const input = document.querySelector("#tugas");
const daftar = document.querySelector("#daftar");
const status = document.querySelector("#status");
let jumlah = 0;

form?.addEventListener("submit", (event) => {
  event.preventDefault();

  const teks = input?.value.trim();
  if (!teks) {
    console.warn("Tugas masih kosong.");
    return;
  }

  const item = document.createElement("li");
  item.textContent = teks;
  daftar?.append(item);
  jumlah += 1;
  if (status) {
    status.textContent = jumlah + " tugas tercatat.";
  }
  if (input) {
    input.value = "";
    input.focus();
  }
  console.log("Tugas ditambahkan:", teks);
});`,
    },
  ],
};
