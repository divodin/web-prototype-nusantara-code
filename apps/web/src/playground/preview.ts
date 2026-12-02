import type { PlaygroundFile } from "@ncode/content";
import { readDependencies } from "./dependencies";
import { bundleEntry } from "./esbuild";
import { dirname, extname, normalizePath } from "./paths";
import {
  BRIDGE_SCRIPT,
  buildImportMap,
  errorDocument,
  escapeHtml,
  escapeScript,
  escapeStyle,
  getAttribute,
  injectIntoHead,
  isExternalUrl,
  projectPath,
} from "./previewHtml";
import type { BuildProblem, BuildResult } from "./types";

const REACT_IMPORT = /(["'])react(?:-dom)?(?:\/[^"']*)?\1/;

function cssImports(files: PlaygroundFile[]): Set<string> {
  const handled = new Set<string>();

  for (const file of files) {
    if (extname(file.path) === ".css") {
      continue;
    }

    for (const match of file.content.matchAll(/["']([^"']+\.css)["']/g)) {
      const specifier = match[1];

      if (!specifier || isExternalUrl(specifier)) {
        continue;
      }

      const resolved = specifier.startsWith("/")
        ? normalizePath(specifier)
        : normalizePath(`${dirname(file.path)}/${specifier}`);

      handled.add(resolved);
    }
  }

  return handled;
}

export async function buildPreview(
  files: PlaygroundFile[],
  entry: string
): Promise<BuildResult> {
  const fileMap = new Map(files.map((file) => [normalizePath(file.path), file]));
  const dependencies = readDependencies(files);
  const entryPath = normalizePath(entry);
  const entryFile = fileMap.get(entryPath);
  const problems: BuildProblem[] = [];

  if (!entryFile) {
    const message = `File entry "${entry}" tidak ditemukan.`;

    return {
      html: errorDocument(message),
      problems: [
        {
          id: `entry-${Date.now()}`,
          severity: "error",
          message,
          file: entryPath,
        },
      ],
    };
  }

  const placedCss = new Set<string>();
  const extraCss: string[] = [];
  const extraCssSeen = new Set<string>();
  const handledCss = cssImports(files);

  const addExtraCss = (css: string) => {
    const trimmed = css.trim();

    if (!trimmed || placedCss.has(trimmed) || extraCssSeen.has(trimmed)) {
      return;
    }

    extraCssSeen.add(trimmed);
    extraCss.push(css);
  };

  let html = entryFile.content;

  html = html.replace(/<link\b([^>]*)>/gi, (tag, attrs: string) => {
    const rel = getAttribute(attrs, "rel");
    const href = getAttribute(attrs, "href");

    if (!rel || !href || !/\bstylesheet\b/i.test(rel) || isExternalUrl(href)) {
      return tag;
    }

    const path = projectPath(href);
    const file = fileMap.get(path);

    if (!file) {
      problems.push({
        id: `css-${Date.now()}-${problems.length}`,
        severity: "warning",
        message: `Stylesheet "${href}" tidak ditemukan di proyek.`,
        file: entryPath,
      });
      return tag;
    }

    const css = escapeStyle(file.content);
    placedCss.add(css.trim());
    handledCss.add(path);

    return `<style data-ncode-file="${escapeHtml(path)}">${css}</style>`;
  });

  const scriptPattern =
    /<script\b([^>]*?)\bsrc\s*=\s*(["'])([^"']+)\2([^>]*)>\s*<\/script\s*>/gi;
  const chunks: string[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = scriptPattern.exec(html))) {
    chunks.push(html.slice(lastIndex, match.index));

    const tag = match[0];
    const attrs = `${match[1]} ${match[4]}`;
    const src = match[3];

    if (isExternalUrl(src)) {
      chunks.push(tag);
      lastIndex = scriptPattern.lastIndex;
      continue;
    }

    const path = projectPath(src);
    const file = fileMap.get(path);

    if (!file) {
      const message = `File script "${src}" tidak ditemukan di proyek.`;

      problems.push({
        id: `script-${Date.now()}-${problems.length}`,
        severity: "error",
        message,
        file: entryPath,
      });
      chunks.push(
        `<script>console.error(${JSON.stringify(message)});</script>`
      );
      lastIndex = scriptPattern.lastIndex;
      continue;
    }

    const extension = extname(path);
    const isModule = /\btype\s*=\s*["']?module/i.test(attrs);
    const isClassicJs =
      !isModule &&
      [".js", ".mjs", ".cjs"].includes(extension) &&
      !/\b(import|export)\b/.test(file.content);

    if (isClassicJs) {
      chunks.push(`<script>${escapeScript(file.content)}</script>`);
      lastIndex = scriptPattern.lastIndex;
      continue;
    }

    const bundle = await bundleEntry(files, path, dependencies);
    problems.push(...bundle.problems);
    addExtraCss(bundle.css);

    if (bundle.code) {
      chunks.push(`<script type="module">${escapeScript(bundle.code)}</script>`);
    }

    lastIndex = scriptPattern.lastIndex;
  }

  chunks.push(html.slice(lastIndex));
  html = chunks.join("");

  for (const file of files) {
    if (extname(file.path) !== ".css" || handledCss.has(file.path)) {
      continue;
    }

    addExtraCss(file.content);
  }

  const needsReact =
    Boolean(dependencies.react) ||
    files.some((file) => REACT_IMPORT.test(file.content));
  const headParts = [`<script>${escapeScript(BRIDGE_SCRIPT)}</script>`];

  if (needsReact) {
    headParts.push(
      `<script type="importmap">${buildImportMap(dependencies)}</script>`
    );
  }

  if (extraCss.length > 0) {
    headParts.push(
      `<style data-ncode-bundle>${extraCss
        .map((css) => escapeStyle(css))
        .join("\n")}</style>`
    );
  }

  html = injectIntoHead(html, headParts.join("\n"));

  return { html, problems };
}
