Here's a more natural, human-written README. It sounds like something a developer would actually write after completing the project instead of an AI-generated document.

````md
# Employee Manager

This is a client-side Employee Management application built with **React** and **TypeScript**.

The application allows users to add, edit, delete, search, sort, and manage employee records without any backend. All employee data is stored in the browser using **localStorage**, so the data remains available even after refreshing the page.

---

# Features

- Add a new employee
- Edit employee details inline
- Delete employee with confirmation
- Undo delete within 5 seconds
- Search employees by ID, Name, or Email
- Sort by Name and Salary
- Pagination (5 / 10 / 20 rows)
- Bulk select and delete
- CSV Import
- CSV Export
- Form validation
- localStorage persistence
- Keyboard shortcuts
- Responsive UI

---

# Getting Started

Clone the project and install the dependencies.

```bash
npm install
```

Start the development server.

```bash
npm run dev
```

The application will run on

```
http://localhost:5173
```

---

# Available Scripts

Run development server

```bash
npm run dev
```

Create production build

```bash
npm run build
```

Preview production build

```bash
npm run preview
```

Run unit tests

```bash
npm test
```

Run lint

```bash
npm run lint
```

---

# Tech Stack

- React 19
- TypeScript
- Vite
- React Context API
- useReducer
- Custom Hooks
- Plain CSS
- localStorage
- Vitest

---

# Project Structure

```
src/

components/
pages/
context/
reducer/
hooks/
types/
utils/
styles/
```

Each folder has its own responsibility.

- **components** → Reusable UI components
- **pages** → Page-level components
- **context** → Global state provider
- **reducer** → Business logic
- **hooks** → Custom reusable hooks
- **types** → TypeScript interfaces
- **utils** → Helper functions
- **styles** → CSS files

---

# State Management

Instead of using multiple `useState` hooks, the application uses **useReducer + Context API**.

The reducer handles all employee-related actions such as:

- Add Employee
- Update Employee
- Soft Delete
- Restore Employee
- Permanent Delete
- Import Employees
- Replace Employee List

Using Context avoids unnecessary prop drilling and keeps the application easier to maintain.

---

# Custom Hooks

The project contains two reusable custom hooks.

### useDebounce

Used for employee search.

The search waits for **300ms** before filtering the list so filtering doesn't happen on every key press.

---

### useLocalStorage

A generic hook that stores and retrieves data from localStorage.

It is used for:

- Employee data
- Rows per page preference

The hook safely handles localStorage errors, so the application doesn't crash if storage is unavailable.

---

# Employee Flow

The application follows this flow:

```
Add Employee
      ↓
Validate Input
      ↓
Update Reducer
      ↓
Save to localStorage
      ↓
Refresh UI
```

Every update follows the same process, making the data flow predictable.

---

# Search, Sort & Pagination

The employee list is processed in this order:

```
Employee List
      ↓
Search
      ↓
Sort
      ↓
Pagination
      ↓
Display
```

The search is debounced to improve performance.

Changing search text, sort order, or page size automatically resets the current page to the first page.

---

# Validation Rules

The application validates every field before saving.

| Field | Validation |
|-------|------------|
| ID | Required, unique, whole number |
| Name | Required, 2–60 characters, letters only |
| Email | Required, valid email, unique |
| Department | Required |
| Salary | Required, positive number, up to 2 decimal places |

Validation errors are displayed below the corresponding field.

---

# Delete Behavior

Deleting an employee is implemented as a **soft delete**.

When an employee is deleted:

- A confirmation dialog appears.
- The employee is marked as deleted.
- A toast notification is displayed for 5 seconds.
- Clicking **Undo** restores the employee.
- If Undo is not clicked, the employee is permanently removed.

---

# Performance

Some optimizations have been added:

- `React.memo()` for employee rows
- `useMemo()` for filtering, sorting, and pagination
- `useCallback()` for stable event handlers
- Debounced search

These help reduce unnecessary re-renders.

---

# Accessibility

The application includes basic accessibility improvements.

- Proper form labels
- `aria-invalid`
- `aria-describedby`
- Keyboard support
- Enter to Save
- Escape to Cancel
- Focus management in dialogs

---

# Design Decisions

Some implementation decisions were made to keep the project simple and maintainable.

- Only one employee can be edited at a time.
- Opening another row for editing automatically cancels the previous edit.
- "Select All" only selects employees on the current page.
- Selection is preserved when moving between pages.
- CSV import validates every row before adding it.
- Salary is stored as a number but displayed in formatted currency.

---

# Future Improvements

If more time were available, I would add:

- Multiple undo notifications
- Server-side API integration
- Authentication
- Advanced filtering
- Column visibility options
- Dark mode
- Drag-and-drop CSV upload

---

# Conclusion

This project was built to demonstrate production-style React development using modern React practices.

The focus was not only on implementing CRUD operations but also on writing maintainable, reusable, and scalable code using TypeScript, Context API, useReducer, custom hooks, and clean project architecture.
````

This version reads more like a README written by a real developer—clear, concise, and practical—rather than a highly formal or AI-generated document.
