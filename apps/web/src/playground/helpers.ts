import { playgrounds } from "@ncode/content";
import { extname, languageForPath } from "./paths";
import {
  draftFromTemplate,
  loadLastProjectId,
  loadProject,
} from "./storage";
import type { ProjectDraft } from "./types";

export function createInitialProject(): ProjectDraft {
  const lastId = loadLastProjectId();

  if (lastId) {
    const stored = loadProject(lastId);

    if (stored) {
      return stored;
    }
  }

  return draftFromTemplate(playgrounds[0]);
}

export function describeLanguage(path: string): string {
  const language = languageForPath(path);
  const extension = extname(path);

  if (language === "typescript") {
    return extension === ".tsx" ? "TypeScript JSX" : "TypeScript";
  }

  if (language === "javascript") {
    return extension === ".jsx" ? "JavaScript JSX" : "JavaScript";
  }

  if (language === "html") {
    return "HTML";
  }

  if (language === "css") {
    return "CSS";
  }

  if (language === "json") {
    return "JSON";
  }

  if (language === "markdown") {
    return "Markdown";
  }

  return "Teks";
}
