import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddEmployeeForm } from './components/AddEmployeeForm';
import { BulkActionBar } from './components/BulkActionBar';
import { ConfirmDialog } from './components/ConfirmDialog';
import { EmployeeTable } from './components/EmployeeTable';
import { Pagination } from './components/Pagination';
import { Toolbar } from './components/Toolbar';
import { UndoToast } from './components/UndoToast';
import { useDebounce } from './hooks/useDebounce';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useEmployees } from './state/EmployeeContext';
import { useUndoToast } from './state/UndoToastContext';
import type { Employee, SortField, SortState } from './types';

type PendingDeleteTarget = { kind: 'single'; employee: Employee } | { kind: 'bulk'; ids: number[] };

function App() {
  const { employees, dispatch, isPersisted } = useEmployees();
  const { requestDelete } = useUndoToast();

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300); // Q5: 300ms debounce

  const [sort, setSort] = useState<SortState>({ field: null, direction: null });
  // Rows-per-page is a UI preference, persisted via the same generic
  // useLocalStorage hook used for the employee list (Q12: reusable, not
  // hardcoded to one data shape).
  const [pageSize, setPageSize] = useLocalStorage<number>('employee-manager:pageSize', 5);
  const [currentPage, setCurrentPage] = useState(1);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<PendingDeleteTarget | null>(null);

  const activeEmployees = useMemo(() => employees.filter((e) => e.deletedAt === null), [employees]);

  // Filtering: only re-runs when the debounced term or the underlying list
  // changes, not on every keystroke (Q17).
  const filtered = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    if (!term) return activeEmployees;
    return activeEmployees.filter(
      (e) =>
        e.name.toLowerCase().includes(term) ||
        e.email.toLowerCase().includes(term) ||
        String(e.id).includes(term)
    );
  }, [activeEmployees, debouncedSearch]);

  // Sorting: recomputed only when the filtered set or sort state changes,
  // not on every render of the page (Q17).
  const sorted = useMemo(() => {
    if (!sort.field || !sort.direction) return filtered;
    const dir = sort.direction === 'asc' ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (sort.field === 'name') return a.name.localeCompare(b.name) * dir;
      return (a.salary - b.salary) * dir;
    });
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pageEmployees = useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize]
  );

  // Reset to page 1 whenever search, sort, or page size changes (Q7).
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, sort.field, sort.direction, pageSize]);

  // Stable callback identity so memoized EmployeeRow children don't
  // re-render just because App re-rendered (Q17).
  const handleSort = useCallback((field: SortField) => {
    setSort((prev) => {
      if (prev.field !== field) return { field, direction: 'asc' };
      if (prev.direction === 'asc') return { field, direction: 'desc' };
      return { field: null, direction: null };
    });
  }, []);

  const handleEditStart = useCallback((id: number) => setEditingId(id), []);
  const handleEditCancel = useCallback(() => setEditingId(null), []);
  const handleEditSave = useCallback(
    (originalId: number, updated: Employee) => {
      dispatch({ type: 'UPDATE_EMPLOYEE', originalId, payload: updated });
      setEditingId(null);
    },
    [dispatch]
  );

  const handleToggleSelect = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleToggleSelectAllOnPage = useCallback(() => {
    setSelectedIds((prev) => {
      const allSelected = pageEmployees.length > 0 && pageEmployees.every((e) => prev.has(e.id));
      const next = new Set(prev);
      if (allSelected) {
        pageEmployees.forEach((e) => next.delete(e.id));
      } else {
        pageEmployees.forEach((e) => next.add(e.id));
      }
      return next;
    });
  }, [pageEmployees]);

  function confirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.kind === 'single') {
      requestDelete([deleteTarget.employee.id], `Deleted ${deleteTarget.employee.name}.`);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(deleteTarget.employee.id);
        return next;
      });
      if (editingId === deleteTarget.employee.id) setEditingId(null);
    } else {
      requestDelete(
        deleteTarget.ids,
        `Deleted ${deleteTarget.ids.length} employee${deleteTarget.ids.length === 1 ? '' : 's'}.`
      );
      setSelectedIds(new Set());
      if (editingId !== null && deleteTarget.ids.includes(editingId)) setEditingId(null);
    }
    setDeleteTarget(null);
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Employee Manager</h1>
          <div className="subtitle">{activeEmployees.length} active employees on record</div>
        </div>
        {!isPersisted && (
          <div className="storage-warning">
            Changes aren't being saved to this browser (storage is unavailable).
          </div>
        )}
      </header>

      <AddEmployeeForm />

      <Toolbar
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        pageSize={pageSize}
        onPageSizeChange={setPageSize}
        employees={employees}
      />

      <BulkActionBar
        selectedCount={selectedIds.size}
        onDeleteSelected={() => setDeleteTarget({ kind: 'bulk', ids: Array.from(selectedIds) })}
        onClearSelection={() => setSelectedIds(new Set())}
      />

      <EmployeeTable
        pageEmployees={pageEmployees}
        allActiveEmployees={activeEmployees}
        sort={sort}
        onSort={handleSort}
        editingId={editingId}
        onEditStart={handleEditStart}
        onEditCancel={handleEditCancel}
        onEditSave={handleEditSave}
        onDeleteRequest={(employee) => setDeleteTarget({ kind: 'single', employee })}
        selectedIds={selectedIds}
        onToggleSelect={handleToggleSelect}
        onToggleSelectAllOnPage={handleToggleSelectAllOnPage}
        hasAnyEmployees={activeEmployees.length > 0}
      />

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sorted.length}
        onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
        onNext={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
      />

      {deleteTarget && (
        <ConfirmDialog
          title={deleteTarget.kind === 'single' ? 'Delete employee?' : 'Delete selected employees?'}
          message={
            deleteTarget.kind === 'single'
              ? `This will remove ${deleteTarget.employee.name} from the list. You'll have 5 seconds to undo.`
              : `This will remove ${deleteTarget.ids.length} employee${
                  deleteTarget.ids.length === 1 ? '' : 's'
                } from the list. You'll have 5 seconds to undo.`
          }
          confirmLabel="Delete"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <UndoToast />
    </div>
  );
}

export default App;
