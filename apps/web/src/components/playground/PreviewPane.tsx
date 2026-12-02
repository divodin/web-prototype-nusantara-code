import type { RefObject } from "react";
import { useState } from "react";
import type { BuildProblem } from "../../playground/types";
import { Icon } from "./Icon";

type Device = "responsive" | "tablet" | "phone";

interface PreviewPaneProps {
  srcDoc: string;
  runId: number;
  width: number;
  building: boolean;
  hasErrors: boolean;
  stale: boolean;
  autoRun: boolean;
  firstError?: BuildProblem;
  iframeRef: RefObject<HTMLIFrameElement | null>;
  onRun: () => void;
  onToggleAutoRun: (value: boolean) => void;
  onOpenProblems: () => void;
}

const DEVICE_WIDTH: Record<Device, string> = {
  responsive: "100%",
  tablet: "768px",
  phone: "390px",
};

export function PreviewPane({
  srcDoc,
  runId,
  width,
  building,
  hasErrors,
  stale,
  autoRun,
  firstError,
  iframeRef,
  onRun,
  onToggleAutoRun,
  onOpenProblems,
}: PreviewPaneProps) {
  const [device, setDevice] = useState<Device>("responsive");

  const status = building
    ? "Membangun…"
    : hasErrors
      ? "Build gagal"
      : stale
        ? "Belum dijalankan"
        : "Live";

  return (
    <section
      className="pg-preview"
      style={{ width }}
      aria-label="Preview hasil kode"
    >
      <div className="pg-panel__head pg-preview__head">
        <div className="pg-preview__title">
          <Icon name="eye" size={15} />
          <span>Preview</span>
          <span
            className={
              building
                ? "pg-preview__status is-building"
                : hasErrors
                  ? "pg-preview__status is-error"
                  : stale
                    ? "pg-preview__status is-stale"
                    : "pg-preview__status is-live"
            }
            aria-live="polite"
          >
            {status}
          </span>
        </div>

        <div className="pg-preview__actions">
          <label className="pg-switch" title="Jalankan ulang otomatis saat kode berubah">
            <input
              type="checkbox"
              checked={autoRun}
              onChange={(event) => onToggleAutoRun(event.target.checked)}
            />
            <span>Auto</span>
          </label>

          <div className="pg-device" role="group" aria-label="Lebar preview">
            <button
              type="button"
              className={device === "responsive" ? "is-active" : undefined}
              title="Lebar penuh"
              aria-label="Lebar penuh"
              aria-pressed={device === "responsive"}
              onClick={() => setDevice("responsive")}
            >
              <Icon name="monitor" size={14} />
            </button>
            <button
              type="button"
              className={device === "tablet" ? "is-active" : undefined}
              title="Tablet 768px"
              aria-label="Preview tablet 768 piksel"
              aria-pressed={device === "tablet"}
              onClick={() => setDevice("tablet")}
            >
              <Icon name="monitor" size={12} />
            </button>
            <button
              type="button"
              className={device === "phone" ? "is-active" : undefined}
              title="Ponsel 390px"
              aria-label="Preview ponsel 390 piksel"
              aria-pressed={device === "phone"}
              onClick={() => setDevice("phone")}
            >
              <Icon name="phone" size={13} />
            </button>
          </div>

          <button
            className="pg-icon-button pg-icon-button--small"
            type="button"
            title="Jalankan ulang (Ctrl+Enter)"
            aria-label="Jalankan ulang preview"
            onClick={onRun}
          >
            <Icon name="refresh" size={14} />
          </button>
        </div>
      </div>

      {building ? <div className="pg-progress" aria-hidden="true" /> : null}

      <div className="pg-preview__body">
        <div
          className="pg-preview__frame-wrap"
          style={{ width: DEVICE_WIDTH[device] }}
        >
          <iframe
            key={runId}
            ref={iframeRef}
            className="pg-preview__frame"
            title="Preview kode playground"
            sandbox="allow-scripts allow-forms"
            referrerPolicy="no-referrer"
            srcDoc={srcDoc}
          />
        </div>

        {hasErrors ? (
          <div className="pg-preview__error" role="alert">
            <Icon name="error" size={18} />
            <div>
              <strong>Build gagal</strong>
              <p>{firstError?.message ?? "Periksa panel Problems untuk detail."}</p>
              <button type="button" onClick={onOpenProblems}>
                Lihat Problems
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
