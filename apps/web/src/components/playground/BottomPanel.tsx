import { useEffect, useRef } from "react";
import type {
  BuildProblem,
  ConsoleEntry,
  PanelTab,
  TerminalLine,
} from "../../playground/types";
import { Icon } from "./Icon";
import { TerminalPanel } from "./TerminalPanel";

interface BottomPanelProps {
  logs: ConsoleEntry[];
  problems: BuildProblem[];
  terminalLines: TerminalLine[];
  terminalCwd: string;
  activeTab: PanelTab;
  height: number;
  onTabChange: (tab: PanelTab) => void;
  onClearLogs: () => void;
  onClearTerminal: () => void;
  onTerminalCommand: (command: string) => void;
  onOpenProblem: (problem: BuildProblem) => void;
  onClose: () => void;
}

export function BottomPanel({
  logs,
  problems,
  terminalLines,
  terminalCwd,
  activeTab,
  height,
  onTabChange,
  onClearLogs,
  onClearTerminal,
  onTerminalCommand,
  onOpenProblem,
  onClose,
}: BottomPanelProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const errorCount = problems.filter(
    (problem) => problem.severity === "error"
  ).length;

  useEffect(() => {
    if (activeTab === "console" && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [logs, activeTab]);

  return (
    <section
      className="pg-panel"
      style={{ height }}
      aria-label="Console, masalah, dan terminal"
    >
      <div className="pg-panel__head">
        <div className="pg-panel__tabs" role="tablist" aria-label="Panel bawah">
          <button
            className={
              activeTab === "console" ? "pg-panel__tab is-active" : "pg-panel__tab"
            }
            type="button"
            role="tab"
            aria-selected={activeTab === "console"}
            onClick={() => onTabChange("console")}
          >
            <Icon name="console" size={14} />
            Console
            <span className="pg-panel__count">{logs.length}</span>
          </button>
          <button
            className={
              activeTab === "problems"
                ? "pg-panel__tab is-active"
                : "pg-panel__tab"
            }
            type="button"
            role="tab"
            aria-selected={activeTab === "problems"}
            onClick={() => onTabChange("problems")}
          >
            <Icon name="warning" size={14} />
            Problems
            <span
              className={
                errorCount > 0
                  ? "pg-panel__count is-error"
                  : "pg-panel__count"
              }
            >
              {problems.length}
            </span>
          </button>
          <button
            className={
              activeTab === "terminal"
                ? "pg-panel__tab is-active"
                : "pg-panel__tab"
            }
            type="button"
            role="tab"
            aria-selected={activeTab === "terminal"}
            onClick={() => onTabChange("terminal")}
          >
            <Icon name="terminal" size={14} />
            Terminal
            {terminalLines.length > 0 ? (
              <span className="pg-panel__count">{terminalLines.length}</span>
            ) : null}
          </button>
        </div>

        <div className="pg-panel__actions">
          {activeTab === "console" ? (
            <button
              className="pg-icon-button pg-icon-button--small"
              type="button"
              title="Bersihkan console"
              aria-label="Bersihkan console"
              disabled={logs.length === 0}
              onClick={onClearLogs}
            >
              <Icon name="trash" size={14} />
            </button>
          ) : null}
          <button
            className="pg-icon-button pg-icon-button--small"
            type="button"
            title="Tutup panel (Ctrl+J)"
            aria-label="Tutup panel bawah"
            onClick={onClose}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      </div>

      {activeTab === "terminal" ? (
        <TerminalPanel
          lines={terminalLines}
          cwd={terminalCwd}
          onCommand={onTerminalCommand}
          onClear={onClearTerminal}
        />
      ) : activeTab === "console" ? (
        logs.length > 0 ? (
          <ol className="pg-console" ref={listRef} aria-live="polite">
            {logs.map((entry) => (
              <li className={`pg-console__row is-${entry.level}`} key={entry.id}>
                <span className="pg-console__time">{entry.time}</span>
                <span className="pg-console__level">{entry.level}</span>
                <code className="pg-console__message">{entry.message}</code>
              </li>
            ))}
          </ol>
        ) : (
          <div className="pg-panel__empty">
            <Icon name="console" size={20} />
            <p>
              Console kosong. Jalankan kode untuk melihat <code>console.log</code>,
              error runtime, atau pesan dari preview.
            </p>
          </div>
        )
      ) : problems.length > 0 ? (
        <ul className="pg-problems">
          {problems.map((problem) => {
            const location =
              problem.file !== undefined
                ? `${problem.file}${problem.line ? `:${problem.line}` : ""}${
                    problem.column ? `:${problem.column}` : ""
                  }`
                : null;

            return (
              <li className={`pg-problem is-${problem.severity}`} key={problem.id}>
                <Icon
                  name={problem.severity === "error" ? "error" : "warning"}
                  size={15}
                />
                <button
                  type="button"
                  disabled={!problem.file}
                  onClick={() => onOpenProblem(problem)}
                >
                  <span className="pg-problem__message">{problem.message}</span>
                  {location ? (
                    <span className="pg-problem__location">{location}</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="pg-panel__empty">
          <Icon name="check" size={20} />
          <p>Tidak ada masalah. Build terakhir bersih.</p>
        </div>
      )}
    </section>
  );
}
