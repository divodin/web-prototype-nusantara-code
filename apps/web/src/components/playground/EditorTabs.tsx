import { basename, fileBadge } from "../../playground/paths";
import { Icon } from "./Icon";

interface EditorTabsProps {
  openPaths: string[];
  activePath: string;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}

export function EditorTabs({
  openPaths,
  activePath,
  onSelect,
  onClose,
}: EditorTabsProps) {
  return (
    <div className="pg-tabs" role="tablist" aria-label="File yang terbuka">
      {openPaths.map((path) => {
        const badge = fileBadge(path);
        const isActive = path === activePath;

        return (
          <div
            className={isActive ? "pg-tab is-active" : "pg-tab"}
            key={path}
          >
            <button
              className="pg-tab__label"
              type="button"
              role="tab"
              aria-selected={isActive}
              title={path}
              onClick={() => onSelect(path)}
            >
              <span className={`pg-file-badge is-${badge.tone}`} aria-hidden="true">
                {badge.label}
              </span>
              <span className="pg-tab__name">{basename(path)}</span>
            </button>
            <button
              className="pg-tab__close"
              type="button"
              aria-label={`Tutup ${basename(path)}`}
              title={`Tutup ${basename(path)}`}
              onClick={() => onClose(path)}
            >
              <Icon name="close" size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
