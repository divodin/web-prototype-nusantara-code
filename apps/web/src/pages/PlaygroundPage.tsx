import { playgrounds } from "@ncode/content";
import type { OnMount } from "@monaco-editor/react";
import { cx } from "@ncode/ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { editor as MonacoEditor } from "monaco-editor";
import { ActivityBar } from "../components/playground/ActivityBar";
import { BottomPanel } from "../components/playground/BottomPanel";
import { Dialog } from "../components/playground/Dialog";
import { EditorPane } from "../components/playground/EditorPane";
import { FileExplorer } from "../components/playground/FileExplorer";
import { Icon } from "../components/playground/Icon";
import { MobileTabs } from "../components/playground/MobileTabs";
import { PlaygroundTopbar } from "../components/playground/PlaygroundTopbar";
import { PreviewPane } from "../components/playground/PreviewPane";
import { SearchPanel } from "../components/playground/SearchPanel";
import { StatusBar } from "../components/playground/StatusBar";
import { Toast } from "../components/playground/Toast";
import type { ToastMessage } from "../components/playground/Toast";
import { useDialog } from "../hooks/useDialog";
import { usePageMeta } from "../hooks/usePageMeta";
import { usePlaygroundShortcuts } from "../hooks/usePlaygroundShortcuts";
import { usePlaygroundUi } from "../hooks/usePlaygroundUi";
import { usePreviewRunner } from "../hooks/usePreviewRunner";
import { useProjectActions } from "../hooks/useProjectActions";
import { useTerminal } from "../hooks/useTerminal";
import { useTheme } from "../hooks/useTheme";
import { createInitialProject, describeLanguage } from "../playground/helpers";
import { monaco } from "../playground/monaco";
import "../styles/playground.css";
import { rememberLastProject, saveProject } from "../playground/storage";
import type { ProjectDraft } from "../playground/types";
import { isMobileViewport } from "../playground/viewport";

interface PendingJump {
  path: string;
  line: number;
  column: number;
}

