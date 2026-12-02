import type { PlaygroundFile } from "@ncode/content";
import { useCallback, useEffect, useRef, useState } from "react";
import { buildPreview } from "../playground/preview";
import type {
  BuildProblem,
  ConsoleEntry,
  ConsoleLevel,
} from "../playground/types";

const MAX_LOGS = 200;

function isConsoleLevel(value: unknown): value is ConsoleLevel {
  return value === "log" || value === "info" || value === "warn" || value === "error";
}

export function usePreviewRunner(
  files: PlaygroundFile[],
  entry: string,
  autoRun: boolean
) {
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [problems, setProblems] = useState<BuildProblem[]>([]);
  const [previewDoc, setPreviewDoc] = useState("");
  const [runId, setRunId] = useState(0);
  const [building, setBuilding] = useState(false);
  const [stale, setStale] = useState(true);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const buildTokenRef = useRef(0);
  const logIdRef = useRef(0);
  const firstRunRef = useRef(true);

  const runWith = useCallback(
    async (nextFiles: PlaygroundFile[], nextEntry: string) => {
      const token = buildTokenRef.current + 1;
      buildTokenRef.current = token;
      setBuilding(true);

      try {
        const result = await buildPreview(nextFiles, nextEntry);

        if (token !== buildTokenRef.current) {
          return;
        }

        setProblems(result.problems);
        const failed = result.problems.some(
          (problem) => problem.severity === "error"
        );

        if (!failed) {
          setPreviewDoc(result.html);
          setRunId((value) => value + 1);
          setLogs([]);
          setStale(false);
        }
      } catch (error) {
        if (token !== buildTokenRef.current) {
          return;
        }

        setProblems([
          {
            id: `preview-${Date.now()}`,
            severity: "error",
            message:
              error instanceof Error
                ? error.message
                : "Gagal membangun preview.",
          },
        ]);
      } finally {
        if (token === buildTokenRef.current) {
          setBuilding(false);
        }
      }
    },
    []
  );

  const runCode = useCallback(() => {
    void runWith(files, entry);
  }, [entry, files, runWith]);

  const clearOutput = useCallback(() => {
    setLogs([]);
    setProblems([]);
    setPreviewDoc("");
    setStale(true);
  }, []);

  useEffect(() => {
    if (!autoRun) {
      setStale(true);
      return;
    }

    const delay = firstRunRef.current ? 0 : 650;
    firstRunRef.current = false;
    const timer = window.setTimeout(() => {
      void runWith(files, entry);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [entry, files, runWith, autoRun]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const frame = iframeRef.current;

      if (!frame || event.source !== frame.contentWindow) {
        return;
      }

      const data = event.data as
        | {
            __ncodePlayground?: unknown;
            type?: unknown;
            level?: unknown;
            message?: unknown;
          }
        | null;

      if (
        !data ||
        data.__ncodePlayground !== 2 ||
        data.type !== "console" ||
        !isConsoleLevel(data.level) ||
        typeof data.message !== "string"
      ) {
        return;
      }

      logIdRef.current += 1;
      const line: ConsoleEntry = {
        id: logIdRef.current,
        level: data.level,
        message: data.message.slice(0, 4000),
        time: new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      };

      setLogs((current) => [...current.slice(-(MAX_LOGS - 1)), line]);
    };

    window.addEventListener("message", handleMessage);

    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return {
    logs,
    setLogs,
    problems,
    setProblems,
    previewDoc,
    runId,
    building,
    stale,
    setStale,
    iframeRef,
    runWith,
    runCode,
    clearOutput,
  };
}
