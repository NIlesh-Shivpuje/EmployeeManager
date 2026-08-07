export const DEPARTMENTS = [
  'Engineering',
  'Marketing',
  'Finance',
  'Sales',
  'HR',
  'Operations',
] as const;

export type Department = (typeof DEPARTMENTS)[number];

/** A committed employee record. `deletedAt` is set for soft-deleted rows
 * pending permanent purge (see Q13 undo-delete flow) and is otherwise null. */
export interface Employee {
  id: number;
  name: string;
  email: string;
  department: Department;
  salary: number;
  deletedAt: number | null;
}

/** Shape of the Add/Edit form while the user is typing. Every field is a
 * plain string because inputs are strings; parsing/coercion happens at
 * validation time (see utils/validation.ts). */
export interface EmployeeDraft {
  id: string;
  name: string;
  email: string;
  department: Department | '';
  salary: string;
}

export type FieldErrors = Partial<Record<keyof EmployeeDraft, string>>;

export const emptyDraft: EmployeeDraft = {
  id: '',
  name: '',
  email: '',
  department: '',
  salary: '',
};

export function employeeToDraft(emp: Employee): EmployeeDraft {
  return {
    id: String(emp.id),
    name: emp.name,
    email: emp.email,
    department: emp.department,
    salary: String(emp.salary),
  };
}

export type SortField = 'name' | 'salary';
export type SortDirection = 'asc' | 'desc' | null;

export interface SortState {
  field: SortField | null;
  direction: SortDirection;
}
