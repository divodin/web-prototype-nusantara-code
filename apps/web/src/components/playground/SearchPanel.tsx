import type { PlaygroundFile } from "@ncode/content";
import { useEffect, useMemo, useRef, useState } from "react";
import { fileBadge } from "../../playground/paths";
import type { SearchMatch } from "../../playground/types";
import { Icon } from "./Icon";

interface SearchPanelProps {
  files: PlaygroundFile[];
  focusToken: number;
  onOpen: (path: string, line: number, column: number) => void;
}

interface SearchGroup {
  path: string;
  matches: SearchMatch[];
}

const MAX_RESULTS = 200;

export function SearchPanel({ files, focusToken, onOpen }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusToken > 0) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [focusToken]);

  const groups = useMemo<SearchGroup[]>(() => {
    const needle = query.trim().toLowerCase();

    if (needle.length < 2) {
      return [];
    }

    const result: SearchGroup[] = [];
    let total = 0;

    for (const file of files) {
      const matches: SearchMatch[] = [];
      const lines = file.content.split("\n");

      for (let index = 0; index < lines.length; index += 1) {
        const line = lines[index] ?? "";
        const column = line.toLowerCase().indexOf(needle);

        if (column === -1) {
          continue;
        }

        matches.push({
          path: file.path,
          line: index + 1,
          column: column + 1,
          preview: line.trim().slice(0, 160),
        });
        total += 1;

        if (total >= MAX_RESULTS) {
          break;
        }
      }

      if (matches.length > 0) {
        result.push({ path: file.path, matches });
      }

      if (total >= MAX_RESULTS) {
        break;
      }
    }

    return result;
  }, [files, query]);

  const total = groups.reduce((sum, group) => sum + group.matches.length, 0);
  const needle = query.trim().toLowerCase();

  return (
    <div className="pg-search">
      <div className="pg-sidebar__head">
        <span>Search</span>
        {query ? (
          <button
            className="pg-icon-button pg-icon-button--small"
            type="button"
            title="Bersihkan pencarian"
            aria-label="Bersihkan pencarian"
            onClick={() => setQuery("")}
          >
            <Icon name="close" size={14} />
          </button>
        ) : null}
      </div>

      <label className="pg-search__field">
        <Icon name="search" size={14} />
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Cari di semua file"
          aria-label="Cari di semua file"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>

      <p className="pg-search__hint">
        {query.trim().length < 2
          ? "Ketik minimal 2 karakter."
          : `${total}${total >= MAX_RESULTS ? "+" : ""} hasil di ${groups.length} file.`}
      </p>

      <div className="pg-search__results">
        {groups.map((group) => {
          const badge = fileBadge(group.path);

          return (
            <section className="pg-search__group" key={group.path}>
              <header className="pg-search__file">
                <span className={`pg-file-badge is-${badge.tone}`} aria-hidden="true">
                  {badge.label}
                </span>
                <span title={group.path}>{group.path}</span>
              </header>

              {group.matches.map((match) => {
                const index = match.preview.toLowerCase().indexOf(needle);
                const before = index === -1 ? match.preview : match.preview.slice(0, index);
                const hit =
                  index === -1
                    ? ""
                    : match.preview.slice(index, index + needle.length);
                const after =
                  index === -1 ? "" : match.preview.slice(index + needle.length);

                return (
                  <button
                    className="pg-search__match"
                    type="button"
                    key={`${match.path}:${match.line}`}
                    onClick={() => onOpen(match.path, match.line, match.column)}
                  >
                    <span className="pg-search__line">{match.line}</span>
                    <code>
                      {before}
                      {hit ? <mark>{hit}</mark> : null}
                      {after}
                    </code>
                  </button>
                );
              })}
            </section>
          );
        })}

        {query.trim().length >= 2 && groups.length === 0 ? (
          <p className="pg-sidebar__empty">Tidak ada hasil untuk “{query.trim()}”.</p>
        ) : null}
      </div>
    </div>
  );
}
