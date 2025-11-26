import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Modal from '../../components/Modal';
import api from '../../services/api';

export default function GerenciarLivros() {
  const [livros, setLivros] = useState([]);
  const [autores, setAutores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLivro, setEditingLivro] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    titulo: '',
    isbn: '',
    editora: '',
    ano_publicacao: '',
    quantidade_total: 1,
    autores: [],
    categorias: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [livrosRes, autoresRes, categoriasRes] = await Promise.all([
        api.get('/livros'),
        api.get('/autores'),
        api.get('/categorias'),
      ]);

      setLivros(livrosRes.data);
      setAutores(autoresRes.data);
      setCategorias(categoriasRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingLivro) {
        await api.put(`/livros/${editingLivro.id_livro}`, formData);
        setMessage({ type: 'success', text: 'Livro atualizado com sucesso!' });
      } else {
        await api.post('/livros', formData);
        setMessage({ type: 'success', text: 'Livro cadastrado com sucesso!' });
      }

      setModalOpen(false);
      resetForm();
      loadData();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao salvar livro',
      });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente deletar este livro?')) return;

    try {
      await api.delete(`/livros/${id}`);
      setMessage({ type: 'success', text: 'Livro deletado com sucesso!' });
      loadData();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao deletar livro',
      });
    }
  };

  const openModal = (livro = null) => {
    if (livro) {
      setEditingLivro(livro);
      setFormData({
        titulo: livro.titulo,
        isbn: livro.isbn || '',
        editora: livro.editora || '',
        ano_publicacao: livro.ano_publicacao || '',
        quantidade_total: livro.quantidade_total || 1,
        autores: livro.autor_ids ? livro.autor_ids.split(',').map(Number) : [],
        categorias: livro.categoria_ids ? livro.categoria_ids.split(',').map(Number) : [],
      });
    } else {
      resetForm();
    }
    setModalOpen(true);
    setMessage({ type: '', text: '' });
  };

  const resetForm = () => {
    setEditingLivro(null);
    setFormData({
      titulo: '',
      isbn: '',
      editora: '',
      ano_publicacao: '',
      quantidade_total: 1,
      autores: [],
      categorias: [],
    });
  };

  const filteredLivros = livros.filter((livro) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      livro.titulo?.toLowerCase().includes(search) ||
      livro.isbn?.toLowerCase().includes(search) ||
      livro.autores?.toLowerCase().includes(search)
    );
  });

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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">📚 Gerenciar Livros</h1>
          <button
            onClick={() => openModal()}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition font-medium"
          >
            + Novo Livro
          </button>
        </div>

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

        {/* Busca */}
        <Card className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por título, ISBN ou autor..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </Card>

        {/* Lista de Livros */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Título</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Autores</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ISBN</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Editora</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Quantidade</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredLivros.map((livro) => (
                  <tr key={livro.id_livro} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">#{livro.id_livro}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="font-medium text-gray-800">{livro.titulo}</div>
                      {livro.ano_publicacao && (
                        <div className="text-xs text-gray-500">Ano: {livro.ano_publicacao}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{livro.autores || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                      {livro.isbn || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{livro.editora || 'N/A'}</td>
                    <td className="px-4 py-3 text-sm">
                      <div className="text-gray-800">
                        <span className="font-medium text-green-600">
                          {livro.quantidade_disponivel || 0}
                        </span>{' '}
                        / {livro.quantidade_total || 0}
                      </div>
                      <div className="text-xs text-gray-500">disponíveis</div>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(livro)}
                          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-sm"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(livro.id_livro)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition text-sm"
                        >
                          🗑️ Deletar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredLivros.length === 0 && (
              <div className="text-center py-8 text-gray-500">Nenhum livro encontrado</div>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de Cadastro/Edição */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLivro ? 'Editar Livro' : 'Novo Livro'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Título *</label>
            <input
              type="text"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">ISBN</label>
              <input
                type="text"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Ano de Publicação</label>
              <input
                type="number"
                value={formData.ano_publicacao}
                onChange={(e) => setFormData({ ...formData, ano_publicacao: e.target.value })}
                min="1000"
                max="2100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Editora</label>
              <input
                type="text"
                value={formData.editora}
                onChange={(e) => setFormData({ ...formData, editora: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Quantidade *</label>
              <input
                type="number"
                value={formData.quantidade_total}
                onChange={(e) => setFormData({ ...formData, quantidade_total: e.target.value })}
                required
                min="1"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Autores *</label>
            <select
              multiple
              value={formData.autores}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  autores: Array.from(e.target.selectedOptions, (option) =>
                    Number(option.value)
                  ),
                })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 h-32"
            >
              {autores.map((autor) => (
                <option key={autor.id_autor} value={autor.id_autor}>
                  {autor.nome}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Segure Ctrl/Cmd para selecionar múltiplos</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Categorias *</label>
            <select
              multiple
              value={formData.categorias}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  categorias: Array.from(e.target.selectedOptions, (option) =>
                    Number(option.value)
                  ),
                })
              }
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 h-32"
            >
              {categorias.map((cat) => (
                <option key={cat.id_categoria} value={cat.id_categoria}>
                  {cat.descricao}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Segure Ctrl/Cmd para selecionar múltiplos</p>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
            >
              {editingLivro ? 'Atualizar' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
