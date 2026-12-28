'use client';

import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import styles from './ToastContext.module.css';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((input) => {
    const options = typeof input === 'string' ? { title: input } : input || {};
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const duration = options.duration ?? 3200;

    setToasts((prev) => {
      const next = [
        ...prev,
        {
          id,
          title: options.title || 'Updated',
          message: options.message || '',
          actionLabel: options.actionLabel || '',
          actionHref: options.actionHref || '',
        },
      ];
      return next.slice(-2);
    });

    const timer = setTimeout(() => {
      dismissToast(id);
    }, duration);
    timersRef.current.set(id, timer);
  }, [dismissToast]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {toasts.length > 0 && (
        <div className={styles.toastContainer} aria-live="polite" role="status">
          {toasts.map((toast) => (
            <div key={toast.id} className={styles.toast}>
              <div className={styles.iconBadge}>
                <Check size={15} strokeWidth={2.5} />
              </div>
              <div className={styles.body}>
                <p className={styles.title}>{toast.title}</p>
                {toast.message && <p className={styles.message} title={toast.message}>{toast.message}</p>}
              </div>
              {toast.actionLabel && toast.actionHref && (
                <Link
                  href={toast.actionHref}
                  className={styles.actionLink}
                  onClick={() => dismissToast(toast.id)}
                >
                  {toast.actionLabel}
                </Link>
              )}
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
