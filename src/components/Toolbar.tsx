import type { ChangeEvent } from 'react';
import { downloadCsv, employeesToCsv } from '../utils/csv';
import type { Employee } from '../types';
import { CsvImport } from './CsvImport';

interface ToolbarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  pageSize: number;
  onPageSizeChange: (size: number) => void;
  employees: Employee[];
}

export function Toolbar({
  searchInput,
  onSearchChange,
  pageSize,
  onPageSizeChange,
  employees,
}: ToolbarProps) {
  function handleExport() {
    const active = employees.filter((e) => e.deletedAt === null);
    downloadCsv('employees.csv', employeesToCsv(active));
  }

  function handlePageSize(e: ChangeEvent<HTMLSelectElement>) {
    onPageSizeChange(Number(e.target.value));
  }

  return (
    <div className="card toolbar">
      <div className="search-field">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" stroke="currentColor" strokeWidth="2" />
        </svg>
        <input
          type="text"
          placeholder="Search by name, ID, or email…"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search employees by name, ID, or email"
        />
      </div>

      <label className="select-field">
        Rows per page
        <select value={pageSize} onChange={handlePageSize} aria-label="Rows per page">
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={20}>20</option>
        </select>
      </label>

      <div className="toolbar-spacer" />

      <CsvImport />
      <button type="button" className="btn btn-secondary" onClick={handleExport}>
        Export CSV
      </button>
    </div>
  );
}
