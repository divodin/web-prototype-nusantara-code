import type { PlaygroundFile } from "@ncode/content";
import type { TerminalResult } from "./types";

const MAX_OUTPUT = 4000;

export function listFiles(files: PlaygroundFile[]): TerminalResult {
  if (files.length === 0) {
    return { lines: [{ kind: "muted", text: "Proyek belum punya file." }] };
  }

  return {
    lines: files.map((file) => ({
      kind: "output" as const,
      text: file.path,
    })),
  };
}

export function catFile(args: string[], files: PlaygroundFile[]): TerminalResult {
  const path = args[0];

  if (!path) {
    return { lines: [{ kind: "error", text: "Gunakan: cat <file>" }] };
  }

  const file = files.find((item) => item.path === path);

  if (!file) {
    return {
      lines: [{ kind: "error", text: `File tidak ditemukan: ${path}` }],
    };
  }

  const content = file.content.slice(0, MAX_OUTPUT);

  return {
    lines: [
      {
        kind: "output",
        text:
          content +
          (file.content.length > MAX_OUTPUT ? "\n… (dipotong)" : ""),
      },
    ],
  };
}
