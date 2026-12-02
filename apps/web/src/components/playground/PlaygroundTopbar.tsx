import { playgrounds } from "@ncode/content";
import type { ChangeEvent } from "react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import type { ThemeMode } from "../../hooks/useTheme";
import type { ProjectDraft } from "../../playground/types";
import { Icon } from "./Icon";

interface PlaygroundTopbarProps {
  project: ProjectDraft;
  isCustomProject: boolean;
  theme: ThemeMode;
  fullscreen: boolean;
  building: boolean;
  onSelectTemplate: (event: ChangeEvent<HTMLSelectElement>) => void;
  onRun: () => void;
  onSave: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  onToggleFullscreen: () => void;
  onToggleTheme: () => void;
}

export function PlaygroundTopbar({
  project,
  isCustomProject,
  theme,
  fullscreen,
  building,
  onSelectTemplate,
  onRun,
  onSave,
  onExport,
  onImport,
  onReset,
  onToggleFullscreen,
  onToggleTheme,
}: PlaygroundTopbarProps) {
  const importRef = useRef<HTMLInputElement>(null);

  const closeMenu = (target: HTMLElement) => {
    target.closest("details")?.removeAttribute("open");
  };

  const handleImportChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (file) {
      onImport(file);
    }
  };

  return (
    <header className="pg-topbar">
      <Link className="pg-brand" to="/" title="Kembali ke beranda">
        <span className="pg-brand__mark">N</span>
        <span className="pg-brand__name">NUSANTARA CODE</span>
        <span className="pg-brand__badge">playground</span>
      </Link>

      <div className="pg-topbar__project">
        <label className="pg-topbar__label" htmlFor="pg-template">
          Proyek
        </label>
        <select
          className="pg-select"
          id="pg-template"
          value={project.id}
          onChange={onSelectTemplate}
        >
          {playgrounds.map((template) => (
            <option key={template.slug} value={template.slug}>
              {template.slug === project.id ? project.title : template.title}
            </option>
          ))}
          {isCustomProject ? (
            <option value={project.id}>{project.title} (impor)</option>
          ) : null}
        </select>
        <span className="pg-topbar__entry" title="File entry preview">
          {project.entry}
        </span>
      </div>

      <div className="pg-topbar__actions">
        <button
          className="pg-run"
          type="button"
          onClick={onRun}
          disabled={building}
          title="Jalankan preview (Ctrl+Enter)"
        >
          <Icon name="play" size={14} />
          <span>Jalankan</span>
        </button>

        <button
          className="pg-icon-button pg-topbar__desktop"
          type="button"
          onClick={onSave}
          title="Simpan draf (Ctrl+S)"
          aria-label="Simpan draf"
        >
          <Icon name="save" size={16} />
        </button>
        <button
          className="pg-icon-button pg-topbar__desktop"
          type="button"
          onClick={onExport}
          title="Ekspor proyek ke JSON"
          aria-label="Ekspor proyek"
        >
          <Icon name="download" size={16} />
        </button>
        <button
          className="pg-icon-button pg-topbar__desktop"
          type="button"
          onClick={() => importRef.current?.click()}
          title="Impor proyek dari JSON"
          aria-label="Impor proyek"
        >
          <Icon name="upload" size={16} />
        </button>
        <button
          className="pg-icon-button pg-topbar__desktop"
          type="button"
          onClick={onReset}
          title="Reset ke template awal"
          aria-label="Reset proyek"
        >
          <Icon name="reset" size={16} />
        </button>
        <details className="pg-more">
          <summary
            className="pg-icon-button pg-more__summary"
            title="Menu proyek"
            aria-label="Menu proyek"
          >
            <Icon name="more" size={18} />
          </summary>
          <div className="pg-more__menu">
            <button
              type="button"
              onClick={(event) => {
                onSave();
                closeMenu(event.currentTarget);
              }}
            >
              <Icon name="save" size={14} />
              Simpan draf
            </button>
            <button
              type="button"
              onClick={(event) => {
                onExport();
                closeMenu(event.currentTarget);
              }}
            >
              <Icon name="download" size={14} />
              Ekspor JSON
            </button>
            <button
              type="button"
              onClick={(event) => {
                importRef.current?.click();
                closeMenu(event.currentTarget);
              }}
            >
              <Icon name="upload" size={14} />
              Impor JSON
            </button>
            <button
              type="button"
              onClick={(event) => {
                onReset();
                closeMenu(event.currentTarget);
              }}
            >
              <Icon name="reset" size={14} />
              Reset template
            </button>
          </div>
        </details>
        <span className="pg-topbar__divider" aria-hidden="true" />
        <button
          className="pg-icon-button"
          type="button"
          onClick={onToggleFullscreen}
          title={fullscreen ? "Keluar layar penuh (F11)" : "Layar penuh (F11)"}
          aria-label={fullscreen ? "Keluar layar penuh" : "Masuk layar penuh"}
          aria-pressed={fullscreen}
        >
          <Icon name={fullscreen ? "compress" : "expand"} size={16} />
        </button>
        <button
          className="pg-icon-button"
          type="button"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Mode terang" : "Mode gelap"}
          aria-label={
            theme === "dark"
              ? "Beralih ke mode terang"
              : "Beralih ke mode gelap"
          }
        >
          <Icon name={theme === "dark" ? "sun" : "moon"} size={16} />
        </button>
        <Link
          className="pg-icon-button pg-topbar__desktop"
          to="/"
          title="Kembali ke beranda"
          aria-label="Kembali ke beranda"
        >
          <Icon name="home" size={16} />
        </Link>
      </div>

      <input
        ref={importRef}
        className="pg-hidden-input"
        type="file"
        accept="application/json,.json"
        onChange={handleImportChange}
      />
    </header>
  );
}
