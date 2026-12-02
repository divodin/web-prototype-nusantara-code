import type { PlaygroundFile } from "@ncode/content";

export const MAX_FILES = 50;
export const MAX_TOTAL_CHARS = 500_000;

const PATH_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._\-/]*$/;

export function normalizePath(input: string): string {
  const parts: string[] = [];

  for (const part of input.replace(/\\/g, "/").split("/")) {
    if (!part || part === ".") {
      continue;
    }

    if (part === "..") {
      parts.pop();
      continue;
    }

    parts.push(part);
  }

  return parts.join("/");
}

export function dirname(path: string): string {
  const index = path.lastIndexOf("/");
  return index === -1 ? "" : path.slice(0, index);
}

export function basename(path: string): string {
  const index = path.lastIndexOf("/");
  return index === -1 ? path : path.slice(index + 1);
}

export function extname(path: string): string {
  const name = basename(path);
  const index = name.lastIndexOf(".");
  return index <= 0 ? "" : name.slice(index).toLowerCase();
}

export function validatePath(path: string): string | null {
  if (!path) {
    return "Nama file tidak boleh kosong.";
  }

  if (path.length > 120) {
    return "Nama file terlalu panjang (maksimal 120 karakter).";
  }

  if (path.startsWith("/") || path.includes("//")) {
    return "Jangan memakai garis miring di awal atau garis miring ganda.";
  }

  const segments = path.split("/");

  if (segments.some((segment) => !segment || segment === "." || segment === "..")) {
    return "Path tidak boleh berisi titik tunggal atau titik ganda.";
  }

  if (!PATH_PATTERN.test(path)) {
    return "Gunakan huruf, angka, titik, garis bawah, tanda hubung, dan garis miring saja.";
  }

  if (!extname(path)) {
    return "Tambahkan ekstensi file, misalnya .html, .css, .js, atau .tsx.";
  }

  return null;
}

export function languageForPath(path: string): string {
  switch (extname(path)) {
    case ".html":
    case ".htm":
      return "html";
    case ".css":
      return "css";
    case ".js":
    case ".mjs":
    case ".cjs":
    case ".jsx":
      return "javascript";
    case ".ts":
    case ".mts":
    case ".cts":
    case ".tsx":
      return "typescript";
    case ".json":
      return "json";
    case ".md":
      return "markdown";
    case ".svg":
      return "xml";
    default:
      return "plaintext";
  }
}

export interface FileBadge {
  label: string;
  tone: "html" | "css" | "js" | "ts" | "tsx" | "json" | "md" | "other";
}

export function fileBadge(path: string): FileBadge {
  switch (extname(path)) {
    case ".html":
    case ".htm":
      return { label: "<>", tone: "html" };
    case ".css":
      return { label: "#", tone: "css" };
    case ".js":
    case ".mjs":
    case ".cjs":
      return { label: "JS", tone: "js" };
    case ".jsx":
      return { label: "JSX", tone: "js" };
    case ".ts":
      return { label: "TS", tone: "ts" };
    case ".tsx":
      return { label: "TSX", tone: "tsx" };
    case ".json":
      return { label: "{}", tone: "json" };
    case ".md":
      return { label: "MD", tone: "md" };
    default:
      return { label: "TXT", tone: "other" };
  }
}

export function starterForPath(path: string): string {
  if (extname(path) === ".html") {
    const title = basename(path).replace(/\.html?$/i, "") || "Halaman baru";

    return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title}</title>
  </head>
  <body>
    <h1>${title}</h1>
  </body>
</html>`;
  }

  return "";
}

export function validateProject(
  files: PlaygroundFile[],
  entry: string
): string | null {
  if (files.length === 0) {
    return "Proyek harus punya minimal satu file.";
  }

  if (files.length > MAX_FILES) {
    return `Proyek maksimal berisi ${MAX_FILES} file.`;
  }

  const seen = new Set<string>();
  let total = 0;

  for (const file of files) {
    if (typeof file.path !== "string" || typeof file.content !== "string") {
      return "Setiap file harus punya path dan isi berupa teks.";
    }

    const pathError = validatePath(file.path);

    if (pathError) {
      return `${file.path || "File tanpa nama"}: ${pathError}`;
    }

    if (seen.has(file.path)) {
      return `Path file dobel: ${file.path}.`;
    }

    seen.add(file.path);
    total += file.content.length;
  }

  if (total > MAX_TOTAL_CHARS) {
    return "Ukuran total proyek melebihi 500 KB. Hapus atau ringkas beberapa file.";
  }

  const entryFile = files.find((file) => file.path === entry);

  if (!entryFile) {
    return `File entry "${entry}" tidak ditemukan.`;
  }

  if (![".html", ".htm"].includes(extname(entry))) {
    return "File entry harus berupa HTML, misalnya index.html.";
  }

  return null;
}
