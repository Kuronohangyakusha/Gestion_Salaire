import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { UtilisateurProvider } from './contextes/UtilisateurContext.jsx'
import { EntrepriseProvider } from './contextes/EntrepriseContext.jsx'
import { EmployeProvider } from './contextes/EmployeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UtilisateurProvider>
      <EntrepriseProvider>
        <EmployeProvider>
          <App />
        </EmployeProvider>
      </EntrepriseProvider>
    </UtilisateurProvider>
  </StrictMode>,
)
