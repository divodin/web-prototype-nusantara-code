import { useCallback, useEffect, useRef, useState } from "react";
import { rememberLastProject, saveProject } from "../playground/storage";
import type { ProjectDraft } from "../playground/types";

export type SaveState = "saved" | "saving" | "error";

const AUTOSAVE_DELAY = 500;

export function useProjectPersistence(
  project: ProjectDraft,
  showToast: (message: string, tone?: "info" | "error") => void
) {
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [savedAt, setSavedAt] = useState(() => new Date());

  const projectRef = useRef(project);
  projectRef.current = project;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const ok = saveProject(project);
      setSaveState(ok ? "saved" : "error");

      if (ok) {
        setSavedAt(new Date());
      }
    }, AUTOSAVE_DELAY);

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

  const saveLabel =
    saveState === "saving"
      ? "Menyimpan…"
      : saveState === "error"
        ? "Gagal menyimpan"
        : `Tersimpan ${savedAt.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })}`;

  return { saveState, saveNow, saveLabel };
}
