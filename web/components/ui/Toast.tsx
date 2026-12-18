"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AlertTriangleIcon, CheckCircleIcon, CloseIcon, InfoIcon, XCircleIcon } from "./Icons";

export type ToastTone = "success" | "error" | "warning" | "info";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastMessage {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
  action?: ToastAction;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastMessage, "id">, durationMs?: number) => string;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue>({
  pushToast: () => "",
  dismissToast: () => undefined,
});

export function useToast() {
  return useContext(ToastContext);
}

const TONE_CLASS: Record<ToastTone, string> = {
  success: "bg-[#ECFDF3] border-[#86EFAC] text-[#14532D]",
  error: "bg-[#FEF2F2] border-[#FCA5A5] text-[#991B1B]",
  warning: "bg-[#FFFBEB] border-[#FCD34D] text-[#78350F]",
  info: "bg-[#EFF6FF] border-[#93C5FD] text-[#1E3A8A]",
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === "success") return <CheckCircleIcon size={18} />;
  if (tone === "error") return <XCircleIcon size={18} />;
  if (tone === "warning") return <AlertTriangleIcon size={18} />;
  return <InfoIcon size={18} />;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, "id">, durationMs = 5000): string => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      if (durationMs > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, durationMs);
      }
      return id;
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ pushToast, dismissToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto ps-animate-in rounded-[12px] border p-3.5 shadow-[var(--shadow-elevated)] flex items-start gap-2.5 ${TONE_CLASS[t.tone]}`}
          >
            <div className="mt-0.5">
              <ToastIcon tone={t.tone} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm leading-snug">{t.title}</p>
              {t.description ? <p className="text-xs mt-0.5 leading-relaxed">{t.description}</p> : null}
              {t.action ? (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismissToast(t.id);
                  }}
                  className="mt-2 inline-flex items-center min-h-[36px] px-2.5 py-1 rounded-[6px] bg-white/80 hover:bg-white text-xs font-semibold underline cursor-pointer"
                >
                  {t.action.label}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-[6px] hover:bg-black/5 cursor-pointer"
            >
              <CloseIcon size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
