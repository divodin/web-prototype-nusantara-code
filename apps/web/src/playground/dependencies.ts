import type { PlaygroundFile } from "@ncode/content";

export type DependencyMap = Record<string, string>;

export interface DependencyGroups {
  dependencies: DependencyMap;
  devDependencies: DependencyMap;
}

const PACKAGE_FILE = "package.json";

const PACKAGE_NAME =
  /^(@[a-z0-9-~][a-z0-9-._~]*\/)?[a-z0-9-~][a-z0-9-._~]*$/i;

export function isValidPackageName(name: string): boolean {
  return name.length <= 214 && PACKAGE_NAME.test(name);
}

function readGroup(value: unknown): DependencyMap {
  const group: DependencyMap = {};

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return group;
  }

  for (const [name, version] of Object.entries(value)) {
    if (typeof version === "string") {
      group[name] = version;
    }
  }

  return group;
}

export function readDependencyGroups(
  files: PlaygroundFile[]
): DependencyGroups {
  const file = files.find((item) => item.path === PACKAGE_FILE);

  if (!file) {
    return { dependencies: {}, devDependencies: {} };
  }

  try {
    const parsed = JSON.parse(file.content) as Record<string, unknown>;

    return {
      dependencies: readGroup(parsed.dependencies),
      devDependencies: readGroup(parsed.devDependencies),
    };
  } catch {
    return { dependencies: {}, devDependencies: {} };
  }
}

export function readDependencies(files: PlaygroundFile[]): DependencyMap {
  const { dependencies, devDependencies } = readDependencyGroups(files);

  return { ...devDependencies, ...dependencies };
}

export function packageNameFromSpecifier(specifier: string): string {
  if (specifier.startsWith("@")) {
    const [scope, name] = specifier.split("/");
    return name ? `${scope}/${name}` : specifier;
  }

  return specifier.split("/")[0] ?? specifier;
}

function hasVersion(version?: string): version is string {
  return Boolean(version) && version !== "latest" && version !== "*";
}

export function dependencyUrl(
  specifier: string,
  dependencies: DependencyMap
): string {
  const name = packageNameFromSpecifier(specifier);
  const version = dependencies[name];

  if (!hasVersion(version)) {
    return `https://esm.sh/${specifier}`;
  }

  if (specifier === name) {
    return `https://esm.sh/${name}@${version}`;
  }

  return `https://esm.sh/${name}@${version}/${specifier.slice(name.length + 1)}`;
}

export function esmUrl(
  specifier: string,
  dependencies: DependencyMap
): string {
  const url = dependencyUrl(specifier, dependencies);
  const name = packageNameFromSpecifier(specifier);
  const react = dependencies.react;

  if (
    name === "react" ||
    name === "react-dom" ||
    !hasVersion(react)
  ) {
    return url;
  }

  const params = [`deps=react@${encodeURIComponent(react)}`];

  if (hasVersion(dependencies["react-dom"])) {
    params.push(
      `react-dom@${encodeURIComponent(dependencies["react-dom"])}`
    );
  }

  return `${url}?${params.join("&")}`;
}
