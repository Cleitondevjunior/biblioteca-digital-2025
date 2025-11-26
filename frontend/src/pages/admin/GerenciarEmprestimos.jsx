import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import api from '../../services/api';

export default function GerenciarEmprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadEmprestimos();
  }, [filter]);

  const loadEmprestimos = async () => {
    try {
      const response = await api.get('/emprestimos', {
        params: filter ? { status: filter } : {},
      });
      setEmprestimos(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar empréstimos:', error);
      setLoading(false);
    }
  };

  const handleDevolver = async (id) => {
    if (!confirm('Deseja marcar este empréstimo como devolvido?')) return;

    try {
      await api.put(`/emprestimos/${id}/devolver`);
      setMessage({ type: 'success', text: 'Livro devolvido com sucesso!' });
      loadEmprestimos();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao devolver livro',
      });
    }
  };

  const filteredEmprestimos = emprestimos.filter((emp) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      emp.livro_titulo?.toLowerCase().includes(search) ||
      emp.usuario_nome?.toLowerCase().includes(search) ||
      emp.usuario_email?.toLowerCase().includes(search)
    );
  });

  // Estatísticas
  const stats = {
    total: emprestimos.length,
    ativos: emprestimos.filter((e) => e.status === 'ativo').length,
    devolvidos: emprestimos.filter((e) => e.status === 'devolvido').length,
    atrasados: emprestimos.filter((e) => {
      if (e.status !== 'ativo' || !e.data_devolucao_prevista) return false;
      return new Date(e.data_devolucao_prevista) < new Date();
    }).length,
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          📚 Gerenciar Empréstimos
        </h1>

        {message.text && (
          <div
            className={`mb-4 p-4 rounded ${
              message.type === 'success'
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Total</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{stats.total}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Ativos</h3>
            <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.ativos}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Devolvidos</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{stats.devolvidos}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Atrasados</h3>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.atrasados}</p>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Buscar</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Livro, usuário ou email..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Status</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todos</option>
                <option value="ativo">Ativos</option>
                <option value="devolvido">Devolvidos</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Lista de Empréstimos */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Livro</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Usuário</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Emprestado em</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Devolução Prevista</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredEmprestimos.map((emp) => {
                  const dataPrevista = emp.data_devolucao_prevista
                    ? new Date(emp.data_devolucao_prevista)
                    : null;
                  const hoje = new Date();
                  const atrasado =
                    emp.status === 'ativo' &&
                    dataPrevista &&
                    dataPrevista < hoje;

                  return (
                    <tr
                      key={emp.id_emprestimo}
                      className={`hover:bg-gray-50 ${
                        atrasado ? 'bg-red-50' : ''
                      }`}
                    >
                      <td className="px-4 py-3 text-sm text-gray-600">
                        #{emp.id_emprestimo}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="font-medium text-gray-800">
                          {emp.livro_titulo}
                        </div>
                        {emp.autores && (
                          <div className="text-xs text-gray-500">
                            {emp.autores}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="text-gray-800">{emp.usuario_nome}</div>
                        <div className="text-xs text-gray-500">
                          {emp.usuario_email}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {format(new Date(emp.data_emprestimo), 'dd/MM/yyyy HH:mm')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {dataPrevista
                          ? format(dataPrevista, 'dd/MM/yyyy')
                          : 'Não definida'}
                        {atrasado && (
                          <div className="text-xs text-red-600 font-medium">
                            ⚠️ Atrasado
                          </div>
                        )}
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
                      <td className="px-4 py-3 text-sm">
                        {emp.status === 'ativo' && (
                          <button
                            onClick={() => handleDevolver(emp.id_emprestimo)}
                            className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 transition text-sm"
                          >
                            ✓ Devolver
                          </button>
                        )}
                        {emp.status === 'devolvido' && emp.data_devolucao && (
                          <div className="text-xs text-gray-500">
                            Em {format(new Date(emp.data_devolucao), 'dd/MM/yyyy')}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredEmprestimos.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                Nenhum empréstimo encontrado
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
