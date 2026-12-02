import { findPlayground } from "@ncode/content";
import type { PlaygroundFile, PlaygroundTemplate } from "@ncode/content";
import {
  basename,
  extname,
  normalizePath,
  starterForPath,
  validatePath,
  validateProject,
} from "./paths";
import type { ProjectDraft } from "./types";

const PROJECT_PREFIX = "ncode-playground:v2:project:";
const LAST_PROJECT_KEY = "ncode-playground:v2:last";
const LEGACY_PREFIX = "ncode-playground:";

function safeParse(raw: string | null): unknown {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function uniquePaths(paths: string[]): string[] {
  return Array.from(new Set(paths));
}

function withDocument(html: string, css: string, js: string): string {
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Draf lama</title>
    <style>${css.replace(/<\/style/gi, "<\\/style")}</style>
  </head>
  <body>
${html}
    <script>${js.replace(/<\/script/gi, "<\\/script")}</script>
  </body>
</html>`;
}

function sanitizeDraft(value: unknown, fallbackId: string): ProjectDraft | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const data = value as Record<string, unknown>;
  const rawFiles = data.files;

  if (!Array.isArray(rawFiles)) {
    return null;
  }

  const files: PlaygroundFile[] = [];

  for (const item of rawFiles) {
    if (!item || typeof item !== "object") {
      return null;
    }

    const file = item as Record<string, unknown>;

    if (typeof file.path !== "string" || typeof file.content !== "string") {
      return null;
    }

    const path = normalizePath(file.path);

    if (validatePath(path)) {
      return null;
    }

    files.push({ path, content: file.content });
  }

  const entry =
    typeof data.entry === "string" ? normalizePath(data.entry) : "index.html";
  const error = validateProject(files, entry);

  if (error) {
    return null;
  }

  const paths = new Set(files.map((file) => file.path));
  const openPaths = Array.isArray(data.openPaths)
    ? uniquePaths(
        data.openPaths.filter(
          (path): path is string =>
            typeof path === "string" && paths.has(normalizePath(path))
        )
      )
    : [];

  const requestedActive =
    typeof data.activePath === "string" ? normalizePath(data.activePath) : "";
  const activePath = paths.has(requestedActive)
    ? requestedActive
    : openPaths[0] ?? entry;

  return {
    id: typeof data.id === "string" && data.id ? data.id : fallbackId,
    title:
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim().slice(0, 80)
        : "Proyek Playground",
    entry,
    files,
    openPaths: uniquePaths([entry, ...openPaths, activePath]).slice(0, 12),
    activePath,
    updatedAt:
      typeof data.updatedAt === "string"
        ? data.updatedAt
        : new Date().toISOString(),
  };
}

export function draftFromTemplate(template: PlaygroundTemplate): ProjectDraft {
  const files = template.files.map((file) => ({ ...file }));
  const preferred =
    template.kind === "react"
      ? "src/App.tsx"
      : template.kind === "typescript"
        ? "src/main.ts"
        : template.entry;
  const activePath = files.some((file) => file.path === preferred)
    ? preferred
    : template.entry;

  return {
    id: template.slug,
    title: template.title,
    entry: template.entry,
    files,
    openPaths: uniquePaths([template.entry, activePath]),
    activePath,
    updatedAt: new Date().toISOString(),
  };
}

export function createBlankProject(id: string, title: string): ProjectDraft {
  const path = "index.html";

  return {
    id,
    title,
    entry: path,
    files: [{ path, content: starterForPath(path) }],
    openPaths: [path],
    activePath: path,
    updatedAt: new Date().toISOString(),
  };
}

function migrateLegacyProject(id: string): ProjectDraft | null {
  const parsed = safeParse(window.localStorage.getItem(`${LEGACY_PREFIX}${id}`));

  if (!parsed || typeof parsed !== "object") {
    return null;
  }

  const data = parsed as Record<string, unknown>;

  if (
    typeof data.html !== "string" ||
    typeof data.css !== "string" ||
    typeof data.js !== "string"
  ) {
    return null;
  }

  const template = findPlayground(id);
  const files: PlaygroundFile[] = [
    {
      path: "index.html",
      content: withDocument(data.html, data.css, data.js),
    },
  ];

  return {
    id,
    title: template?.title ?? "Draf Playground lama",
    entry: "index.html",
    files,
    openPaths: ["index.html"],
    activePath: "index.html",
    updatedAt: new Date().toISOString(),
  };
}

export function loadProject(id: string): ProjectDraft | null {
  if (!id) {
    return null;
  }

  try {
    const parsed = safeParse(
      window.localStorage.getItem(`${PROJECT_PREFIX}${id}`)
    );
    const draft = sanitizeDraft(parsed, id);

    if (draft) {
      return draft;
    }
  } catch {
    return null;
  }

  try {
    return migrateLegacyProject(id);
  } catch {
    return null;
  }
}

export function saveProject(project: ProjectDraft): boolean {
  try {
    window.localStorage.setItem(
      `${PROJECT_PREFIX}${project.id}`,
      JSON.stringify({
        version: 2,
        id: project.id,
        title: project.title,
        entry: project.entry,
        files: project.files,
        openPaths: project.openPaths,
        activePath: project.activePath,
        updatedAt: new Date().toISOString(),
      })
    );
    return true;
  } catch {
    return false;
  }
}

export function rememberLastProject(id: string): void {
  try {
    window.localStorage.setItem(LAST_PROJECT_KEY, id);
  } catch {
    // Storage bisa diblokir; Playground tetap berjalan di memori.
  }
}

export function loadLastProjectId(): string | null {
  try {
    return window.localStorage.getItem(LAST_PROJECT_KEY);
  } catch {
    return null;
  }
}

export function parseImportedProject(text: string): ProjectDraft {
  const parsed = safeParse(text);

  if (!parsed || typeof parsed !== "object") {
    throw new Error("File bukan JSON yang valid.");
  }

  const data = parsed as Record<string, unknown>;
  let files: PlaygroundFile[];

  if (Array.isArray(data.files)) {
    files = data.files.map((item) => {
      const file = (item ?? {}) as Record<string, unknown>;

      return {
        path: normalizePath(String(file.path ?? "")),
        content: typeof file.content === "string" ? file.content : "",
      };
    });
  } else if (
    typeof data.html === "string" &&
    typeof data.css === "string" &&
    typeof data.js === "string"
  ) {
    files = [
      {
        path: "index.html",
        content: withDocument(data.html, data.css, data.js),
      },
    ];
  } else {
    throw new Error("File tidak berisi daftar file proyek Playground.");
  }

  const entry =
    typeof data.entry === "string" && data.entry
      ? normalizePath(data.entry)
      : files.find((file) => extname(file.path) === ".html")?.path ?? "index.html";
  const error = validateProject(files, entry);

  if (error) {
    throw new Error(error);
  }

  const paths = new Set(files.map((file) => file.path));
  const activePath =
    typeof data.activePath === "string" &&
    paths.has(normalizePath(data.activePath))
      ? normalizePath(data.activePath)
      : entry;
  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim().slice(0, 80)
      : basename(entry).replace(/\.html?$/i, "") || "Proyek impor";

  return {
    id: `impor-${Date.now()}`,
    title,
    entry,
    files,
    openPaths: uniquePaths([entry, activePath]),
    activePath,
    updatedAt: new Date().toISOString(),
  };
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "playground"
  );
}

export function downloadProject(project: ProjectDraft): void {
  const payload = {
    format: "ncode-playground",
    version: 2,
    id: project.id,
    title: project.title,
    entry: project.entry,
    files: project.files,
    activePath: project.activePath,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = `${slugify(project.title)}.ncode.json`;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
