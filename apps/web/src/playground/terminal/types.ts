import type { PlaygroundFile } from "@ncode/content";
import type { TerminalOutput } from "../types";

export interface TerminalResult {
  lines: TerminalOutput[];
  files?: PlaygroundFile[];
  clear?: boolean;
}
