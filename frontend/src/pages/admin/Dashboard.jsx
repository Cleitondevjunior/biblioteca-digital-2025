import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [emprestimosRecentes, setEmprestimosRecentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [
        livrosRes,
        usuariosRes,
        emprestimosRes,
        autoresRes,
        categoriasRes,
        logsRes,
      ] = await Promise.all([
        api.get('/livros'),
        api.get('/usuarios'),
        api.get('/emprestimos'),
        api.get('/autores'),
        api.get('/categorias'),
        api.get('/logs/stats'),
      ]);

      const livros = livrosRes.data;
      const emprestimos = emprestimosRes.data;

      // Calcular estatísticas
      const livrosDisponiveis = livros.reduce(
        (acc, livro) => acc + (livro.quantidade_disponivel || 0),
        0
      );
      const emprestimosAtivos = emprestimos.filter((e) => e.status === 'ativo').length;
      const emprestimosAtrasados = emprestimos.filter((e) => {
        if (e.status !== 'ativo' || !e.data_devolucao_prevista) return false;
        return new Date(e.data_devolucao_prevista) < new Date();
      }).length;

      setStats({
        totalLivros: livros.length,
        livrosDisponiveis,
        totalUsuarios: usuariosRes.data.length,
        totalAutores: autoresRes.data.length,
        totalCategorias: categoriasRes.data.length,
        emprestimosAtivos,
        emprestimosAtrasados,
        emprestimosDevolvidos: emprestimos.filter((e) => e.status === 'devolvido').length,
        totalAcessos: logsRes.data.estatisticas.total_acessos,
      });

      // Pegar empréstimos mais recentes
      setEmprestimosRecentes(
        emprestimos
          .sort((a, b) => new Date(b.data_emprestimo) - new Date(a.data_emprestimo))
          .slice(0, 5)
      );

      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            📊 Dashboard Administrativo
          </h1>
          <p className="text-gray-600 mt-2">
            Bem-vindo(a), <span className="font-semibold">{user?.nome}</span>! Aqui está um
            resumo do sistema.
          </p>
        </div>

        {/* Estatísticas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total de Livros</p>
                <p className="text-4xl font-bold mt-2">{stats.totalLivros}</p>
                <p className="text-blue-100 text-xs mt-1">
                  {stats.livrosDisponiveis} disponíveis
                </p>
              </div>
              <div className="text-5xl opacity-20">📚</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Usuários</p>
                <p className="text-4xl font-bold mt-2">{stats.totalUsuarios}</p>
                <p className="text-green-100 text-xs mt-1">cadastrados</p>
              </div>
              <div className="text-5xl opacity-20">👥</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Empréstimos Ativos</p>
                <p className="text-4xl font-bold mt-2">{stats.emprestimosAtivos}</p>
                {stats.emprestimosAtrasados > 0 && (
                  <p className="text-yellow-100 text-xs mt-1 font-semibold">
                    ⚠️ {stats.emprestimosAtrasados} atrasados
                  </p>
                )}
              </div>
              <div className="text-5xl opacity-20">📖</div>
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Total de Acessos</p>
                <p className="text-4xl font-bold mt-2">{stats.totalAcessos}</p>
                <p className="text-purple-100 text-xs mt-1">no sistema</p>
              </div>
              <div className="text-5xl opacity-20">📊</div>
            </div>
          </Card>
        </div>

        {/* Estatísticas Secundárias */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <h3 className="text-gray-700 font-semibold mb-3">✍️ Autores</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalAutores}</p>
            <Link
              to="/admin/autores"
              className="text-primary-600 text-sm hover:underline mt-2 inline-block"
            >
              Gerenciar autores →
            </Link>
          </Card>

          <Card>
            <h3 className="text-gray-700 font-semibold mb-3">🏷️ Categorias</h3>
            <p className="text-3xl font-bold text-primary-600">{stats.totalCategorias}</p>
            <Link
              to="/admin/categorias"
              className="text-primary-600 text-sm hover:underline mt-2 inline-block"
            >
              Gerenciar categorias →
            </Link>
          </Card>

          <Card>
            <h3 className="text-gray-700 font-semibold mb-3">✅ Devolvidos</h3>
            <p className="text-3xl font-bold text-green-600">
              {stats.emprestimosDevolvidos}
            </p>
            <p className="text-gray-500 text-sm mt-2">Total de devoluções</p>
          </Card>
        </div>

        {/* Empréstimos Recentes */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">📋 Empréstimos Recentes</h2>
            <Link
              to="/admin/emprestimos"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              Ver todos →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    Livro
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    Usuário
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    Data
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {emprestimosRecentes.map((emp) => {
                  const atrasado =
                    emp.status === 'ativo' &&
                    emp.data_devolucao_prevista &&
                    new Date(emp.data_devolucao_prevista) < new Date();

                  return (
                    <tr key={emp.id_emprestimo} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {emp.livro_titulo}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {emp.usuario_nome}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {format(new Date(emp.data_emprestimo), 'dd/MM/yyyy HH:mm')}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            emp.status === 'ativo'
                              ? atrasado
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {emp.status === 'ativo'
                            ? atrasado
                              ? 'Atrasado'
                              : 'Ativo'
                            : 'Devolvido'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Links Rápidos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          <Link to="/admin/livros">
            <Card className="hover:shadow-lg transition cursor-pointer border-2 border-transparent hover:border-primary-500">
              <div className="text-center">
                <div className="text-4xl mb-2">📚</div>
                <h3 className="font-semibold text-gray-800">Gerenciar Livros</h3>
              </div>
            </Card>
          </Link>

          <Link to="/admin/emprestimos">
            <Card className="hover:shadow-lg transition cursor-pointer border-2 border-transparent hover:border-primary-500">
              <div className="text-center">
                <div className="text-4xl mb-2">📖</div>
                <h3 className="font-semibold text-gray-800">Gerenciar Empréstimos</h3>
              </div>
            </Card>
          </Link>

          <Link to="/admin/usuarios">
            <Card className="hover:shadow-lg transition cursor-pointer border-2 border-transparent hover:border-primary-500">
              <div className="text-center">
                <div className="text-4xl mb-2">👥</div>
                <h3 className="font-semibold text-gray-800">Gerenciar Usuários</h3>
              </div>
            </Card>
          </Link>

          <Link to="/admin/logs">
            <Card className="hover:shadow-lg transition cursor-pointer border-2 border-transparent hover:border-primary-500">
              <div className="text-center">
                <div className="text-4xl mb-2">📊</div>
                <h3 className="font-semibold text-gray-800">Logs de Acesso</h3>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}
