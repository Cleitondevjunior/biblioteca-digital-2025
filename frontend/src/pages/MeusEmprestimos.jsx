import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import api from '../services/api';

export default function MeusEmprestimos() {
  const [emprestimos, setEmprestimos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ativo');
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadEmprestimos();
  }, [filter]);

  const loadEmprestimos = async () => {
    try {
      const response = await api.get('/emprestimos/meus', {
        params: { status: filter },
      });
      setEmprestimos(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar empréstimos:', error);
      setLoading(false);
    }
  };

  const handleDevolver = async (id) => {
    if (!confirm('Deseja realmente devolver este livro?')) return;

    try {
      await api.put(`/emprestimos/${id}/devolver`);
      setMessage({ type: 'success', text: 'Livro devolvido com sucesso!' });
      loadEmprestimos();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao devolver livro',
      });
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Meus Empréstimos</h1>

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

        <div className="mb-6 flex space-x-3">
          <button
            onClick={() => setFilter('ativo')}
            className={`px-4 py-2 rounded ${
              filter === 'ativo'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Ativos
          </button>
          <button
            onClick={() => setFilter('devolvido')}
            className={`px-4 py-2 rounded ${
              filter === 'devolvido'
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Histórico
          </button>
          <button
            onClick={() => setFilter('')}
            className={`px-4 py-2 rounded ${
              filter === ''
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Todos
          </button>
        </div>

        {emprestimos.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">Nenhum empréstimo encontrado</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {emprestimos.map((emp) => {
              const dataEmprestimo = new Date(emp.data_emprestimo);
              const dataPrevista = emp.data_devolucao_prevista ? new Date(emp.data_devolucao_prevista) : null;
              const hoje = new Date();
              const diasRestantes = dataPrevista ? Math.ceil((dataPrevista - hoje) / (1000 * 60 * 60 * 24)) : 0;
              const atrasado = emp.status === 'ativo' && dataPrevista && diasRestantes < 0;
              
              return (
                <Card key={emp.id_emprestimo} className={atrasado ? 'border-l-4 border-red-500' : ''}>
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800">{emp.livro_titulo}</h3>
                      
                      {emp.autores && (
                        <p className="text-gray-600 mt-1 text-sm">
                          <span className="font-medium">✍️ Autor(es):</span> {emp.autores}
                        </p>
                      )}
                      
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div className="bg-blue-50 p-2 rounded">
                          <p className="text-xs text-blue-600 font-medium">📅 Emprestado em</p>
                          <p className="text-sm text-gray-800 font-semibold">
                            {format(dataEmprestimo, 'dd/MM/yyyy HH:mm')}
                          </p>
                        </div>
                        
                        {emp.status === 'ativo' && dataPrevista && !isNaN(dataPrevista.getTime()) && (
                          <div className={`p-2 rounded ${
                            atrasado ? 'bg-red-50' : 'bg-yellow-50'
                          }`}>
                            <p className={`text-xs font-medium ${
                              atrasado ? 'text-red-600' : 'text-yellow-600'
                            }`}>
                              ⏰ Devolução prevista
                            </p>
                            <p className="text-sm text-gray-800 font-semibold">
                              {format(dataPrevista, 'dd/MM/yyyy')}
                              {atrasado && (
                                <span className="text-red-600 ml-2">
                                  ({Math.abs(diasRestantes)} dia(s) atrasado)
                                </span>
                              )}
                              {!atrasado && diasRestantes >= 0 && (
                                <span className="text-gray-600 ml-2">
                                  ({diasRestantes} dia(s) restantes)
                                </span>
                              )}
                            </p>
                          </div>
                        )}
                        
                        {emp.status === 'ativo' && (!dataPrevista || isNaN(dataPrevista.getTime())) && (
                          <div className="bg-gray-50 p-2 rounded">
                            <p className="text-xs text-gray-600 font-medium">⏰ Devolução prevista</p>
                            <p className="text-sm text-gray-500 font-semibold">Não definida</p>
                          </div>
                        )}
                        
                        {emp.data_devolucao && (
                          <div className="bg-green-50 p-2 rounded">
                            <p className="text-xs text-green-600 font-medium">✓ Devolvido em</p>
                            <p className="text-sm text-gray-800 font-semibold">
                              {format(new Date(emp.data_devolucao), 'dd/MM/yyyy HH:mm')}
                            </p>
                          </div>
                        )}
                      </div>

                      <span
                        className={`inline-block mt-3 px-3 py-1 rounded-full text-sm font-medium ${
                          emp.status === 'ativo'
                            ? atrasado
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {emp.status === 'ativo' 
                          ? atrasado 
                            ? '⚠️ Atrasado' 
                            : '📖 Em andamento'
                          : '✓ Devolvido'}
                      </span>
                    </div>

                    {emp.status === 'ativo' && (
                      <div className="mt-4 md:mt-0 md:ml-4">
                        <button
                          onClick={() => handleDevolver(emp.id_emprestimo)}
                          className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium shadow-md hover:shadow-lg"
                        >
                          ✓ Devolver Livro
                        </button>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
