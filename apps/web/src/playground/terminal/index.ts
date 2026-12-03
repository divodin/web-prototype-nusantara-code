import type { PlaygroundFile } from "@ncode/content";
import { catFile, listFiles } from "./files";
import { npmCommand } from "./npm";
import type { TerminalResult } from "./types";

export type { TerminalResult } from "./types";

const HELP_LINES = [
  "Perintah yang tersedia:",
  "  npm install <paket...>        tambah dependency",
  "  npm install -D <paket...>     tambah devDependency",
  "  npm uninstall <paket...>      hapus dependency",
  "  npm ls                        lihat dependency terpasang",
  "  npm run <script>              lihat info script package.json",
  "  cat <file>                    tampilkan isi file proyek",
  "  ls                            daftar file proyek",
  "  pwd                           lokasi proyek",
  "  clear                         bersihkan terminal",
  "  help                          tampilkan bantuan ini",
  "",
  "Dependency dipasang secara lokal: package.json disimpan di localStorage dan versinya dipakai preview lewat esm.sh.",
];

export function runTerminalCommand(
  input: string,
  files: PlaygroundFile[],
  projectTitle: string
): TerminalResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { lines: [] };
  }

  const [command, ...args] = trimmed.split(/\s+/);

  switch (command) {
    case "help":
    case "?":
      return {
        lines: HELP_LINES.map((text) => ({ kind: "output", text })),
      };
    case "clear":
    case "cls":
      return { lines: [], clear: true };
    case "npm":
      return npmCommand(args, files, projectTitle);
    case "ls":
    case "dir":
      return listFiles(files);
    case "cat":
      return catFile(args, files);
    case "pwd":
      return {
        lines: [{ kind: "output", text: "/playground" }],
      };
    default:
      return {
        lines: [
          {
            kind: "error",
            text: `Perintah "${command}" tidak dikenal. Ketik help untuk daftar perintah.`,
          },
        ],
      };
  }
}
