import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useEmployees } from '../state/EmployeeContext';
import { DEPARTMENTS, emptyDraft } from '../types';
import type { Department, EmployeeDraft } from '../types';
import { draftToEmployee, hasErrors, validateDraft } from '../utils/validation';
import { FieldError } from './FieldError';

export function AddEmployeeForm() {
  const { employees, dispatch } = useEmployees();
  const nextId = useMemo(
    () => String(employees.reduce((max, employee) => Math.max(max, employee.id), 0) + 1),
    [employees]
  );
  const [draft, setDraft] = useState<EmployeeDraft>(emptyDraft);
  const [errors, setErrors] = useState<ReturnType<typeof validateDraft>>({});
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setDraft((prev) => ({ ...prev, id: nextId }));
  }, [nextId]);

  const activeEmployees = employees.filter((e) => e.deletedAt === null);

  function updateField<K extends keyof EmployeeDraft>(field: K, value: EmployeeDraft[K]) {
    setDraft((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const nextErrors = validateDraft(draft, { others: activeEmployees });
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    dispatch({ type: 'ADD_EMPLOYEE', payload: draftToEmployee(draft) });
    // Only clear the form after a fully successful add (Q1).
    setDraft(emptyDraft);
    setErrors({});
    setTouched(false);
  }

  const showErrors = touched;

  return (
    <form className="card add-form" onSubmit={handleSubmit} noValidate>
      <h2>Add new employee</h2>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="add-id">ID</label>
          <input
            id="add-id"
            value={draft.id}
            readOnly
            aria-readonly="true"
            aria-invalid={Boolean(showErrors && errors.id)}
            aria-describedby="add-id-error"
          />
          <FieldError id="add-id-error" message={showErrors ? errors.id : undefined} />
        </div>

        <div className="field">
          <label htmlFor="add-name">Name</label>
          <input
            id="add-name"
            value={draft.name}
            onChange={(e) => updateField('name', e.target.value)}
            aria-invalid={Boolean(showErrors && errors.name)}
            aria-describedby="add-name-error"
          />
          <FieldError id="add-name-error" message={showErrors ? errors.name : undefined} />
        </div>

        <div className="field">
          <label htmlFor="add-email">Email</label>
          <input
            id="add-email"
            type="email"
            value={draft.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={Boolean(showErrors && errors.email)}
            aria-describedby="add-email-error"
          />
          <FieldError id="add-email-error" message={showErrors ? errors.email : undefined} />
        </div>

        <div className="field">
          <label htmlFor="add-department">Department</label>
          <select
            id="add-department"
            value={draft.department}
            onChange={(e) => updateField('department', e.target.value as Department)}
            aria-invalid={Boolean(showErrors && errors.department)}
            aria-describedby="add-department-error"
          >
            <option value="">Select…</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <FieldError
            id="add-department-error"
            message={showErrors ? errors.department : undefined}
          />
        </div>

        <div className="field">
          <label htmlFor="add-salary">Salary</label>
          <input
            id="add-salary"
            value={draft.salary}
            onChange={(e) => updateField('salary', e.target.value)}
            aria-invalid={Boolean(showErrors && errors.salary)}
            aria-describedby="add-salary-error"
            inputMode="decimal"
          />
          <FieldError id="add-salary-error" message={showErrors ? errors.salary : undefined} />
        </div>

        <div className="field field-submit">
          <button type="submit" className="btn btn-primary">
            Add Employee
          </button>
        </div>
      </div>
    </form>
  );
}
