import { createContext, useContext, useEffect, useReducer } from 'react';
import type { Dispatch, ReactNode } from 'react';
import type { Employee } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { employeeReducer } from './reducer';
import type { EmployeeAction } from './reducer';

const STORAGE_KEY = 'employee-manager:employees';

interface EmployeeContextValue {
  employees: Employee[];
  dispatch: Dispatch<EmployeeAction>;
  isPersisted: boolean;
}

const EmployeeContext = createContext<EmployeeContextValue | undefined>(undefined);

export function EmployeeProvider({ children }: { children: ReactNode }) {
  // Source of truth for persistence: reads once on mount, and receives
  // writes below whenever the reducer state changes.
  const [storedEmployees, setStoredEmployees, { isPersisted }] = useLocalStorage<Employee[]>(
    STORAGE_KEY,
    []
  );

  // Source of truth for app logic: all CRUD flows through these actions
  // so behavior stays unit-testable independent of React (see reducer.test.ts).
  const [employees, dispatch] = useReducer(employeeReducer, storedEmployees);

  useEffect(() => {
    setStoredEmployees(employees);
    // setStoredEmployees is stable (useCallback in useLocalStorage) so this
    // effect only re-runs when the employee list itself actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees]);

  return (
    <EmployeeContext.Provider value={{ employees, dispatch, isPersisted }}>
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees(): EmployeeContextValue {
  const ctx = useContext(EmployeeContext);
  if (!ctx) throw new Error('useEmployees must be used within an EmployeeProvider');
  return ctx;
}
