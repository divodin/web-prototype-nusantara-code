import type { PlaygroundFile } from "@ncode/content";
import type { DependencyMap } from "./dependencies";
import { isValidPackageName } from "./dependencies";

export const PACKAGE_FILE = "package.json";

export interface PackageSpec {
  name: string;
  version: string;
}

export interface PackageFileResult {
  data: Record<string, unknown> | null;
  error?: string;
}

export function asDependencyMap(value: unknown): DependencyMap {
  const map: DependencyMap = {};

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return map;
  }

  for (const [name, version] of Object.entries(value)) {
    if (typeof version === "string") {
      map[name] = version;
    }
  }

  return map;
}

function sortDependencyMap(map: DependencyMap): DependencyMap {
  return Object.fromEntries(
    Object.entries(map).sort(([a], [b]) => a.localeCompare(b, "en"))
  );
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

export function parsePackageSpec(raw: string): PackageSpec | null {
  const trimmed = raw.trim();

  if (!trimmed) {
    return null;
  }

  const at = trimmed.lastIndexOf("@");
  const name = at > 0 ? trimmed.slice(0, at) : trimmed;
  const rawVersion = at > 0 ? trimmed.slice(at + 1) : "";

  if (!isValidPackageName(name)) {
    return null;
  }

  if (rawVersion && !/^[A-Za-z0-9.^~<>=*|+\-\s]+$/.test(rawVersion)) {
    return null;
  }

  return { name, version: rawVersion || "latest" };
}

export function readPackageFile(files: PlaygroundFile[]): PackageFileResult {
  const file = files.find((item) => item.path === PACKAGE_FILE);

  if (!file) {
    return { data: null };
  }

  try {
    const parsed = JSON.parse(file.content) as unknown;

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        data: null,
        error: "package.json harus berupa objek JSON.",
      };
    }

    return { data: parsed as Record<string, unknown> };
  } catch {
    return {
      data: null,
      error: "package.json bukan JSON yang valid. Perbaiki dulu di editor.",
    };
  }
}

export function writePackageFile(
  files: PlaygroundFile[],
  data: Record<string, unknown>
): PlaygroundFile[] {
  const content = `${JSON.stringify(data, null, 2)}\n`;
  const index = files.findIndex((file) => file.path === PACKAGE_FILE);

  if (index === -1) {
    return [...files, { path: PACKAGE_FILE, content }];
  }

  return files.map((file, fileIndex) =>
    fileIndex === index ? { ...file, content } : file
  );
}

export function basePackageData(
  files: PlaygroundFile[],
  projectTitle: string
): Record<string, unknown> {
  const existing = readPackageFile(files);

  if (existing.data) {
    return { ...existing.data };
  }

  return {
    name: slugify(projectTitle),
    version: "0.0.0",
    private: true,
  };
}

export function applyDependencyGroups(
  data: Record<string, unknown>,
  dependencies: DependencyMap,
  devDependencies: DependencyMap
): void {
  if (Object.keys(dependencies).length > 0) {
    data.dependencies = sortDependencyMap(dependencies);
  } else {
    delete data.dependencies;
  }

  if (Object.keys(devDependencies).length > 0) {
    data.devDependencies = sortDependencyMap(devDependencies);
  } else {
    delete data.devDependencies;
  }
}
