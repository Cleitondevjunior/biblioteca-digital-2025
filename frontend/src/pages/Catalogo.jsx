import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Card from '../components/Card';
import Modal from '../components/Modal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Catalogo() {
  const [livros, setLivros] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoriaFilter, setCategoriaFilter] = useState('');
  const [selectedLivro, setSelectedLivro] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [emprestimoData, setEmprestimoData] = useState({
    data_devolucao_prevista: '',
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    loadData();
  }, [search, categoriaFilter]);

  const loadData = async () => {
    try {
      const [livrosRes, categoriasRes] = await Promise.all([
        api.get('/livros', {
          params: { search, categoria: categoriaFilter, disponivel: true },
        }),
        api.get('/categorias'),
      ]);

      setLivros(livrosRes.data);
      setCategorias(categoriasRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setLoading(false);
    }
  };

  const handleEmprestar = async () => {
    if (!emprestimoData.data_devolucao_prevista) {
      setMessage({ type: 'error', text: 'Selecione uma data de devolução' });
      return;
    }

    try {
      await api.post('/emprestimos', {
        id_livro: selectedLivro.id_livro,
        data_devolucao_prevista: emprestimoData.data_devolucao_prevista,
      });

      setMessage({ type: 'success', text: 'Empréstimo realizado com sucesso!' });
      setModalOpen(false);
      setSelectedLivro(null);
      setEmprestimoData({ data_devolucao_prevista: '' });
      loadData();
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao realizar empréstimo',
      });
    }
  };

  const openModal = (livro) => {
    setSelectedLivro(livro);
    setModalOpen(true);
    setMessage({ type: '', text: '' });
    
    // Data mínima: amanhã
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setEmprestimoData({
      data_devolucao_prevista: tomorrow.toISOString().split('T')[0],
    });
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Catálogo de Livros</h1>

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

        {/* Filtros */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Buscar</label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Título ou ISBN..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Categoria</label>
              <select
                value={categoriaFilter}
                onChange={(e) => setCategoriaFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todas</option>
                {categorias.map((cat) => (
                  <option key={cat.id_categoria} value={cat.id_categoria}>
                    {cat.descricao}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Lista de Livros */}
        {livros.length === 0 ? (
          <Card>
            <p className="text-gray-600 text-center py-8">Nenhum livro disponível</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {livros.map((livro) => (
              <Card key={livro.id_livro} className="hover:shadow-lg transition flex flex-col">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-3">{livro.titulo}</h3>

                  {livro.autores && (
                    <p className="text-gray-600 mb-2 text-sm">
                      <span className="font-medium">✍️ Autor(es):</span> {livro.autores}
                    </p>
                  )}

                  {livro.editora && (
                    <p className="text-gray-600 mb-2 text-sm">
                      <span className="font-medium">🏢 Editora:</span> {livro.editora}
                    </p>
                  )}

                  <div className="flex gap-4 mb-2">
                    {livro.isbn && (
                      <p className="text-gray-600 text-sm">
                        <span className="font-medium">📚 ISBN:</span> {livro.isbn}
                      </p>
                    )}

                    {livro.ano_publicacao && (
                      <p className="text-gray-600 text-sm">
                        <span className="font-medium">📅</span> {livro.ano_publicacao}
                      </p>
                    )}
                  </div>

                  {livro.categorias && (
                    <div className="flex flex-wrap gap-2 mb-3 mt-3">
                      {livro.categorias.split(', ').map((cat, idx) => (
                        <span
                          key={idx}
                          className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-medium"
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t pt-3 mt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span
                        className={`text-sm font-bold ${
                          livro.quantidade_disponivel > 0 ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {livro.quantidade_disponivel > 0
                          ? `✓ ${livro.quantidade_disponivel} disponível(is)`
                          : '✗ Indisponível'}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">
                        Total: {livro.quantidade_total || livro.quantidade_disponivel} exemplar(es)
                      </span>
                    </div>

                    {isAuthenticated && livro.quantidade_disponivel > 0 && (
                      <button
                        onClick={() => openModal(livro)}
                        className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition font-medium"
                      >
                        Emprestar
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal de Empréstimo */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Emprestar: ${selectedLivro?.titulo}`}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Data de Devolução Prevista
            </label>
            <input
              type="date"
              value={emprestimoData.data_devolucao_prevista}
              onChange={(e) =>
                setEmprestimoData({ ...emprestimoData, data_devolucao_prevista: e.target.value })
              }
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              onClick={handleEmprestar}
              className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
            >
              Confirmar Empréstimo
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
