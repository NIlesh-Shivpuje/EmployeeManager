import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useEmployees } from '../state/EmployeeContext';
import type { Employee, EmployeeDraft } from '../types';
import { parseCsv } from '../utils/csv';
import { draftToEmployee, hasErrors, validateDraft } from '../utils/validation';

interface ImportReport {
  accepted: number;
  skipped: number;
  reasons: string[];
}

export function CsvImport() {
  const { employees, dispatch } = useEmployees();
  const inputRef = useRef<HTMLInputElement>(null);
  const [report, setReport] = useState<ImportReport | null>(null);

  function handleClick() {
    setReport(null);
    inputRef.current?.click();
  }

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file) return;

    const text = await file.text();
    const rows = parseCsv(text);

    const active = employees.filter((emp) => emp.deletedAt === null);
    const accepted: Employee[] = [];
    const reasons: string[] = [];

    for (const row of rows) {
      const draft: EmployeeDraft = {
        id: row.id.trim(),
        name: row.name.trim(),
        email: row.email.trim(),
        department: row.department.trim() as EmployeeDraft['department'],
        salary: row.salary.trim(),
      };

      // Validate against both existing active employees and rows already
      // accepted earlier in this same import batch, so in-file duplicates
      // are caught too.
      const errors = validateDraft(draft, { others: [...active, ...accepted] });
      if (hasErrors(errors)) {
        const firstError = Object.values(errors)[0];
        reasons.push(`Row ${row.lineNumber}: ${firstError}`);
        continue;
      }
      accepted.push(draftToEmployee(draft));
    }

    if (accepted.length > 0) {
      dispatch({ type: 'IMPORT_EMPLOYEES', payload: accepted });
    }

    setReport({ accepted: accepted.length, skipped: rows.length - accepted.length, reasons });
  }

  return (
    <>
      <button type="button" className="btn btn-secondary" onClick={handleClick}>
        Import CSV
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        onChange={handleFileChange}
        className="visually-hidden"
        aria-label="Import employees from CSV file"
      />
      {report && (
        <div className="csv-report" role="status">
          Imported {report.accepted} row{report.accepted === 1 ? '' : 's'}, skipped{' '}
          {report.skipped}
          {report.reasons.length > 0 && (
            <>
              {' '}
              (
              {report.reasons.slice(0, 3).join('; ')}
              {report.reasons.length > 3 ? `; +${report.reasons.length - 3} more` : ''})
            </>
          )}
        </div>
      )}
    </>
  );
}
