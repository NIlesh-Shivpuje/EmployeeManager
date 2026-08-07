import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { EmployeeProvider } from './state/EmployeeContext'
import { UndoToastProvider } from './state/UndoToastContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EmployeeProvider>
      <UndoToastProvider>
        <App />
      </UndoToastProvider>
    </EmployeeProvider>
  </StrictMode>,
)
