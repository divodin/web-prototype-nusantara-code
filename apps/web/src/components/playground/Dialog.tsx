import { cx } from "@ncode/ui";
import type { FormEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "./Icon";

export interface PromptOptions {
  title: string;
  description?: string;
  label?: string;
  initialValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  validate?: (value: string) => string | null;
  onSubmit: (value: string) => string | null | void;
}

export interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger";
  onConfirm: () => void;
}

export type DialogRequest =
  | ({ kind: "prompt" } & PromptOptions)
  | ({ kind: "confirm" } & ConfirmOptions);

interface DialogProps {
  request: DialogRequest | null;
  onClose: () => void;
}

const FOCUSABLE =
  'button, input, textarea, select, a[href], [tabindex]:not([tabindex="-1"])';

export function Dialog({ request, onClose }: DialogProps) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();
  const errorId = useId();

  useEffect(() => {
    if (!request) {
      return;
    }

    restoreRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setValue(request.kind === "prompt" ? request.initialValue ?? "" : "");
    setError(null);

    const timer = window.setTimeout(() => {
      if (request.kind === "prompt") {
        inputRef.current?.focus();
        inputRef.current?.select();
      } else {
        confirmRef.current?.focus();
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);
      restoreRef.current?.focus();
    };
  }, [request]);

  useEffect(() => {
    if (!request) {
      return;
    }

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusables = cardRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);

      if (!focusables || focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, request]);

  if (!request) {
    return null;
  }

  const isPrompt = request.kind === "prompt";
  const danger = request.kind === "confirm" && request.tone === "danger";

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (request.kind === "prompt") {
      const localError = request.validate?.(value) ?? null;

      if (localError) {
        setError(localError);
        return;
      }

      const result = request.onSubmit(value);

      if (typeof result === "string" && result) {
        setError(result);
        return;
      }

      onClose();
      return;
    }

    request.onConfirm();
    onClose();
  };

  return (
    <div
      className="pg-dialog"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="pg-dialog__card"
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={request.description ? descriptionId : undefined}
      >
        <div className="pg-dialog__head">
          <span
            className={cx("pg-dialog__icon", danger && "is-danger")}
            aria-hidden="true"
          >
            <Icon
              name={isPrompt ? "pencil" : danger ? "warning" : "info"}
              size={16}
            />
          </span>
          <h2 id={titleId}>{request.title}</h2>
        </div>

        {request.description ? (
          <p className="pg-dialog__desc" id={descriptionId}>
            {request.description}
          </p>
        ) : null}

        <form onSubmit={submit}>
          {isPrompt ? (
            <label className="pg-dialog__field">
              <span>{request.label ?? "Nama"}</span>
              <input
                ref={inputRef}
                value={value}
                onChange={(event) => {
                  setValue(event.target.value);
                  setError(null);
                }}
                placeholder={request.placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                spellCheck={false}
                autoComplete="off"
              />
            </label>
          ) : null}

          {error ? (
            <p className="pg-dialog__error" id={errorId} role="alert">
              {error}
            </p>
          ) : null}

          <div className="pg-dialog__actions">
            <button
              className="pg-dialog__button"
              type="button"
              onClick={onClose}
            >
              {request.cancelLabel ?? "Batal"}
            </button>
            <button
              className={cx(
                "pg-dialog__button",
                "is-primary",
                danger && "is-danger"
              )}
              type="submit"
              ref={confirmRef}
            >
              {request.confirmLabel ?? (isPrompt ? "Simpan" : "Lanjutkan")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
