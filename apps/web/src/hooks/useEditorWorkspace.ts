import type { OnMount } from "@monaco-editor/react";
import type { Dispatch, SetStateAction } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { editor as MonacoEditor } from "monaco-editor";
import { monaco } from "../playground/monaco";
import type { MobileView, ProjectDraft } from "../playground/types";
import { isMobileViewport } from "../playground/viewport";

interface PendingJump {
  path: string;
  line: number;
  column: number;
}

interface UseEditorWorkspaceOptions {
  project: ProjectDraft;
  setProject: Dispatch<SetStateAction<ProjectDraft>>;
  setMobileView: (view: MobileView) => void;
  setSidebarOpen: (open: boolean) => void;
}

export function useEditorWorkspace({
  project,
  setProject,
  setMobileView,
  setSidebarOpen,
}: UseEditorWorkspaceOptions) {
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [pendingJump, setPendingJump] = useState<PendingJump | null>(null);
  const [editorReady, setEditorReady] = useState(false);

  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const activeRef = useRef(true);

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

  const updateFileContent = useCallback(
    (path: string, content: string) => {
      setProject((current) => ({
        ...current,
        files: current.files.map((file) =>
          file.path === path ? { ...file, content } : file
        ),
      }));
    },
    [setProject]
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
    [setMobileView, setProject, setSidebarOpen]
  );

  const closeTab = useCallback(
    (path: string) => {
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
    },
    [setProject]
  );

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
    [setMobileView, setProject, setSidebarOpen]
  );

  const handleEditorMount: OnMount = useCallback((editor) => {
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
  }, []);

  return {
    cursor,
    editorReady,
    updateFileContent,
    openFile,
    closeTab,
    jumpTo,
    handleEditorMount,
  };
}
