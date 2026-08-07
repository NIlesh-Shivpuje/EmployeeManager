import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useEmployees } from './EmployeeContext';

const UNDO_WINDOW_MS = 5000;

interface PendingDelete {
  ids: number[];
  message: string;
}

interface UndoToastContextValue {
  pending: PendingDelete | null;
  /** Soft-deletes the given ids and starts the 5s undo window. Any
   * previously pending batch is purged immediately (single-toast UX -
   * see README trade-offs). */
  requestDelete: (ids: number[], message: string) => void;
  undo: () => void;
}

const UndoToastContext = createContext<UndoToastContextValue | undefined>(undefined);

export function UndoToastProvider({ children }: { children: ReactNode }) {
  const { dispatch } = useEmployees();
  const [pending, setPending] = useState<PendingDelete | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const requestDelete = useCallback(
    (ids: number[], message: string) => {
      // Only one undo toast at a time: purge whatever batch was already
      // pending so we never lose track of soft-deleted rows.
      if (pending) {
        dispatch({ type: 'PURGE', ids: pending.ids });
        clearTimer();
      }
      dispatch({ type: 'SOFT_DELETE', ids });
      setPending({ ids, message });
      timerRef.current = setTimeout(() => {
        dispatch({ type: 'PURGE', ids });
        setPending(null);
        timerRef.current = null;
      }, UNDO_WINDOW_MS);
    },
    [dispatch, pending]
  );

  const undo = useCallback(() => {
    if (!pending) return;
    clearTimer();
    dispatch({ type: 'RESTORE', ids: pending.ids });
    setPending(null);
  }, [dispatch, pending]);

  useEffect(() => () => clearTimer(), []);

  return (
    <UndoToastContext.Provider value={{ pending, requestDelete, undo }}>
      {children}
    </UndoToastContext.Provider>
  );
}

export function useUndoToast(): UndoToastContextValue {
  const ctx = useContext(UndoToastContext);
  if (!ctx) throw new Error('useUndoToast must be used within an UndoToastProvider');
  return ctx;
}
