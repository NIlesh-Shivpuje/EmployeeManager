import { useUndoToast } from '../state/UndoToastContext';

export function UndoToast() {
  const { pending, undo } = useUndoToast();

  if (!pending) return null;

  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{pending.message}</span>
      <button type="button" onClick={undo}>
        UNDO
      </button>
    </div>
  );
}
