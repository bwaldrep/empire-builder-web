import { createContext, type ReactNode, useCallback, useContext, useRef, useState } from 'react';

export type ToastKind = 'info' | 'error' | 'success' | 'ai';
interface Toast {
  id: number;
  text: string;
  kind: ToastKind;
}

type Push = (text: string, kind?: ToastKind) => void;
const ToastContext = createContext<Push>(() => undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const push = useCallback<Push>((text, kind = 'info') => {
    const id = next.current++;
    setToasts((t) => [...t.filter((x) => x.text !== text).slice(-2), { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 4200 : kind === 'ai' ? 5200 : 2600);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <button
            key={t.id}
            className={`toast toast-${t.kind}`}
            onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}
          >
            {t.text}
          </button>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): Push {
  return useContext(ToastContext);
}
