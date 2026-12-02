import { useCallback, useState } from "react";
import type {
  ConfirmOptions,
  DialogRequest,
  PromptOptions,
} from "../components/playground/Dialog";

export function useDialog() {
  const [request, setRequest] = useState<DialogRequest | null>(null);

  const openPrompt = useCallback((options: PromptOptions) => {
    setRequest({ kind: "prompt", ...options });
  }, []);

  const openConfirm = useCallback((options: ConfirmOptions) => {
    setRequest({ kind: "confirm", ...options });
  }, []);

  const closeDialog = useCallback(() => setRequest(null), []);

  return { request, openPrompt, openConfirm, closeDialog };
}
