import { playgrounds } from "@ncode/content";
import { cx } from "@ncode/ui";
import { useMemo, useState } from "react";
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
import { useDialog } from "../hooks/useDialog";
import { useEditorWorkspace } from "../hooks/useEditorWorkspace";
import { usePageMeta } from "../hooks/usePageMeta";
import { usePlaygroundShortcuts } from "../hooks/usePlaygroundShortcuts";
import { usePlaygroundUi } from "../hooks/usePlaygroundUi";
import { usePreviewRunner } from "../hooks/usePreviewRunner";
import { useProjectActions } from "../hooks/useProjectActions";
import { useProjectPersistence } from "../hooks/useProjectPersistence";
import { useTerminal } from "../hooks/useTerminal";
import { useTheme } from "../hooks/useTheme";
import { useToast } from "../hooks/useToast";
import { createInitialProject, describeLanguage } from "../playground/helpers";
import "../styles/playground.css";
import type { ProjectDraft } from "../playground/types";

export function PlaygroundPage() {
  usePageMeta(
    "Playground | Nusantara Code",
    "Mini IDE di browser: Monaco Editor, proyek multi-file, TypeScript, React, terminal dependency, preview sandbox, console, dan pencarian lintas file."
  );

  const { theme, toggleTheme } = useTheme();
  const [project, setProject] = useState<ProjectDraft>(createInitialProject);
  const { toast, showToast, closeToast } = useToast();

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

  const { saveState, saveNow, saveLabel } = useProjectPersistence(
    project,
    showToast
  );

  const {
    cursor,
    updateFileContent,
    openFile,
    closeTab,
    jumpTo,
    handleEditorMount,
  } = useEditorWorkspace({
    project,
    setProject,
    setMobileView,
    setSidebarOpen,
  });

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

        <section className="pg-workbench" id="pg-workbench" aria-label="Area kerja">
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

      <Toast toast={toast} onClose={closeToast} />

      <Dialog request={dialogRequest} onClose={closeDialog} />
    </div>
  );
}
