interface BulkActionBarProps {
  selectedCount: number;
  onDeleteSelected: () => void;
  onClearSelection: () => void;
}

export function BulkActionBar({ selectedCount, onDeleteSelected, onClearSelection }: BulkActionBarProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="bulk-bar" role="region" aria-label="Bulk actions">
      <strong>
        {selectedCount} selected
      </strong>
      <button type="button" className="btn btn-ghost btn-sm" onClick={onClearSelection} style={{ color: '#fff' }}>
        Clear
      </button>
      <button type="button" className="btn btn-danger btn-sm" onClick={onDeleteSelected}>
        Delete selected
      </button>
    </div>
  );
}
