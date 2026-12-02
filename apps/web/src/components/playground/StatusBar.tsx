import type { CursorPosition } from "../../playground/types";
import { Icon } from "./Icon";

interface StatusBarProps {
  fileCount: number;
  tabCount: number;
  errorCount: number;
  warningCount: number;
  logCount: number;
  terminalCount: number;
  saveLabel: string;
  saveError: boolean;
  language: string;
  cursor: CursorPosition;
  onOpenProblems: () => void;
  onOpenConsole: () => void;
  onOpenTerminal: () => void;
}

export function StatusBar({
  fileCount,
  tabCount,
  errorCount,
  warningCount,
  logCount,
  terminalCount,
  saveLabel,
  saveError,
  language,
  cursor,
  onOpenProblems,
  onOpenConsole,
  onOpenTerminal,
}: StatusBarProps) {
  return (
    <footer className="pg-status" aria-label="Status editor">
      <div className="pg-status__group">
        <span className="pg-status__detail">
          <Icon name="branch" size={13} />
        </span>
        <span className="pg-status__detail">main</span>
        <span className="pg-status__divider pg-status__detail" aria-hidden="true" />
        <span>
          {fileCount} file · {tabCount} tab
        </span>
      </div>

      <div className="pg-status__group pg-status__group--center">
        <button type="button" onClick={onOpenProblems}>
          <Icon name="error" size={12} />
          {errorCount}
          <Icon name="warning" size={12} />
          {warningCount}
        </button>
        <button type="button" onClick={onOpenConsole}>
          <Icon name="console" size={12} />
          Console {logCount}
        </button>
        <button type="button" onClick={onOpenTerminal}>
          <Icon name="terminal" size={12} />
          Terminal {terminalCount}
        </button>
      </div>

      <div className="pg-status__group">
        <span className={saveError ? "is-error" : undefined}>{saveLabel}</span>
        <span className="pg-status__detail">Spasi: 2</span>
        <span className="pg-status__detail">UTF-8</span>
        <span className="pg-status__detail">LF</span>
        <span className="pg-status__detail">{language}</span>
        <span>
          Baris {cursor.line}, Kol {cursor.column}
        </span>
      </div>
    </footer>
  );
}
