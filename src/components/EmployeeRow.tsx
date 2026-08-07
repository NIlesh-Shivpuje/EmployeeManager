import { memo, useEffect, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { DEPARTMENTS, employeeToDraft } from '../types';
import type { Department, Employee, EmployeeDraft } from '../types';
import { draftToEmployee, hasErrors, validateDraft } from '../utils/validation';
import { FieldError } from './FieldError';

interface EmployeeRowProps {
  employee: Employee;
  isEditing: boolean;
  isSelected: boolean;
  allActiveEmployees: Employee[];
  onEditStart: (id: number) => void;
  onEditCancel: () => void;
  onEditSave: (originalId: number, updated: Employee) => void;
  onDeleteRequest: (employee: Employee) => void;
  onToggleSelect: (id: number) => void;
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

function EmployeeRowImpl({
  employee,
  isEditing,
  isSelected,
  allActiveEmployees,
  onEditStart,
  onEditCancel,
  onEditSave,
  onDeleteRequest,
  onToggleSelect,
}: EmployeeRowProps) {
  const [draft, setDraft] = useState<EmployeeDraft>(() => employeeToDraft(employee));
  const [errors, setErrors] = useState<ReturnType<typeof validateDraft>>({});

  // Re-seed the draft whenever this row enters edit mode fresh.
  useEffect(() => {
    if (isEditing) {
      setDraft(employeeToDraft(employee));
      setErrors({});
    }
    // Only reset on entering edit mode, not on every employee change,
    // so we don't clobber in-progress typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditing]);

  // Uniqueness checks must exclude this row's own current values while
  // editing (Q2), so we filter this employee out of the comparison set.
  // Only recomputed when the underlying list or this row's id changes.
  const otherActiveEmployees = useMemo(
    () => allActiveEmployees.filter((e) => e.id !== employee.id),
    [allActiveEmployees, employee.id]
  );

  function updateField<K extends keyof EmployeeDraft>(field: K, value: EmployeeDraft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSave() {
    const nextErrors = validateDraft(draft, { others: otherActiveEmployees });
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;
    onEditSave(employee.id, draftToEmployee(draft));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTableRowElement>) {
    if (!isEditing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onEditCancel();
    }
  }

  if (isEditing) {
    return (
      <tr className="editing" onKeyDown={handleKeyDown}>
        <td className="checkbox-cell" />
        <td className="edit-cell">
          <label className="visually-hidden" htmlFor={`edit-id-${employee.id}`}>
            ID
          </label>
          <input
            id={`edit-id-${employee.id}`}
            value={draft.id}
            onChange={(e) => updateField('id', e.target.value)}
            aria-invalid={Boolean(errors.id)}
            aria-describedby={`edit-id-error-${employee.id}`}
            autoFocus
          />
          <FieldError id={`edit-id-error-${employee.id}`} message={errors.id} />
        </td>
        <td className="edit-cell" colSpan={1}>
          <label className="visually-hidden" htmlFor={`edit-name-${employee.id}`}>
            Name
          </label>
          <input
            id={`edit-name-${employee.id}`}
            value={draft.name}
            onChange={(e) => updateField('name', e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={`edit-name-error-${employee.id}`}
          />
          <FieldError id={`edit-name-error-${employee.id}`} message={errors.name} />
          <label className="visually-hidden" htmlFor={`edit-email-${employee.id}`}>
            Email
          </label>
          <input
            id={`edit-email-${employee.id}`}
            style={{ marginTop: 6 }}
            value={draft.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={`edit-email-error-${employee.id}`}
          />
          <FieldError id={`edit-email-error-${employee.id}`} message={errors.email} />
        </td>
        <td className="edit-cell">
          <label className="visually-hidden" htmlFor={`edit-dept-${employee.id}`}>
            Department
          </label>
          <select
            id={`edit-dept-${employee.id}`}
            value={draft.department}
            onChange={(e) => updateField('department', e.target.value as Department)}
            aria-invalid={Boolean(errors.department)}
            aria-describedby={`edit-dept-error-${employee.id}`}
          >
            <option value="">Select…</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <FieldError id={`edit-dept-error-${employee.id}`} message={errors.department} />
        </td>
        <td className="edit-cell">
          <label className="visually-hidden" htmlFor={`edit-salary-${employee.id}`}>
            Salary
          </label>
          <input
            id={`edit-salary-${employee.id}`}
            value={draft.salary}
            onChange={(e) => updateField('salary', e.target.value)}
            aria-invalid={Boolean(errors.salary)}
            aria-describedby={`edit-salary-error-${employee.id}`}
          />
          <FieldError id={`edit-salary-error-${employee.id}`} message={errors.salary} />
        </td>
        <td>
          <div className="row-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave}>
              Save
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onEditCancel}>
              Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr>
      <td className="checkbox-cell">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onToggleSelect(employee.id)}
          aria-label={`Select ${employee.name}`}
        />
      </td>
      <td className="cell-mono">{employee.id}</td>
      <td>
        <div className="cell-name">{employee.name}</div>
        <div className="cell-email">{employee.email}</div>
      </td>
      <td>
        <span className="dept-badge">{employee.department}</span>
      </td>
      <td className="cell-mono">{currency.format(employee.salary)}</td>
      <td>
        <div className="row-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEditStart(employee.id)}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDeleteRequest(employee)}
          >
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}

// Memoized because the table can render up to 20 rows per page; re-renders
// are skipped for rows whose own props (data, selection, edit state) are
// unchanged, even when a sibling row's local state changes.
export const EmployeeRow = memo(EmployeeRowImpl);
