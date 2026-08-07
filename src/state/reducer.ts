import type { Employee } from '../types';

export type EmployeeAction =
  | { type: 'ADD_EMPLOYEE'; payload: Employee }
  | { type: 'UPDATE_EMPLOYEE'; originalId: number; payload: Employee }
  | { type: 'SOFT_DELETE'; ids: number[] }
  | { type: 'RESTORE'; ids: number[] }
  | { type: 'PURGE'; ids: number[] }
  | { type: 'IMPORT_EMPLOYEES'; payload: Employee[] }
  | { type: 'REPLACE_ALL'; payload: Employee[] };

export function employeeReducer(state: Employee[], action: EmployeeAction): Employee[] {
  switch (action.type) {
    case 'ADD_EMPLOYEE':
      return [...state, action.payload];

    case 'UPDATE_EMPLOYEE':
      return state.map((emp) => (emp.id === action.originalId ? action.payload : emp));

    case 'SOFT_DELETE': {
      const ids = new Set(action.ids);
      const now = Date.now();
      return state.map((emp) => (ids.has(emp.id) ? { ...emp, deletedAt: now } : emp));
    }

    case 'RESTORE': {
      const ids = new Set(action.ids);
      return state.map((emp) => (ids.has(emp.id) ? { ...emp, deletedAt: null } : emp));
    }

    case 'PURGE': {
      const ids = new Set(action.ids);
      return state.filter((emp) => !ids.has(emp.id));
    }

    case 'IMPORT_EMPLOYEES':
      return [...state, ...action.payload];

    case 'REPLACE_ALL':
      return action.payload;

    default:
      return state;
  }
}
