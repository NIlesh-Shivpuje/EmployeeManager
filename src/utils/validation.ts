import { DEPARTMENTS } from '../types';
import type { Employee, EmployeeDraft, FieldErrors } from '../types';

const NAME_RE = /^[A-Za-z\s-]{2,60}$/;
// Reasonably strict but not pedantic RFC-5322 email check.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SALARY_RE = /^\d+(\.\d{1,2})?$/;
const ID_RE = /^\d+$/;

export interface ValidationContext {
  /** Active (non soft-deleted) employees, excluding the row currently being edited. */
  others: Employee[];
}

export function validateDraft(draft: EmployeeDraft, ctx: ValidationContext): FieldErrors {
  const errors: FieldErrors = {};

  // --- ID ---
  const idTrimmed = draft.id.trim();
  if (!idTrimmed) {
    errors.id = 'ID is required.';
  } else if (!ID_RE.test(idTrimmed)) {
    errors.id = 'ID must be a whole number.';
  } else if (ctx.others.some((e) => e.id === Number(idTrimmed))) {
    errors.id = 'This ID is already in use.';
  }

  // --- Name ---
  const nameTrimmed = draft.name.trim();
  if (!nameTrimmed) {
    errors.name = 'Name is required.';
  } else if (!NAME_RE.test(nameTrimmed)) {
    errors.name = 'Name must be 2-60 characters: letters, spaces, hyphens only.';
  }

  // --- Email ---
  const emailTrimmed = draft.email.trim();
  if (!emailTrimmed) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_RE.test(emailTrimmed)) {
    errors.email = 'Enter a valid email address.';
  } else if (ctx.others.some((e) => e.email.toLowerCase() === emailTrimmed.toLowerCase())) {
    errors.email = 'This email is already in use.';
  }

  // --- Department ---
  if (!draft.department || !DEPARTMENTS.includes(draft.department)) {
    errors.department = 'Select a department.';
  }

  // --- Salary ---
  const salaryTrimmed = draft.salary.trim();
  if (!salaryTrimmed) {
    errors.salary = 'Salary is required.';
  } else if (!SALARY_RE.test(salaryTrimmed)) {
    errors.salary = 'Salary must be a positive number with up to 2 decimals.';
  } else if (Number(salaryTrimmed) <= 0) {
    errors.salary = 'Salary must be greater than zero.';
  }

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function draftToEmployee(draft: EmployeeDraft): Employee {
  return {
    id: Number(draft.id.trim()),
    name: draft.name.trim(),
    email: draft.email.trim(),
    department: draft.department as Employee['department'],
    salary: Number(draft.salary.trim()),
    deletedAt: null,
  };
}
