import { useEffect, useRef } from "react";

export interface ShortcutActions {
  saveNow: () => void;
  runCode: () => void;
  toggleFullscreen: () => void;
  openTerminal: () => void;
  toggleSidebar: () => void;
  togglePanel: () => void;
  openSearch: () => void;
  closeSidebar: () => void;
}

export function usePlaygroundShortcuts(actions: ShortcutActions) {
  const actionsRef = useRef(actions);
  actionsRef.current = actions;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      const current = actionsRef.current;

      if (event.key === "F11") {
        event.preventDefault();
        current.toggleFullscreen();
        return;
      }

      if (!mod) {
        if (event.key === "Escape") {
          current.closeSidebar();
        }

        return;
      }

      if (key === "s") {
        event.preventDefault();
        current.saveNow();
        return;
      }

      if (key === "enter") {
        event.preventDefault();
        current.runCode();
        return;
      }

      if (key === "b") {
        event.preventDefault();
        current.toggleSidebar();
        return;
      }

      if (key === "j") {
        event.preventDefault();
        current.togglePanel();
        return;
      }

      if (key === "`") {
        event.preventDefault();
        current.openTerminal();
        return;
      }

      if (event.shiftKey && key === "f") {
        event.preventDefault();
        current.openSearch();
        return;
      }

      if (event.shiftKey && key === "e") {
        event.preventDefault();
        current.toggleFullscreen();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
