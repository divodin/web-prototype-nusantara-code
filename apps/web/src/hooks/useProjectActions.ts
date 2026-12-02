import { findPlayground } from "@ncode/content";
import type { PlaygroundFile } from "@ncode/content";
import type { ChangeEvent, Dispatch, SetStateAction } from "react";
import type {
  ConfirmOptions,
  PromptOptions,
} from "../components/playground/Dialog";
import { monaco } from "../playground/monaco";
import {
  MAX_FILES,
  normalizePath,
  starterForPath,
  validatePath,
  validateProject,
} from "../playground/paths";
import {
  createBlankProject,
  downloadProject,
  draftFromTemplate,
  loadProject,
  parseImportedProject,
  saveProject,
} from "../playground/storage";
import type {
  MobileView,
  ProjectDraft,
  SidebarView,
} from "../playground/types";
import { isMobileViewport } from "../playground/viewport";

interface ProjectActionsOptions {
  project: ProjectDraft;
  setProject: Dispatch<SetStateAction<ProjectDraft>>;
  runWith: (files: PlaygroundFile[], entry: string) => Promise<void>;
  showToast: (message: string, tone?: "info" | "error") => void;
  openPrompt: (options: PromptOptions) => void;
  openConfirm: (options: ConfirmOptions) => void;
  clearOutput: () => void;
  clearTerminal: () => void;
  setMobileView: (view: MobileView) => void;
  setSidebarOpen: (open: boolean) => void;
  setSidebarView: (view: SidebarView) => void;
}

function uniquePaths(paths: string[]): string[] {
  return Array.from(new Set(paths));
}

function disposeModel(path: string) {
  window.setTimeout(() => {
    monaco.editor.getModel(monaco.Uri.parse(`file:///${path}`))?.dispose();
  }, 0);
}

export function useProjectActions({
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
}: ProjectActionsOptions) {
  const selectTemplate = (event: ChangeEvent<HTMLSelectElement>) => {
    const id = event.target.value;

    if (id === project.id) {
      return;
    }

    saveProject(project);
    const template = findPlayground(id);
    const stored = loadProject(id);
    const next = stored ?? (template ? draftFromTemplate(template) : null);

    if (!next) {
      showToast("Template tidak ditemukan.", "error");
      return;
    }

    setProject(next);
    clearOutput();
    clearTerminal();
    setMobileView("code");
    void runWith(next.files, next.entry);
    showToast(`Membuka "${next.title}".`);
  };

  const createFile = () => {
    openPrompt({
      title: "File baru",
      description:
        "Tambahkan file ke proyek. Folder dibuat otomatis dari path yang kamu tulis.",
      label: "Path file",
      initialValue: "file-baru.js",
      placeholder: "src/App.tsx",
      confirmLabel: "Buat file",
      validate: (value) => {
        const path = normalizePath(value);
        const pathError = validatePath(path);

        if (pathError) {
          return pathError;
        }

        return project.files.some((file) => file.path === path)
          ? `File ${path} sudah ada.`
          : null;
      },
      onSubmit: (value) => {
        const path = normalizePath(value);

        if (project.files.length >= MAX_FILES) {
          return `Proyek maksimal berisi ${MAX_FILES} file.`;
        }

        const nextFiles = [
          ...project.files,
          { path, content: starterForPath(path) },
        ];
        const validation = validateProject(nextFiles, project.entry);

        if (validation) {
          return validation;
        }

        setProject((current) => ({
          ...current,
          files: nextFiles,
          openPaths: uniquePaths([...current.openPaths, path]).slice(-12),
          activePath: path,
        }));
        setSidebarView("explorer");

        if (isMobileViewport()) {
          setSidebarOpen(false);
        }

        return null;
      },
    });
  };

  const renameFile = (path: string) => {
    const currentFile = project.files.find((file) => file.path === path);

    if (!currentFile) {
      return;
    }

    openPrompt({
      title: "Ubah nama file",
      description: `Ganti path ${path}. Import yang menunjuk ke file ini perlu diperbarui manual.`,
      label: "Path baru",
      initialValue: path,
      confirmLabel: "Ubah nama",
      validate: (value) => {
        const nextPath = normalizePath(value);
        const pathError = validatePath(nextPath);

        if (pathError) {
          return pathError;
        }

        return project.files.some((file) => file.path === nextPath)
          ? `File ${nextPath} sudah ada.`
          : null;
      },
      onSubmit: (value) => {
        const nextPath = normalizePath(value);

        if (nextPath === path) {
          return null;
        }

        const nextFiles = project.files.map((file) =>
          file.path === path ? { ...file, path: nextPath } : file
        );
        const nextEntry = project.entry === path ? nextPath : project.entry;
        const validation = validateProject(nextFiles, nextEntry);

        if (validation) {
          return validation;
        }

        setProject((current) => ({
          ...current,
          files: nextFiles,
          entry: nextEntry,
          openPaths: uniquePaths(
            current.openPaths.map((item) => (item === path ? nextPath : item))
          ),
          activePath:
            current.activePath === path ? nextPath : current.activePath,
        }));
        disposeModel(path);
        showToast("Nama file diubah. Perbarui import jika diperlukan.");
        return null;
      },
    });
  };

  const deleteFile = (path: string) => {
    if (path === project.entry) {
      showToast("File entry tidak bisa dihapus. Ubah isinya bila perlu.", "error");
      return;
    }

    if (project.files.length <= 1) {
      showToast("Proyek harus punya minimal satu file.", "error");
      return;
    }

    openConfirm({
      title: "Hapus file?",
      description: `${path} akan dihapus dari proyek. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: "Hapus file",
      tone: "danger",
      onConfirm: () => {
        const nextFiles = project.files.filter((file) => file.path !== path);

        setProject((current) => {
          const nextOpen = current.openPaths.filter((item) => item !== path);
          const nextActive =
            current.activePath === path
              ? nextOpen[0] ?? nextFiles[0].path
              : current.activePath;

          return {
            ...current,
            files: nextFiles,
            openPaths: nextOpen.length > 0 ? nextOpen : [nextActive],
            activePath: nextActive,
          };
        });
        disposeModel(path);
      },
    });
  };

  const resetProject = () => {
    const template = findPlayground(project.id);
    const next = template
      ? draftFromTemplate(template)
      : createBlankProject(project.id, project.title);

    openConfirm({
      title: "Reset proyek?",
      description: template
        ? `"${project.title}" akan dikembalikan ke template awal. Semua perubahan saat ini akan diganti.`
        : "Proyek impor ini akan dikosongkan menjadi satu file index.html.",
      confirmLabel: "Reset proyek",
      tone: "danger",
      onConfirm: () => {
        saveProject(next);
        setProject(next);
        clearOutput();
        clearTerminal();
        setMobileView("code");
        void runWith(next.files, next.entry);
        showToast("Proyek direset ke kondisi awal.");
      },
    });
  };

  const exportProject = () => {
    downloadProject(project);
    showToast("File proyek diunduh.");
  };

  const importProject = async (file: File) => {
    if (file.size > 1_000_000) {
      showToast("File terlalu besar (maksimal 1 MB).", "error");
      return;
    }

    try {
      const imported = parseImportedProject(await file.text());
      saveProject(imported);
      setProject(imported);
      clearOutput();
      clearTerminal();
      setMobileView("code");
      void runWith(imported.files, imported.entry);
      showToast(`Proyek "${imported.title}" diimpor.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Gagal mengimpor proyek.",
        "error"
      );
    }
  };

  return {
    selectTemplate,
    createFile,
    renameFile,
    deleteFile,
    resetProject,
    exportProject,
    importProject,
  };
}
