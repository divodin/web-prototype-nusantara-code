import type { PlaygroundTemplate } from "../types";

export const proyekKosongTemplate: PlaygroundTemplate = {
  slug: "proyek-kosong",
  title: "Proyek kosong",
  description:
    "Mulai dari nol: satu file HTML bersih. Tambah file CSS, JavaScript, atau TypeScript sendiri.",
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
    <title>Proyek baru</title>
  </head>
  <body>
    <h1>Halo, Nusantara!</h1>
    <p>Mulai menulis di sini. Buat file baru lewat panel file di kiri.</p>
  </body>
</html>`,
    },
  ],
};
