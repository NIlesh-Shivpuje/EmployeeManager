interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPrev: () => void;
  onNext: () => void;
}

export function Pagination({ currentPage, totalPages, totalItems, onPrev, onNext }: PaginationProps) {
  return (
    <div className="card pagination">
      <span>
        Page {totalPages === 0 ? 0 : currentPage} of {totalPages} · {totalItems} employee
        {totalItems === 1 ? '' : 's'}
      </span>
      <div className="page-controls">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onPrev}
          disabled={currentPage <= 1}
        >
          Prev
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onNext}
          disabled={currentPage >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}
