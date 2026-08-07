import { describe, it, expect } from 'vitest';
import { employeeReducer } from './reducer';
import type { Employee } from '../types';

function makeEmployee(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@trc.com',
    department: 'Engineering',
    salary: 50000,
    deletedAt: null,
    ...overrides,
  };
}

describe('employeeReducer', () => {
  it('ADD_EMPLOYEE appends a new employee', () => {
    const state: Employee[] = [];
    const emp = makeEmployee();
    const next = employeeReducer(state, { type: 'ADD_EMPLOYEE', payload: emp });
    expect(next).toHaveLength(1);
    expect(next[0]).toEqual(emp);
    // original state is untouched (immutability)
    expect(state).toHaveLength(0);
  });

  it('UPDATE_EMPLOYEE replaces the matching row by original id', () => {
    const state = [makeEmployee({ id: 1, name: 'John Doe' })];
    const updated = makeEmployee({ id: 2, name: 'John D. Renamed' });
    const next = employeeReducer(state, {
      type: 'UPDATE_EMPLOYEE',
      originalId: 1,
      payload: updated,
    });
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe(2);
    expect(next[0].name).toBe('John D. Renamed');
  });

  it('UPDATE_EMPLOYEE leaves other rows untouched', () => {
    const state = [makeEmployee({ id: 1 }), makeEmployee({ id: 2, email: 'a@b.com' })];
    const next = employeeReducer(state, {
      type: 'UPDATE_EMPLOYEE',
      originalId: 1,
      payload: makeEmployee({ id: 1, name: 'Changed' }),
    });
    expect(next[1]).toEqual(state[1]);
  });

  it('SOFT_DELETE stamps deletedAt for the given ids only', () => {
    const state = [makeEmployee({ id: 1 }), makeEmployee({ id: 2 })];
    const next = employeeReducer(state, { type: 'SOFT_DELETE', ids: [1] });
    expect(next[0].deletedAt).not.toBeNull();
    expect(next[1].deletedAt).toBeNull();
  });

  it('SOFT_DELETE supports multiple ids at once (bulk delete)', () => {
    const state = [makeEmployee({ id: 1 }), makeEmployee({ id: 2 }), makeEmployee({ id: 3 })];
    const next = employeeReducer(state, { type: 'SOFT_DELETE', ids: [1, 3] });
    expect(next[0].deletedAt).not.toBeNull();
    expect(next[1].deletedAt).toBeNull();
    expect(next[2].deletedAt).not.toBeNull();
  });

  it('RESTORE clears deletedAt for the given ids', () => {
    const state = [makeEmployee({ id: 1, deletedAt: Date.now() })];
    const next = employeeReducer(state, { type: 'RESTORE', ids: [1] });
    expect(next[0].deletedAt).toBeNull();
  });

  it('PURGE permanently removes the given ids', () => {
    const state = [makeEmployee({ id: 1 }), makeEmployee({ id: 2 })];
    const next = employeeReducer(state, { type: 'PURGE', ids: [1] });
    expect(next).toHaveLength(1);
    expect(next[0].id).toBe(2);
  });

  it('IMPORT_EMPLOYEES appends a batch of employees', () => {
    const state = [makeEmployee({ id: 1 })];
    const batch = [makeEmployee({ id: 2 }), makeEmployee({ id: 3 })];
    const next = employeeReducer(state, { type: 'IMPORT_EMPLOYEES', payload: batch });
    expect(next).toHaveLength(3);
  });

  it('REPLACE_ALL swaps the entire list (used for hydration)', () => {
    const state = [makeEmployee({ id: 1 })];
    const replacement = [makeEmployee({ id: 9 })];
    const next = employeeReducer(state, { type: 'REPLACE_ALL', payload: replacement });
    expect(next).toEqual(replacement);
  });

  it('returns the same state reference for an unknown action (defensive default)', () => {
    const state = [makeEmployee({ id: 1 })];
    // @ts-expect-error - deliberately testing an invalid action type
    const next = employeeReducer(state, { type: 'NOT_REAL' });
    expect(next).toBe(state);
  });
});
