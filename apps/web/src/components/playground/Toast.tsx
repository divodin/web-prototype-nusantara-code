import { cx } from "@ncode/ui";
import { Icon } from "./Icon";

export interface ToastMessage {
  id: number;
  message: string;
  tone: "info" | "error";
}

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: ToastProps) {
  if (!toast) {
    return null;
  }

  return (
    <div
      className={cx("pg-toast", toast.tone === "error" && "pg-toast--error")}
      role="status"
      key={toast.id}
    >
      <Icon name={toast.tone === "error" ? "error" : "check"} size={15} />
      <span>{toast.message}</span>
      <button type="button" aria-label="Tutup notifikasi" onClick={onClose}>
        <Icon name="close" size={13} />
      </button>
    </div>
  );
}
