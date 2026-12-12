import { Routes, Route, Navigate } from "react-router-dom";
import {LoginPage} from "./pages/LoginPage.tsx";
import {CadastroPage} from "./pages/CadastroPage.tsx";


function App() {

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<CadastroPage/>} />
      <Route path="/" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
