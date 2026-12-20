import { Routes, Route, Navigate } from "react-router-dom";
import { LoginPage } from "./pages/Login/LoginPage.tsx";
import {CadastroPage} from "./pages/Cadastro/CadastroPage.tsx";
import { DashboardPage } from "./pages/DashboardPage";
import { VisitanteRoute } from "./routes/VisitanteRoute"
import { ProtectedRoute } from "./routes/ProtectedRoute"


function App() {

  return (
      <Routes>
          <Route element={<VisitanteRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/cadastro" element={<CadastroPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<p>Página não encontrada</p>} />
      </Routes>
  )
}

export default App
