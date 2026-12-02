import type { MobileView } from "../../playground/types";
import { Icon } from "./Icon";

interface MobileTabsProps {
  sidebarOpen: boolean;
  mobileView: MobileView;
  errorCount: number;
  logCount: number;
  onToggleFiles: () => void;
  onView: (view: MobileView) => void;
  onOpenPanel: () => void;
}

export function MobileTabs({
  sidebarOpen,
  mobileView,
  errorCount,
  logCount,
  onToggleFiles,
  onView,
  onOpenPanel,
}: MobileTabsProps) {
  const panelBadge = errorCount > 0 ? errorCount : logCount;

  return (
    <div className="pg-mobile-tabs" role="tablist" aria-label="Tampilan playground">
      <button
        className={sidebarOpen ? "is-open" : undefined}
        type="button"
        aria-expanded={sidebarOpen}
        aria-controls="pg-sidebar"
        onClick={onToggleFiles}
      >
        <Icon name="files" size={15} />
        File
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!sidebarOpen && mobileView === "code"}
        onClick={() => onView("code")}
      >
        <Icon name="code" size={15} />
        Kode
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!sidebarOpen && mobileView === "preview"}
        onClick={() => onView("preview")}
      >
        <Icon name="eye" size={15} />
        Preview
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!sidebarOpen && mobileView === "console"}
        onClick={onOpenPanel}
      >
        <Icon name="terminal" size={15} />
        Panel
        {panelBadge > 0 ? (
          <span
            className={
              errorCount > 0
                ? "pg-mobile-tabs__badge is-error"
                : "pg-mobile-tabs__badge"
            }
          >
            {panelBadge}
          </span>
        ) : null}
      </button>
    </div>
  );
}
