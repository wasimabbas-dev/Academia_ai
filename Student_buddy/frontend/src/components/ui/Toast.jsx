import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { createContext, useContext, useState, useCallback, useRef } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const addToast = useCallback((message, type = 'info') => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const types = {
    success: 'bg-success-light border border-success-light/50 text-success-text',
    error: 'bg-error-light border border-error-light/50 text-error-text',
    info: 'bg-ink text-white',
    warning: 'bg-warning-light border border-warning-light/50 text-warning-text',
  };

  const icons = {
    success: <CheckCircle className="w-5 h-5 text-success-dark shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-error-dark shrink-0" />,
    info: <Info className="w-5 h-5 text-white shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-warning-dark shrink-0" />,
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div
        className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-[calc(100vw-1.5rem)]"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            onClick={() => removeToast(t.id)}
            className={`pointer-events-auto px-5 py-4 rounded-xl shadow-lg border text-sm flex items-start gap-4 animate-slide-up cursor-pointer ${types[t.type]}`}
          >
            {icons[t.type]}
            <div className="flex-1 min-w-0">
              <p className="font-medium break-words">{t.message}</p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeToast(t.id);
              }}
              className="ml-2 opacity-70 hover:opacity-100 transition-opacity shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};