import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from "./App";
import { AuthProvedor } from "./features/auth/AuthProvedor";

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter >
        <AuthProvedor>
            <App/>
        </AuthProvedor>
    </BrowserRouter>
  </StrictMode>,
)
