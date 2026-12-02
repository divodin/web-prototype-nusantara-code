import type { PlaygroundFile } from "@ncode/content";
import { Editor } from "@monaco-editor/react";
import type { OnMount } from "@monaco-editor/react";
import type { ThemeMode } from "../../hooks/useTheme";
import { languageForPath } from "../../playground/paths";
import type { ProjectDraft } from "../../playground/types";
import { useIsMobileViewport } from "../../playground/viewport";
import { EditorTabs } from "./EditorTabs";
import { Icon } from "./Icon";

interface EditorPaneProps {
  project: ProjectDraft;
  activeFile?: PlaygroundFile;
  theme: ThemeMode;
  onMount: OnMount;
  onChange: (path: string, value: string) => void;
  onSelectTab: (path: string) => void;
  onCloseTab: (path: string) => void;
}

export function EditorPane({
  project,
  activeFile,
  theme,
  onMount,
  onChange,
  onSelectTab,
  onCloseTab,
}: EditorPaneProps) {
  const breadcrumbs = project.activePath.split("/");
  const isMobile = useIsMobileViewport();

  return (
    <section className="pg-editorpane" aria-label="Editor kode">
      <EditorTabs
        openPaths={project.openPaths}
        activePath={project.activePath}
        onSelect={onSelectTab}
        onClose={onCloseTab}
      />

      <nav className="pg-breadcrumbs" aria-label="Lokasi file">
        {breadcrumbs.map((segment, index) => (
          <span className="pg-breadcrumbs__item" key={`${segment}-${index}`}>
            {index > 0 ? <Icon name="chevron" size={10} /> : null}
            <span
              className={
                index === breadcrumbs.length - 1
                  ? "pg-breadcrumbs__current"
                  : undefined
              }
            >
              {segment}
            </span>
          </span>
        ))}
        {project.activePath === project.entry ? (
          <span className="pg-breadcrumbs__entry">entry</span>
        ) : null}
        <span className="pg-breadcrumbs__spacer" />
        <span className="pg-breadcrumbs__hint">
          {activeFile ? `${activeFile.content.split("\n").length} baris` : ""}
        </span>
      </nav>

      <div className="pg-editor">
        <Editor
          path={`file:///${project.activePath}`}
          language={languageForPath(project.activePath)}
          value={activeFile?.content ?? ""}
          theme={theme === "dark" ? "ncode-dark" : "ncode-light"}
          onMount={onMount}
          onChange={(value) => onChange(project.activePath, value ?? "")}
          loading={<div className="pg-editor__loading">Memuat Monaco…</div>}
          options={{
            minimap: {
              enabled: !isMobile,
              renderCharacters: false,
              maxColumn: 80,
              scale: 1,
            },
            fontFamily:
              "'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
            fontLigatures: true,
            fontSize: isMobile ? 13 : 13.5,
            lineHeight: isMobile ? 20 : 21,
            lineNumbersMinChars: isMobile ? 3 : 5,
            folding: !isMobile,
            smoothScrolling: true,
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            padding: { top: isMobile ? 10 : 14, bottom: isMobile ? 16 : 24 },
            renderLineHighlight: "all",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: isMobile ? "on" : "off",
            bracketPairColorization: { enabled: true },
            guides: { bracketPairs: !isMobile, indentation: true },
            quickSuggestions: true,
            suggest: { showWords: true },
            fixedOverflowWidgets: true,
            scrollbar: {
              verticalScrollbarSize: 10,
              horizontalScrollbarSize: 10,
            },
          }}
        />
      </div>
    </section>
  );
}
