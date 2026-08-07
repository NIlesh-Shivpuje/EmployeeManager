import type { Employee } from '../types';

const HEADERS = ['ID', 'Name', 'Email', 'Department', 'Salary'];

export function employeesToCsv(employees: Employee[]): string {
  const rows = employees.map((e) =>
    [e.id, csvEscape(e.name), csvEscape(e.email), csvEscape(e.department), e.salary].join(',')
  );
  return [HEADERS.join(','), ...rows].join('\n');
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Minimal CSV line parser: handles quoted fields with embedded commas
 * and escaped double-quotes ("") - enough for the export format above
 * and for typical spreadsheet-exported CSVs. */
function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

export interface ParsedCsvRow {
  id: string;
  name: string;
  email: string;
  department: string;
  salary: string;
  lineNumber: number;
}

/** Parses raw CSV text into row objects, tolerant of a header row in any
 * casing/order absence - we simply assume the export column order. */
export function parseCsv(text: string): ParsedCsvRow[] {
  const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];

  const startIndex = /^id$/i.test(parseCsvLine(lines[0])[0]?.trim() ?? '') ? 1 : 0;

  const rows: ParsedCsvRow[] = [];
  for (let i = startIndex; i < lines.length; i++) {
    const [id = '', name = '', email = '', department = '', salary = ''] = parseCsvLine(lines[i]);
    rows.push({ id, name, email, department, salary, lineNumber: i + 1 });
  }
  return rows;
}
