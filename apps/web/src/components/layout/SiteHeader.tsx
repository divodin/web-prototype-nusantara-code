import { site } from "@ncode/content";
import { cx } from "@ncode/ui";
import { Link, useLocation } from "react-router-dom";
import { useActiveSection } from "../../hooks/useActiveSection";
import { useTheme } from "../../hooks/useTheme";

const sectionIds = site.nav
  .filter((item) => !item.href)
  .map((item) => item.id);

interface SiteHeaderProps {
  variant?: "home" | "roadmap" | "blog" | "projects" | "playground";
}

function ThemeIcon({ isDark }: { isDark: boolean }) {
  if (isDark) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  );
}

export function SiteHeader({ variant = "home" }: SiteHeaderProps) {
  const isSubpage = variant !== "home";
  const activeSection = useActiveSection(sectionIds, !isSubpage);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const toggleLabel = isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap";
  const location = useLocation();
  const isRouteActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(`${href}/`);

  return (
    <header className="site-header">
      <Link className="logo" to="/" aria-label="Nusantara Code: beranda">
        NUSANTARA CODE
      </Link>

      <div className="site-header__actions">
        <nav className="site-nav" aria-label="Navigasi utama">
          {site.nav.map((item) => {
            const isRouteItem = Boolean(item.href);
            const isActive = item.href
              ? isRouteActive(item.href)
              : !isSubpage && activeSection === item.id;

            let current: "page" | "location" | undefined;

            if (isRouteItem) {
              current = isActive ? "page" : undefined;
            } else if (variant === "roadmap") {
              current = item.id === "roadmap" ? "page" : undefined;
            } else {
              current = isActive ? "location" : undefined;
            }

            return (
              <Link
                key={item.id}
                to={item.href ?? (isSubpage ? `/#${item.id}` : `#${item.id}`)}
                className={cx(isActive && "is-active")}
                aria-current={current}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          className="theme-toggle"
          type="button"
          onClick={toggleTheme}
          aria-pressed={isDark}
          aria-label={toggleLabel}
          title={toggleLabel}
        >
          <ThemeIcon isDark={isDark} />
        </button>
      </div>
    </header>
  );
}
