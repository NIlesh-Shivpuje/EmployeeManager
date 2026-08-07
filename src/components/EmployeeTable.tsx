import type { Employee, SortField, SortState } from '../types';
import { EmployeeRow } from './EmployeeRow';

interface EmployeeTableProps {
  pageEmployees: Employee[];
  allActiveEmployees: Employee[];
  sort: SortState;
  onSort: (field: SortField) => void;
  editingId: number | null;
  onEditStart: (id: number) => void;
  onEditCancel: () => void;
  onEditSave: (originalId: number, updated: Employee) => void;
  onDeleteRequest: (employee: Employee) => void;
  selectedIds: Set<number>;
  onToggleSelect: (id: number) => void;
  onToggleSelectAllOnPage: () => void;
  hasAnyEmployees: boolean;
}

function SortIcon({ field, sort }: { field: SortField; sort: SortState }) {
  if (sort.field !== field || !sort.direction) return <span className="sort-icon">↕</span>;
  return <span className="sort-icon">{sort.direction === 'asc' ? '↑' : '↓'}</span>;
}

export function EmployeeTable({
  pageEmployees,
  allActiveEmployees,
  sort,
  onSort,
  editingId,
  onEditStart,
  onEditCancel,
  onEditSave,
  onDeleteRequest,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllOnPage,
  hasAnyEmployees,
}: EmployeeTableProps) {
  const allOnPageSelected =
    pageEmployees.length > 0 && pageEmployees.every((e) => selectedIds.has(e.id));

  return (
    <div className="card table-wrap">
      <table>
        <thead>
          <tr>
            <th className="checkbox-cell">
              <input
                type="checkbox"
                checked={allOnPageSelected}
                onChange={onToggleSelectAllOnPage}
                aria-label="Select all employees on this page"
                disabled={pageEmployees.length === 0}
              />
            </th>
            <th>ID</th>
            <th
              className="sortable"
              onClick={() => onSort('name')}
              role="button"
              tabIndex={0}
              aria-sort={
                sort.field === 'name' && sort.direction
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
              }
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSort('name')}
            >
              Name / Email
              <SortIcon field="name" sort={sort} />
            </th>
            <th>Department</th>
            <th
              className="sortable"
              onClick={() => onSort('salary')}
              role="button"
              tabIndex={0}
              aria-sort={
                sort.field === 'salary' && sort.direction
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
              }
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSort('salary')}
            >
              Salary
              <SortIcon field="salary" sort={sort} />
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pageEmployees.map((emp) => (
            <EmployeeRow
              key={emp.id}
              employee={emp}
              isEditing={editingId === emp.id}
              isSelected={selectedIds.has(emp.id)}
              allActiveEmployees={allActiveEmployees}
              onEditStart={onEditStart}
              onEditCancel={onEditCancel}
              onEditSave={onEditSave}
              onDeleteRequest={onDeleteRequest}
              onToggleSelect={onToggleSelect}
            />
          ))}
        </tbody>
      </table>

      {pageEmployees.length === 0 && (
        <div className="empty-state">
          {hasAnyEmployees ? (
            <>
              <h3>No matches</h3>
              <p>No employees match your current search.</p>
            </>
          ) : (
            <>
              <h3>No employees yet</h3>
              <p>Add your first employee using the form above.</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
