import { cx } from "@ncode/ui";
import { Link } from "react-router-dom";
import type { ThemeMode } from "../../hooks/useTheme";
import type { SidebarView } from "../../playground/types";
import { Icon } from "./Icon";

interface ActivityBarProps {
  sidebarOpen: boolean;
  sidebarView: SidebarView;
  theme: ThemeMode;
  onSelect: (view: SidebarView) => void;
  onToggleTheme: () => void;
}

export function ActivityBar({
  sidebarOpen,
  sidebarView,
  theme,
  onSelect,
  onToggleTheme,
}: ActivityBarProps) {
  return (
    <nav className="pg-activity" aria-label="Panel samping">
      <button
        className={cx(
          "pg-activity__button",
          sidebarOpen && sidebarView === "explorer" && "is-active"
        )}
        type="button"
        title="Explorer (Ctrl+B)"
        aria-label="Buka explorer file"
        aria-pressed={sidebarOpen && sidebarView === "explorer"}
        onClick={() => onSelect("explorer")}
      >
        <Icon name="files" size={20} />
      </button>
      <button
        className={cx(
          "pg-activity__button",
          sidebarOpen && sidebarView === "search" && "is-active"
        )}
        type="button"
        title="Cari di semua file (Ctrl+Shift+F)"
        aria-label="Cari di semua file"
        aria-pressed={sidebarOpen && sidebarView === "search"}
        onClick={() => onSelect("search")}
      >
        <Icon name="search" size={20} />
      </button>
      <div className="pg-activity__spacer" />
      <button
        className="pg-activity__button"
        type="button"
        title={theme === "dark" ? "Mode terang" : "Mode gelap"}
        aria-label={
          theme === "dark" ? "Beralih ke mode terang" : "Beralih ke mode gelap"
        }
        onClick={onToggleTheme}
      >
        <Icon name={theme === "dark" ? "sun" : "moon"} size={19} />
      </button>
      <Link
        className="pg-activity__button"
        to="/"
        title="Kembali ke beranda"
        aria-label="Kembali ke beranda"
      >
        <Icon name="home" size={19} />
      </Link>
    </nav>
  );
}
