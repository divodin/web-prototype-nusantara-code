import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import type { TerminalLine } from "../../playground/types";
import { Icon } from "./Icon";

interface TerminalPanelProps {
  lines: TerminalLine[];
  cwd: string;
  onCommand: (command: string) => void;
  onClear: () => void;
}

export function TerminalPanel({
  lines,
  cwd,
  onCommand,
  onClear,
}: TerminalPanelProps) {
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const body = bodyRef.current;

    if (body) {
      body.scrollTop = body.scrollHeight;
    }
  }, [lines]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = () => {
    const command = value.trim();

    if (!command) {
      return;
    }

    onCommand(command);
    setHistory((current) => [...current, command].slice(-50));
    setHistoryIndex(null);
    setValue("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submit();
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      if (history.length === 0) {
        return;
      }

      const next =
        historyIndex === null
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(next);
      setValue(history[next] ?? "");
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      if (historyIndex === null) {
        return;
      }

      const next = historyIndex + 1;

      if (next >= history.length) {
        setHistoryIndex(null);
        setValue("");
        return;
      }

      setHistoryIndex(next);
      setValue(history[next] ?? "");
      return;
    }

    if (event.ctrlKey && event.key.toLowerCase() === "l") {
      event.preventDefault();
      onClear();
    }
  };

  return (
    <div className="pg-terminal">
      <div className="pg-terminal__bar">
        <span>
          Terminal dependency · <code>npm install &lt;paket&gt;</code>
        </span>
        <button
          className="pg-icon-button pg-icon-button--small"
          type="button"
          title="Bersihkan terminal"
          aria-label="Bersihkan terminal"
          disabled={lines.length === 0}
          onClick={onClear}
        >
          <Icon name="trash" size={13} />
        </button>
      </div>

      <div
        className="pg-terminal__body"
        ref={bodyRef}
        role="log"
        aria-live="polite"
      >
        {lines.length === 0 ? (
          <p className="pg-terminal__welcome">
            Terminal siap. Ketik <code>help</code> untuk daftar perintah, atau
            pasang paket dengan <code>npm install react</code>.
          </p>
        ) : null}

        {lines.map((line) => (
          <div className={`pg-terminal__line is-${line.kind}`} key={line.id}>
            {line.kind === "input" ? (
              <span className="pg-terminal__prompt" aria-hidden="true">
                {cwd} $
              </span>
            ) : null}
            <span className="pg-terminal__text">{line.text}</span>
          </div>
        ))}

        <form
          className="pg-terminal__form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <span className="pg-terminal__prompt" aria-hidden="true">
            {cwd} $
          </span>
          <input
            ref={inputRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Perintah terminal"
            placeholder="npm install react"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
        </form>
      </div>
    </div>
  );
}
