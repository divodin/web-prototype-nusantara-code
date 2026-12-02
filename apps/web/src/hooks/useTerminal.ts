import type { Dispatch, SetStateAction } from "react";
import { useCallback, useRef, useState } from "react";
import { saveProject } from "../playground/storage";
import { runTerminalCommand } from "../playground/terminal";
import type {
  ProjectDraft,
  TerminalLine,
  TerminalOutput,
} from "../playground/types";

const MAX_TERMINAL_LINES = 300;

export function useTerminal(
  project: ProjectDraft,
  setProject: Dispatch<SetStateAction<ProjectDraft>>
) {
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const idRef = useRef(0);

  const append = useCallback((outputs: TerminalOutput[]) => {
    if (outputs.length === 0) {
      return;
    }

    setLines((current) => {
      const next = current.slice();

      for (const output of outputs) {
        idRef.current += 1;
        next.push({ id: idRef.current, ...output });
      }

      return next.slice(-MAX_TERMINAL_LINES);
    });
  }, []);

  const run = useCallback(
    (command: string) => {
      idRef.current += 1;
      setLines((current) =>
        [
          ...current,
          {
            id: idRef.current,
            kind: "input" as const,
            text: command,
          },
        ].slice(-MAX_TERMINAL_LINES)
      );

      const result = runTerminalCommand(command, project.files, project.title);

      if (result.clear) {
        setLines([]);
        return;
      }

      append(result.lines);

      if (result.files) {
        const files = result.files;
        setProject((current) => {
          const next = { ...current, files };
          saveProject(next);
          return next;
        });
      }
    },
    [append, project.files, project.title, setProject]
  );

  const clear = useCallback(() => setLines([]), []);

  return { lines, run, clear };
}
