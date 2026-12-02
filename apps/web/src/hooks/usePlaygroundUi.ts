import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  MobileView,
  PanelTab,
  SidebarView,
} from "../playground/types";
import { isMobileViewport } from "../playground/viewport";

const UI_KEY = "ncode-playground:v2:ui";

export interface UiPrefs {
  sidebarWidth: number;
  previewWidth: number;
  bottomHeight: number;
  autoRun: boolean;
}

type DragTarget = "sidebar" | "preview" | "bottom";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function defaultSidebarOpen(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  return window.innerWidth > 1080;
}

function loadUiPrefs(): UiPrefs {
  const narrow = typeof window !== "undefined" && window.innerWidth < 1200;
  const fallback: UiPrefs = {
    sidebarWidth: narrow ? 220 : 252,
    previewWidth: narrow
      ? clamp(Math.round((window.innerWidth || 1024) * 0.4), 320, 520)
      : 520,
    bottomHeight: 190,
    autoRun: true,
  };

  try {
    const raw = window.localStorage.getItem(UI_KEY);

    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<UiPrefs>;

    return {
      sidebarWidth:
        typeof parsed.sidebarWidth === "number"
          ? clamp(parsed.sidebarWidth, 190, 380)
          : fallback.sidebarWidth,
      previewWidth:
        typeof parsed.previewWidth === "number"
          ? clamp(parsed.previewWidth, 320, 860)
          : fallback.previewWidth,
      bottomHeight:
        typeof parsed.bottomHeight === "number"
          ? clamp(parsed.bottomHeight, 110, 420)
          : fallback.bottomHeight,
      autoRun:
        typeof parsed.autoRun === "boolean" ? parsed.autoRun : fallback.autoRun,
    };
  } catch {
    return fallback;
  }
}

export function usePlaygroundUi() {
  const [prefs, setPrefs] = useState<UiPrefs>(loadUiPrefs);
  const [sidebarOpen, setSidebarOpen] = useState(defaultSidebarOpen);
  const [sidebarView, setSidebarView] = useState<SidebarView>("explorer");
  const [bottomOpen, setBottomOpen] = useState(true);
  const [panelTab, setPanelTab] = useState<PanelTab>("console");
  const [mobileView, setMobileView] = useState<MobileView>("code");
  const [searchFocusToken, setSearchFocusToken] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [resizing, setResizing] = useState(false);

  const shellRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    target: DragTarget;
    startX: number;
    startY: number;
    startValue: number;
  } | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setSidebarOpen(false);
      }
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(UI_KEY, JSON.stringify(prefs));
      } catch {
        // Preferensi panel boleh gagal disimpan tanpa menghentikan editor.
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [prefs]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);

    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const drag = dragRef.current;

      if (!drag) {
        return;
      }

      if (drag.target === "sidebar") {
        const next = clamp(
          drag.startValue + event.clientX - drag.startX,
          190,
          380
        );
        setPrefs((current) => ({ ...current, sidebarWidth: next }));
      } else if (drag.target === "preview") {
        const maxPreview = Math.max(320, Math.min(860, window.innerWidth - 360));
        const next = clamp(
          drag.startValue - (event.clientX - drag.startX),
          320,
          maxPreview
        );
        setPrefs((current) => ({ ...current, previewWidth: next }));
      } else {
        const next = clamp(
          drag.startValue - (event.clientY - drag.startY),
          110,
          420
        );
        setPrefs((current) => ({ ...current, bottomHeight: next }));
      }
    };

    const stop = () => {
      if (dragRef.current) {
        dragRef.current = null;
        setResizing(false);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, []);

  const startDrag =
    (target: DragTarget) => (event: ReactPointerEvent<HTMLDivElement>) => {
      event.preventDefault();
      const startValue =
        target === "sidebar"
          ? prefs.sidebarWidth
          : target === "preview"
            ? prefs.previewWidth
            : prefs.bottomHeight;

      dragRef.current = {
        target,
        startX: event.clientX,
        startY: event.clientY,
        startValue,
      };
      setResizing(true);
    };

  const toggleFullscreen = useCallback(async () => {
    const shell = shellRef.current;

    if (!fullscreen) {
      if (shell?.requestFullscreen) {
        try {
          await shell.requestFullscreen();
          setFullscreen(true);
          return;
        } catch {
          // Jatuh ke mode layar penuh CSS bila browser menolak.
        }
      }

      setFullscreen(true);
      return;
    }

    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch {
        // Abaikan; state tetap diperbarui di bawah.
      }
    }

    setFullscreen(false);
  }, [fullscreen]);

  const openSidebar = useCallback(
    (view: SidebarView) => {
      if (sidebarOpen && sidebarView === view) {
        setSidebarOpen(false);
        return;
      }

      setSidebarView(view);
      setSidebarOpen(true);

      if (view === "search") {
        setSearchFocusToken((value) => value + 1);
      }
    },
    [sidebarOpen, sidebarView]
  );

  const openPanelTab = useCallback((tab: PanelTab) => {
    setBottomOpen(true);
    setPanelTab(tab);

    if (isMobileViewport()) {
      setMobileView("console");
    }
  }, []);

  const openProblems = useCallback(() => openPanelTab("problems"), [openPanelTab]);
  const openConsole = useCallback(() => openPanelTab("console"), [openPanelTab]);
  const openTerminal = useCallback(() => openPanelTab("terminal"), [openPanelTab]);

  const openMobilePanel = useCallback(() => {
    setBottomOpen(true);
    setSidebarOpen(false);
    setMobileView("console");
  }, []);

  const selectMobileView = useCallback((view: MobileView) => {
    setSidebarOpen(false);
    setMobileView(view);
  }, []);

  const closeBottomPanel = useCallback(() => {
    if (isMobileViewport()) {
      setMobileView("code");
      return;
    }

    setBottomOpen(false);
  }, []);

  return {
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
  };
}
