import type { PlaygroundFile } from "@ncode/content";

export type ConsoleLevel = "log" | "info" | "warn" | "error";

export interface ConsoleEntry {
  id: number;
  level: ConsoleLevel;
  message: string;
  time: string;
}

export type ProblemSeverity = "error" | "warning";

export interface BuildProblem {
  id: string;
  severity: ProblemSeverity;
  message: string;
  file?: string;
  line?: number;
  column?: number;
}

export interface BuildResult {
  html: string;
  problems: BuildProblem[];
}

export interface ProjectDraft {
  id: string;
  title: string;
  entry: string;
  files: PlaygroundFile[];
  openPaths: string[];
  activePath: string;
  updatedAt: string;
}

export type SidebarView = "explorer" | "search";
export type PanelTab = "console" | "problems" | "terminal";
export type MobileView = "code" | "preview" | "console";

export type TerminalLineKind =
  | "input"
  | "output"
  | "info"
  | "success"
  | "error"
  | "muted";

export interface TerminalLine {
  id: number;
  kind: TerminalLineKind;
  text: string;
}

export interface TerminalOutput {
  kind: TerminalLineKind;
  text: string;
}

export interface CursorPosition {
  line: number;
  column: number;
}

export interface SearchMatch {
  path: string;
  line: number;
  column: number;
  preview: string;
}
