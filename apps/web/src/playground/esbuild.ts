import type { PlaygroundFile } from "@ncode/content";
import * as esbuild from "esbuild-wasm";
import wasmUrl from "esbuild-wasm/esbuild.wasm?url";
import type { DependencyMap } from "./dependencies";
import {
  esmUrl,
  packageNameFromSpecifier,
} from "./dependencies";
import { dirname, extname, normalizePath } from "./paths";
import type { BuildProblem } from "./types";

let problemId = 0;

const INIT_KEY = "__ncodeEsbuildInit";
const globalHolder = globalThis as typeof globalThis & {
  [INIT_KEY]?: Promise<void>;
};

function nextProblemId(): string {
  problemId += 1;
  return `build-${Date.now()}-${problemId}`;
}

function ensureEsbuild(): Promise<void> {
  if (!globalHolder[INIT_KEY]) {
    globalHolder[INIT_KEY] = esbuild
      .initialize({ wasmURL: wasmUrl, worker: true })
      .catch((error: unknown) => {
        const message = error instanceof Error ? error.message : String(error);

        if (message.includes("more than once")) {
          return;
        }

        delete globalHolder[INIT_KEY];
        throw error;
      });
  }

  return globalHolder[INIT_KEY];
}

const RESOLVE_EXTENSIONS = [
  ".tsx",
  ".ts",
  ".jsx",
  ".js",
  ".mjs",
  ".css",
  ".json",
  ".md",
  ".txt",
];

function loaderFor(path: string): esbuild.Loader {
  switch (extname(path)) {
    case ".ts":
    case ".mts":
    case ".cts":
      return "ts";
    case ".tsx":
      return "tsx";
    case ".jsx":
      return "jsx";
    case ".js":
    case ".mjs":
    case ".cjs":
      return "jsx";
    case ".css":
      return "css";
    case ".json":
      return "json";
    case ".md":
    case ".txt":
    case ".svg":
      return "text";
    default:
      return "jsx";
  }
}

function cleanFile(value?: string): string | undefined {
  if (!value || value.startsWith("<")) {
    return undefined;
  }

  const withoutNamespace = value.includes(":")
    ? value.slice(value.indexOf(":") + 1)
    : value;

  return normalizePath(withoutNamespace) || undefined;
}

function toProblems(
  messages: esbuild.Message[],
  severity: BuildProblem["severity"]
): BuildProblem[] {
  return messages.map((message) => ({
    id: nextProblemId(),
    severity,
    message:
      message.text +
      (message.notes && message.notes.length > 0
        ? ` ${message.notes.map((note) => note.text).join(" ")}`
        : ""),
    file: cleanFile(message.location?.file),
    line: message.location?.line,
    column: message.location ? message.location.column + 1 : undefined,
  }));
}

function isExternalSpecifier(specifier: string): boolean {
  return (
    /^https?:\/\//.test(specifier) ||
    specifier.startsWith("//") ||
    specifier.startsWith("data:") ||
    specifier.startsWith("blob:")
  );
}

function isReactSpecifier(specifier: string): boolean {
  return /^react($|\/)|^react-dom($|\/)/.test(specifier);
}

export interface BundleOutput {
  code: string;
  css: string;
  problems: BuildProblem[];
}

export async function bundleEntry(
  files: PlaygroundFile[],
  entry: string,
  dependencies: DependencyMap = {}
): Promise<BundleOutput> {
  const fileMap = new Map(files.map((file) => [normalizePath(file.path), file]));

  const findFile = (candidate: string): string | null => {
    const path = normalizePath(candidate);

    if (fileMap.has(path)) {
      return path;
    }

    for (const extension of RESOLVE_EXTENSIONS) {
      if (fileMap.has(`${path}${extension}`)) {
        return `${path}${extension}`;
      }
    }

    for (const extension of RESOLVE_EXTENSIONS) {
      if (fileMap.has(`${path}/index${extension}`)) {
        return `${path}/index${extension}`;
      }
    }

    return null;
  };

  const plugin: esbuild.Plugin = {
    name: "ncode-playground",
    setup(build) {
      build.onResolve({ filter: /.*/ }, (args) => {
        if (args.kind === "entry-point") {
          const resolved = findFile(args.path);
          return resolved
            ? { path: resolved, namespace: "ncode" }
            : { errors: [{ text: `File entry tidak ditemukan: ${args.path}` }] };
        }

        const specifier = args.path;

        if (specifier.startsWith(".") || specifier.startsWith("/")) {
          const base = specifier.startsWith("/")
            ? ""
            : dirname(normalizePath(args.importer));
          const resolved = findFile(
            base ? `${base}/${specifier}` : specifier
          );

          if (resolved) {
            return { path: resolved, namespace: "ncode" };
          }

          return {
            errors: [
              {
                text: `Tidak bisa menemukan "${specifier}" dari ${args.importer || "entry"}.`,
              },
            ],
          };
        }

        if (isExternalSpecifier(specifier)) {
          return { path: specifier, external: true };
        }

        const packageName = packageNameFromSpecifier(specifier);
        const warnings = dependencies[packageName]
          ? undefined
          : [
              {
                text: `Paket "${packageName}" belum terpasang. Jalankan npm install ${packageName} agar versinya terkunci di package.json.`,
              },
            ];

        if (isReactSpecifier(specifier)) {
          return { path: specifier, external: true, warnings };
        }

        return {
          path: esmUrl(specifier, dependencies),
          external: true,
          warnings,
        };
      });

      build.onLoad({ filter: /.*/, namespace: "ncode" }, (args) => {
        const file = fileMap.get(args.path);

        if (!file) {
          return { errors: [{ text: `File tidak ditemukan: ${args.path}` }] };
        }

        return {
          contents: file.content,
          loader: loaderFor(args.path),
          resolveDir: dirname(args.path),
        };
      });
    },
  };

  try {
    await ensureEsbuild();

    const result = await esbuild.build({
      stdin: {
        contents: `import ${JSON.stringify(`/${normalizePath(entry)}`)};`,
        resolveDir: "/",
        sourcefile: "ncode-entry.js",
        loader: "js",
      },
      absWorkingDir: "/",
      bundle: true,
      write: false,
      outdir: "out",
      entryNames: "bundle",
      format: "esm",
      platform: "browser",
      target: ["es2020"],
      jsx: "automatic",
      jsxImportSource: "react",
      charset: "utf8",
      logLevel: "silent",
      sourcemap: "inline",
      sourcesContent: true,
      define: {
        "process.env.NODE_ENV": '"production"',
      },
      plugins: [plugin],
    });

    const outputs = result.outputFiles ?? [];
    const code = outputs
      .filter((file) => !file.path.endsWith(".css"))
      .map((file) => file.text)
      .join("\n");
    const css = outputs
      .filter((file) => file.path.endsWith(".css"))
      .map((file) => file.text)
      .join("\n");

    return {
      code,
      css,
      problems: [
        ...toProblems(result.errors, "error"),
        ...toProblems(result.warnings, "warning"),
      ],
    };
  } catch (error) {
    const failure = error as esbuild.BuildFailure;
    const problems = [
      ...toProblems(failure.errors ?? [], "error"),
      ...toProblems(failure.warnings ?? [], "warning"),
    ];

    if (problems.length === 0) {
      problems.push({
        id: nextProblemId(),
        severity: "error",
        message: failure.message || "Gagal membangun proyek.",
      });
    }

    return { code: "", css: "", problems };
  }
}
