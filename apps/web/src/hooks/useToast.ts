import { useCallback, useEffect, useRef, useState } from "react";
import type { ToastMessage } from "../components/playground/Toast";

const TOAST_DURATION = 3400;

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const showToast = useCallback(
    (message: string, tone: "info" | "error" = "info") => {
      window.clearTimeout(timerRef.current);
      setToast({ id: Date.now(), message, tone });
      timerRef.current = window.setTimeout(
        () => setToast(null),
        TOAST_DURATION
      );
    },
    []
  );

  const closeToast = useCallback(() => {
    window.clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current);
    },
    []
  );

  return { toast, showToast, closeToast };
}
