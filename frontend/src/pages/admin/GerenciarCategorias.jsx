import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Modal from '../../components/Modal';
import api from '../../services/api';

export default function GerenciarCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    descricao: '',
  });

  useEffect(() => {
    loadCategorias();
  }, []);

  const loadCategorias = async () => {
    try {
      const response = await api.get('/categorias');
      setCategorias(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingCategoria) {
        await api.put(`/categorias/${editingCategoria.id_categoria}`, formData);
        setMessage({ type: 'success', text: 'Categoria atualizada com sucesso!' });
      } else {
        await api.post('/categorias', formData);
        setMessage({ type: 'success', text: 'Categoria cadastrada com sucesso!' });
      }

      setModalOpen(false);
      resetForm();
      loadCategorias();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao salvar categoria',
      });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente deletar esta categoria?')) return;

    try {
      await api.delete(`/categorias/${id}`);
      setMessage({ type: 'success', text: 'Categoria deletada com sucesso!' });
      loadCategorias();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao deletar categoria',
      });
    }
  };

  const openModal = (categoria = null) => {
    if (categoria) {
      setEditingCategoria(categoria);
      setFormData({
        descricao: categoria.descricao,
      });
    } else {
      resetForm();
    }
    setModalOpen(true);
    setMessage({ type: '', text: '' });
  };

  const resetForm = () => {
    setEditingCategoria(null);
    setFormData({
      descricao: '',
    });
  };

  const filteredCategorias = categorias.filter((categoria) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return categoria.descricao?.toLowerCase().includes(search);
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
          <h1 className="text-3xl font-bold text-gray-800">🏷️ Gerenciar Categorias</h1>
          <button
            onClick={() => openModal()}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition font-medium"
          >
            + Nova Categoria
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

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Total de Categorias</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{categorias.length}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Categorias Ativas</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{categorias.length}</p>
          </Card>
        </div>

        {/* Busca */}
        <Card className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar categoria..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </Card>

        {/* Lista de Categorias */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                    Descrição
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCategorias.map((categoria) => (
                  <tr key={categoria.id_categoria} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">
                      #{categoria.id_categoria}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm">
                        {categoria.descricao}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(categoria)}
                          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-sm"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(categoria.id_categoria)}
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
            {filteredCategorias.length === 0 && (
              <div className="text-center py-8 text-gray-500">Nenhuma categoria encontrada</div>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de Cadastro/Edição */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategoria ? 'Editar Categoria' : 'Nova Categoria'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Descrição *</label>
            <input
              type="text"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              required
              placeholder="Ex: Ficção, Romance, Terror..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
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
              {editingCategoria ? 'Atualizar' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
