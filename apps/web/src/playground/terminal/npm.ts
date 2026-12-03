import type { PlaygroundFile } from "@ncode/content";
import {
  packageNameFromSpecifier,
  readDependencyGroups,
} from "../dependencies";
import {
  applyDependencyGroups,
  asDependencyMap,
  basePackageData,
  parsePackageSpec,
  readPackageFile,
  writePackageFile,
} from "../packageJson";
import type { PackageSpec } from "../packageJson";
import type { TerminalOutput } from "../types";
import type { TerminalResult } from "./types";

function listDependencies(files: PlaygroundFile[]): TerminalResult {
  const { dependencies, devDependencies } = readDependencyGroups(files);
  const names = Object.keys(dependencies);
  const devNames = Object.keys(devDependencies);

  if (names.length === 0 && devNames.length === 0) {
    return {
      lines: [
        {
          kind: "muted",
          text: "Belum ada dependency. Coba: npm install react react-dom",
        },
      ],
    };
  }

  const lines: TerminalOutput[] = [{ kind: "output", text: "package.json" }];

  names.forEach((name, index) => {
    const last = index === names.length - 1 && devNames.length === 0;
    lines.push({
      kind: "output",
      text: `${last ? "└──" : "├──"} ${name}@${dependencies[name]}`,
    });
  });

  devNames.forEach((name, index) => {
    const last = index === devNames.length - 1;
    lines.push({
      kind: "muted",
      text: `${last ? "└──" : "├──"} ${name}@${devDependencies[name]} (dev)`,
    });
  });

  return { lines };
}

function installPackages(
  args: string[],
  files: PlaygroundFile[],
  projectTitle: string,
  forceDev: boolean
): TerminalResult {
  const specs = args.filter((arg) => !arg.startsWith("-"));
  const dev = forceDev || args.includes("-D") || args.includes("--save-dev");

  if (specs.length === 0) {
    return listDependencies(files);
  }

  const parsed: PackageSpec[] = [];

  for (const spec of specs) {
    const packageSpec = parsePackageSpec(spec);

    if (!packageSpec) {
      return {
        lines: [
          {
            kind: "error",
            text: `Nama paket tidak valid: "${spec}". Contoh: react, react-dom, lucide-react@0.460.0`,
          },
        ],
      };
    }

    parsed.push(packageSpec);
  }

  const existing = readPackageFile(files);

  if (existing.error) {
    return { lines: [{ kind: "error", text: existing.error }] };
  }

  const data = basePackageData(files, projectTitle);
  const groups = {
    dependencies: asDependencyMap(data.dependencies),
    devDependencies: asDependencyMap(data.devDependencies),
  };
  const target = dev ? groups.devDependencies : groups.dependencies;
  const other = dev ? groups.dependencies : groups.devDependencies;
  const lines: TerminalOutput[] = [
    {
      kind: "info",
      text: `Memasang ${parsed.length} paket ke ${dev ? "devDependencies" : "dependencies"}…`,
    },
  ];

  for (const spec of parsed) {
    delete other[spec.name];
    target[spec.name] = spec.version;
    lines.push({
      kind: "success",
      text: `+ ${spec.name}@${spec.version}`,
    });
  }

  applyDependencyGroups(data, groups.dependencies, groups.devDependencies);
  lines.push({
    kind: "muted",
    text: "package.json diperbarui. Versi ini dipakai preview lewat esm.sh saat kode dijalankan.",
  });

  return {
    lines,
    files: writePackageFile(files, data),
  };
}

function uninstallPackages(
  args: string[],
  files: PlaygroundFile[],
  projectTitle: string
): TerminalResult {
  const names = args.filter((arg) => !arg.startsWith("-"));

  if (names.length === 0) {
    return {
      lines: [
        {
          kind: "error",
          text: "Sebutkan paket yang mau dihapus. Contoh: npm uninstall react",
        },
      ],
    };
  }

  const existing = readPackageFile(files);

  if (existing.error) {
    return { lines: [{ kind: "error", text: existing.error }] };
  }

  const data = basePackageData(files, projectTitle);
  const groups = {
    dependencies: asDependencyMap(data.dependencies),
    devDependencies: asDependencyMap(data.devDependencies),
  };
  const lines: TerminalOutput[] = [];

  for (const rawName of names) {
    const name =
      parsePackageSpec(rawName)?.name ??
      packageNameFromSpecifier(rawName);
    let removed = false;

    if (name in groups.dependencies) {
      delete groups.dependencies[name];
      removed = true;
    }

    if (name in groups.devDependencies) {
      delete groups.devDependencies[name];
      removed = true;
    }

    lines.push(
      removed
        ? { kind: "success", text: `- ${name}` }
        : { kind: "muted", text: `${name} tidak terpasang.` }
    );
  }

  applyDependencyGroups(data, groups.dependencies, groups.devDependencies);

  return {
    lines: [
      ...lines,
      {
        kind: "muted",
        text: "package.json diperbarui. Import paket ini akan gagal sampai dipasang lagi.",
      },
    ],
    files: writePackageFile(files, data),
  };
}

function runScript(
  args: string[],
  files: PlaygroundFile[]
): TerminalResult {
  const script = args[0];

  if (!script) {
    return {
      lines: [{ kind: "error", text: "Gunakan: npm run <script>" }],
    };
  }

  const existing = readPackageFile(files);
  const scripts =
    existing.data?.scripts &&
    typeof existing.data.scripts === "object" &&
    !Array.isArray(existing.data.scripts)
      ? (existing.data.scripts as Record<string, unknown>)
      : {};

  if (typeof scripts[script] !== "string") {
    return {
      lines: [
        {
          kind: "error",
          text: `Script "${script}" tidak ada di package.json.`,
        },
      ],
    };
  }

  return {
    lines: [
      {
        kind: "info",
        text: `Script "${script}": ${String(scripts[script])}`,
      },
      {
        kind: "muted",
        text: "Terminal playground hanya mengelola dependency. Kode dijalankan lewat tombol Jalankan atau Ctrl+Enter.",
      },
    ],
  };
}

export function npmCommand(
  args: string[],
  files: PlaygroundFile[],
  projectTitle: string
): TerminalResult {
  const [subcommand, ...rest] = args;

  if (!subcommand) {
    return {
      lines: [
        {
          kind: "error",
          text: "Gunakan: npm install <paket>, npm uninstall <paket>, atau npm ls.",
        },
      ],
    };
  }

  switch (subcommand) {
    case "install":
    case "i":
    case "add":
      return installPackages(rest, files, projectTitle, false);
    case "uninstall":
    case "remove":
    case "rm":
    case "un":
      return uninstallPackages(rest, files, projectTitle);
    case "ls":
    case "list":
      return listDependencies(files);
    case "run":
    case "run-script":
      return runScript(rest, files);
    case "init": {
      const existing = readPackageFile(files);

      if (existing.data) {
        return { lines: [{ kind: "info", text: "package.json sudah ada." }] };
      }

      return {
        lines: [{ kind: "success", text: "package.json dibuat." }],
        files: writePackageFile(files, basePackageData(files, projectTitle)),
      };
    }
    default:
      return {
        lines: [
          {
            kind: "error",
            text: `Perintah npm "${subcommand}" belum didukung. Coba npm install, npm uninstall, atau npm ls.`,
          },
        ],
      };
  }
}
