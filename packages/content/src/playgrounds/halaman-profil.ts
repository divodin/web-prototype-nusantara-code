import type { PlaygroundTemplate } from "../types";

export const halamanProfilTemplate: PlaygroundTemplate = {
  slug: "halaman-profil",
  title: "Halaman profil",
  description:
    "Dasar HTML, CSS, dan JavaScript: kartu profil dengan tombol yang menghitung klik.",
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
    <title>Halaman profil</title>
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <main class="card">
      <p class="eyebrow">Profil komunitas</p>
      <h1>Halo, Nusantara!</h1>
      <p class="intro">
        Ubah teks ini di index.html, atur warnanya di styles.css, lalu jalankan
        tombolnya lewat script.js.
      </p>
      <button id="sapa" type="button">Sapa saya</button>
      <p id="balasan" class="balasan" role="status"></p>
    </main>

    <script src="script.js"></script>
  </body>
</html>`,
    },
    {
      path: "styles.css",
      content: `body {
  display: grid;
  place-items: center;
  min-height: 100vh;
  margin: 0;
  background: #eef5ff;
  color: #102c58;
  font-family: system-ui, sans-serif;
}

.card {
  width: min(420px, calc(100% - 32px));
  padding: 32px;
  border-radius: 20px;
  background: #ffffff;
  box-shadow: 0 20px 40px -24px rgba(16, 44, 88, 0.35);
}

.eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #0866f5;
}

h1 {
  margin: 0;
  font-size: 32px;
  line-height: 1.2;
}

.intro {
  line-height: 1.6;
  color: #526685;
}

button {
  min-height: 44px;
  padding: 10px 18px;
  border: 0;
  border-radius: 12px;
  background: #0866f5;
  color: #ffffff;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

button:hover {
  background: #0657d6;
}

.balasan {
  min-height: 24px;
  font-weight: 600;
  color: #102c58;
}`,
    },
    {
      path: "script.js",
      content: `const tombol = document.querySelector("#sapa");
const balasan = document.querySelector("#balasan");
let jumlah = 0;

tombol?.addEventListener("click", () => {
  jumlah += 1;
  if (balasan) {
    balasan.textContent = "Halo! Tombol diklik " + jumlah + " kali.";
  }
  console.log("Tombol diklik", jumlah, "kali");
});

console.log("Halaman profil siap dicoba.");`,
    },
  ],
};
