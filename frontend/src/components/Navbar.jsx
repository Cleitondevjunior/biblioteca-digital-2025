import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout, isAdmin, isBibliotecario } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-primary-700 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
            <span className="text-xl font-bold">Biblioteca Digital</span>
          </Link>

          <div className="flex items-center space-x-6">
            <Link to="/" className="hover:text-primary-200 transition">
              Catálogo
            </Link>

            {user && (
              <>
                <Link to="/meus-emprestimos" className="hover:text-primary-200 transition">
                  Meus Empréstimos
                </Link>

                {isBibliotecario() && (
                  <>
                    <Link to="/admin" className="hover:text-primary-200 transition font-medium">
                      📊 Dashboard
                    </Link>
                    <div className="relative">
                      <button 
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
                        className="hover:text-primary-200 transition"
                      >
                        Gerenciar ▾
                      </button>
                      {dropdownOpen && (
                        <div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50">
                          <Link
                            to="/admin/livros"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-md"
                            onClick={() => setDropdownOpen(false)}
                          >
                            📚 Livros
                          </Link>
                          <Link
                            to="/admin/autores"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setDropdownOpen(false)}
                          >
                            ✍️ Autores
                          </Link>
                          <Link
                            to="/admin/categorias"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setDropdownOpen(false)}
                          >
                            🏷️ Categorias
                          </Link>
                          <Link
                            to="/admin/emprestimos"
                            className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-b-md"
                            onClick={() => setDropdownOpen(false)}
                          >
                            📖 Empréstimos
                          </Link>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {isAdmin() && (
                  <>
                    <Link to="/admin/usuarios" className="hover:text-primary-200 transition">
                      👥 Usuários
                    </Link>
                    <Link to="/admin/logs" className="hover:text-primary-200 transition">
                      📊 Logs
                    </Link>
                  </>
                )}

                <div className="flex items-center space-x-4">
                  <div className="hover:text-primary-200 transition">
                    <span className="font-medium">{user.nome}</span>
                    {isAdmin() && <span className="ml-2 text-xs bg-yellow-500 px-2 py-1 rounded-full">Admin</span>}
                    {isBibliotecario() && !isAdmin() && (
                      <span className="ml-2 text-xs bg-blue-500 px-2 py-1 rounded-full">Bibliotecário</span>
                    )}
                  </div>

                  <button
                    onClick={handleLogout}
                    className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition"
                  >
                    Sair
                  </button>
                </div>
              </>
            )}

            {!user && (
              <Link
                to="/login"
                className="bg-primary-500 hover:bg-primary-600 px-4 py-2 rounded transition"
              >
                Entrar
              </Link>
            )}
          </div>
        </div>
        
        {/* Créditos do Desenvolvedor */}
        <div className="text-center py-2 text-xs text-primary-200 border-t border-primary-600">
          Desenvolvido por <span className="font-semibold">Cleiton Andrade</span> © {new Date().getFullYear()}
        </div>
      </div>
    </nav>
  );
}