export function PlaygroundPage() {
  usePageMeta(
    "Playground | Nusantara Code",
    "Mini IDE di browser: Monaco Editor, proyek multi-file, TypeScript, React, terminal dependency, preview sandbox, console, dan pencarian lintas file."
  );

  const { theme, toggleTheme } = useTheme();
  const [project, setProject] = useState<ProjectDraft>(createInitialProject);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [savedAt, setSavedAt] = useState(() => new Date());
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [pendingJump, setPendingJump] = useState<PendingJump | null>(null);
  const [editorReady, setEditorReady] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const toastTimerRef = useRef<number | undefined>(undefined);
  const activeRef = useRef(true);
  const projectRef = useRef(project);
  projectRef.current = project;

  const {
    prefs,
    setPrefs,
    sidebarOpen,
    setSidebarOpen,
    sidebarView,
    setSidebarView,
    bottomOpen,
    setBottomOpen,
    panelTab,
    setPanelTab,
    mobileView,
    setMobileView,
    searchFocusToken,
    setSearchFocusToken,
    fullscreen,
    resizing,
    shellRef,
    startDrag,
    toggleFullscreen,
    openSidebar,
    openProblems,
    openConsole,
    openTerminal,
    openMobilePanel,
    selectMobileView,
    closeBottomPanel,
  } = usePlaygroundUi();

  const {
    logs,
    setLogs,
    problems,
    previewDoc,
    runId,
    building,
    stale,
    iframeRef,
    runWith,
    runCode,
    clearOutput,
  } = usePreviewRunner(project.files, project.entry, prefs.autoRun);

  const {
    lines: terminalLines,
    run: runTerminal,
    clear: clearTerminal,
  } = useTerminal(project, setProject);

  const { request: dialogRequest, openPrompt, openConfirm, closeDialog } =
    useDialog();

  const activeFile =
    project.files.find((file) => file.path === project.activePath) ??
    project.files[0];

  const hasErrors = problems.some((problem) => problem.severity === "error");
  const errorCount = problems.filter((problem) => problem.severity === "error").length;
  const warningCount = problems.length - errorCount;
  const firstError = problems.find((problem) => problem.severity === "error");
  const templateIds = useMemo(
    () => new Set(playgrounds.map((template) => template.slug)),
    []
  );
  const isCustomProject = !templateIds.has(project.id);

  const showToast = useCallback(
    (message: string, tone: "info" | "error" = "info") => {
      window.clearTimeout(toastTimerRef.current);
      setToast({ id: Date.now(), message, tone });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
    },
    []
  );

  const {
    selectTemplate,
    createFile,
    renameFile,
    deleteFile,
    resetProject,
    exportProject,
    importProject,
  } = useProjectActions({
    project,
    setProject,
    runWith,
    showToast,
    openPrompt,
    openConfirm,
    clearOutput,
    clearTerminal,
    setMobileView,
    setSidebarOpen,
    setSidebarView,
  });

  useEffect(
    () => () => {
      window.clearTimeout(toastTimerRef.current);
    },
    []
  );

  useEffect(() => {
    activeRef.current = true;

    return () => {
      activeRef.current = false;
      window.setTimeout(() => {
        if (!activeRef.current) {
          monaco.editor.getModels().forEach((model) => model.dispose());
        }
      }, 0);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const ok = saveProject(project);
      setSaveState(ok ? "saved" : "error");

      if (ok) {
        setSavedAt(new Date());
      }
    }, 500);

    setSaveState("saving");

    return () => window.clearTimeout(timer);
  }, [project]);

  useEffect(() => {
    const flush = () => saveProject(projectRef.current);
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);

    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
    };
  }, []);

  useEffect(() => {
    rememberLastProject(project.id);
  }, [project.id]);

  useEffect(() => {
    if (!pendingJump || pendingJump.path !== project.activePath || !editorReady) {
      return;
    }

    const editor = editorRef.current;

    if (!editor) {
      return;
    }

    const position = {
      lineNumber: Math.max(1, pendingJump.line),
      column: Math.max(1, pendingJump.column),
    };

    editor.setPosition(position);
    editor.revealPositionInCenter(position, monaco.editor.ScrollType.Smooth);
    editor.focus();
    setPendingJump(null);
  }, [editorReady, pendingJump, project.activePath]);

  const saveNow = useCallback(() => {
    const ok = saveProject(project);
    setSaveState(ok ? "saved" : "error");

    if (ok) {
      setSavedAt(new Date());
    }

    showToast(
      ok
        ? "Draf tersimpan di browser ini."
        : "Gagal menyimpan draf. Storage penuh atau diblokir.",
      ok ? "info" : "error"
    );
  }, [project, showToast]);

  usePlaygroundShortcuts({
    saveNow,
    runCode,
    toggleFullscreen: () => void toggleFullscreen(),
    openTerminal,
    toggleSidebar: () => setSidebarOpen((value) => !value),
    togglePanel: () => setBottomOpen((value) => !value),
    openSearch: () => {
      setSidebarView("search");
      setSidebarOpen(true);
      setSearchFocusToken((value) => value + 1);
    },
    closeSidebar: () => setSidebarOpen(false),
  });

  const updateFileContent = useCallback(
    (path: string, content: string) => {
      setProject((current) => ({
        ...current,
        files: current.files.map((file) =>
          file.path === path ? { ...file, content } : file
        ),
      }));
    },
    []
  );

  const openFile = useCallback(
    (path: string) => {
      setProject((current) => ({
        ...current,
        activePath: path,
        openPaths: current.openPaths.includes(path)
          ? current.openPaths
          : [...current.openPaths, path].slice(-12),
      }));
      setMobileView("code");

      if (isMobileViewport()) {
        setSidebarOpen(false);
      }
    },
    [setMobileView, setSidebarOpen]
  );

  const closeTab = useCallback((path: string) => {
    setProject((current) => {
      if (current.openPaths.length <= 1) {
        return current;
      }

      const index = current.openPaths.indexOf(path);
      const nextOpen = current.openPaths.filter((item) => item !== path);
      const nextActive =
        current.activePath === path
          ? nextOpen[Math.min(Math.max(index, 0), nextOpen.length - 1)] ??
            current.entry
          : current.activePath;

      return {
        ...current,
        openPaths: nextOpen,
        activePath: nextActive,
      };
    });
  }, []);

  const jumpTo = useCallback(
    (path: string, line: number, column = 1) => {
      setProject((current) => ({
        ...current,
        activePath: path,
        openPaths: current.openPaths.includes(path)
          ? current.openPaths
          : [...current.openPaths, path].slice(-12),
      }));
      setPendingJump({ path, line, column });
      setMobileView("code");

      if (isMobileViewport()) {
        setSidebarOpen(false);
      }
    },
    [setMobileView, setSidebarOpen]
  );

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    setEditorReady(true);
    const position = editor.getPosition();

    if (position) {
      setCursor({ line: position.lineNumber, column: position.column });
    }

    editor.onDidChangeCursorPosition((event) => {
      setCursor({
        line: event.position.lineNumber,
        column: event.position.column,
      });
    });
  };

  const saveLabel =
    saveState === "saving"
      ? "Menyimpan…"
      : saveState === "error"
        ? "Gagal menyimpan"
        : `Tersimpan ${savedAt.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })}`;

  const showBottomPanel = bottomOpen || mobileView === "console";

  return (
    <div
      className={cx(
        "pg-shell",
        fullscreen && "pg-shell--fullscreen",
        resizing && "is-resizing"
      )}
      ref={shellRef}
      data-mobile-view={mobileView}
      data-theme={theme}
    >
      <PlaygroundTopbar
        project={project}
        isCustomProject={isCustomProject}
        theme={theme}
        fullscreen={fullscreen}
        building={building}
        onSelectTemplate={selectTemplate}
        onRun={runCode}
        onSave={saveNow}
        onExport={exportProject}
        onImport={(file) => void importProject(file)}
        onReset={resetProject}
        onToggleFullscreen={() => void toggleFullscreen()}
        onToggleTheme={toggleTheme}
      />

      <MobileTabs
        sidebarOpen={sidebarOpen}
        mobileView={mobileView}
        errorCount={errorCount}
        logCount={logs.length}
        onToggleFiles={() => setSidebarOpen((value) => !value)}
        onView={selectMobileView}
        onOpenPanel={openMobilePanel}
      />

      <div className="pg-main">
        <ActivityBar
          sidebarOpen={sidebarOpen}
          sidebarView={sidebarView}
          theme={theme}
          onSelect={openSidebar}
          onToggleTheme={toggleTheme}
        />

        <aside
          id="pg-sidebar"
          className={cx("pg-sidebar", !sidebarOpen && "is-collapsed")}
          style={{ width: sidebarOpen ? prefs.sidebarWidth : 0 }}
          aria-label={sidebarView === "explorer" ? "Explorer file" : "Pencarian"}
        >
          <div
            className="pg-sidebar__switch"
            role="tablist"
            aria-label="Mode panel samping"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sidebarView === "explorer"}
              onClick={() => setSidebarView("explorer")}
            >
              <Icon name="files" size={14} />
              Explorer
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sidebarView === "search"}
              onClick={() => {
                setSidebarView("search");
                setSearchFocusToken((value) => value + 1);
              }}
            >
              <Icon name="search" size={14} />
              Cari
            </button>
          </div>

          {sidebarView === "explorer" ? (
            <FileExplorer
              files={project.files}
              entry={project.entry}
              activePath={project.activePath}
              onOpen={openFile}
              onCreate={createFile}
              onRename={renameFile}
              onDelete={deleteFile}
            />
          ) : (
            <SearchPanel
              files={project.files}
              focusToken={searchFocusToken}
              onOpen={jumpTo}
            />
          )}
        </aside>

        {sidebarOpen ? (
          <>
            <div
              className="pg-splitter pg-splitter--vertical"
              role="separator"
              aria-orientation="vertical"
              aria-label="Ubah lebar panel file"
              onPointerDown={startDrag("sidebar")}
            />
            <button
              className="pg-sidebar-backdrop"
              type="button"
              aria-label="Tutup panel file"
              onClick={() => setSidebarOpen(false)}
            />
          </>
        ) : null}

        <section className="pg-workbench" aria-label="Area kerja">
          <div className="pg-editrow">
            <EditorPane
              project={project}
              activeFile={activeFile}
              theme={theme}
              onMount={handleEditorMount}
              onChange={updateFileContent}
              onSelectTab={openFile}
              onCloseTab={closeTab}
            />

            <div
              className="pg-splitter pg-splitter--horizontal pg-splitter--preview"
              role="separator"
              aria-orientation="vertical"
              aria-label="Ubah lebar preview"
              onPointerDown={startDrag("preview")}
            />

            <PreviewPane
              srcDoc={previewDoc}
              runId={runId}
              width={prefs.previewWidth}
              building={building}
              hasErrors={hasErrors}
              stale={stale}
              autoRun={prefs.autoRun}
              firstError={firstError}
              iframeRef={iframeRef}
              onRun={runCode}
              onToggleAutoRun={(value) =>
                setPrefs((current) => ({ ...current, autoRun: value }))
              }
              onOpenProblems={openProblems}
            />
          </div>

          {showBottomPanel ? (
            <>
              <div
                className="pg-splitter pg-splitter--horizontal pg-splitter--panel"
                role="separator"
                aria-orientation="horizontal"
                aria-label="Ubah tinggi panel bawah"
                onPointerDown={startDrag("bottom")}
              />
              <BottomPanel
                logs={logs}
                problems={problems}
                terminalLines={terminalLines}
                terminalCwd="~/playground"
                activeTab={panelTab}
                height={prefs.bottomHeight}
                onTabChange={setPanelTab}
                onClearLogs={() => setLogs([])}
                onClearTerminal={clearTerminal}
                onTerminalCommand={runTerminal}
                onOpenProblem={(problem) => {
                  if (problem.file) {
                    jumpTo(
                      problem.file,
                      problem.line ?? 1,
                      problem.column ?? 1
                    );
                  }
                }}
                onClose={closeBottomPanel}
              />
            </>
          ) : null}
        </section>
      </div>

      <StatusBar
        fileCount={project.files.length}
        tabCount={project.openPaths.length}
        errorCount={errorCount}
        warningCount={warningCount}
        logCount={logs.length}
        terminalCount={terminalLines.length}
        saveLabel={saveLabel}
        saveError={saveState === "error"}
        language={describeLanguage(project.activePath)}
        cursor={cursor}
        onOpenProblems={openProblems}
        onOpenConsole={openConsole}
        onOpenTerminal={openTerminal}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />

      <Dialog request={dialogRequest} onClose={closeDialog} />
    </div>
  );
}
