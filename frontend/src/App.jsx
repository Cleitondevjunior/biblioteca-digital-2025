/**
 * Sistema de Biblioteca Digital - Frontend
 * Desenvolvido por: Cleiton Andrade
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas públicas
import Login from './pages/Login';
import Register from './pages/Register';

// Páginas do usuário
import Catalogo from './pages/Catalogo';
import MeusEmprestimos from './pages/MeusEmprestimos';

// Páginas admin
import Dashboard from './pages/admin/Dashboard';
import LogsAcesso from './pages/admin/LogsAcesso';
import GerenciarEmprestimos from './pages/admin/GerenciarEmprestimos';
import GerenciarLivros from './pages/admin/GerenciarLivros';
import GerenciarUsuarios from './pages/admin/GerenciarUsuarios';
import GerenciarAutores from './pages/admin/GerenciarAutores';
import GerenciarCategorias from './pages/admin/GerenciarCategorias';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* Catálogo (semi-público - navegar sem login, emprestar requer login) */}
          <Route path="/" element={<Catalogo />} />

          {/* Rotas protegidas */}
          <Route
            path="/meus-emprestimos"
            element={
              <ProtectedRoute>
                <MeusEmprestimos />
              </ProtectedRoute>
            }
          />

          {/* Rotas admin */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireStaff>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <ProtectedRoute requireAdmin>
                <LogsAcesso />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/usuarios"
            element={
              <ProtectedRoute requireAdmin>
                <GerenciarUsuarios />
              </ProtectedRoute>
            }
          />

          {/* Rotas staff (bibliotecário ou admin) */}
          <Route
            path="/admin/emprestimos"
            element={
              <ProtectedRoute requireStaff>
                <GerenciarEmprestimos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/livros"
            element={
              <ProtectedRoute requireStaff>
                <GerenciarLivros />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/autores"
            element={
              <ProtectedRoute requireStaff>
                <GerenciarAutores />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/categorias"
            element={
              <ProtectedRoute requireStaff>
                <GerenciarCategorias />
              </ProtectedRoute>
            }
          />

          {/* Rota padrão */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
