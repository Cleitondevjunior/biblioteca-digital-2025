import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Modal from '../../components/Modal';
import api from '../../services/api';

export default function GerenciarAutores() {
  const [autores, setAutores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAutor, setEditingAutor] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    nome: '',
    data_nascimento: '',
    nacionalidade: '',
    biografia: '',
  });

  useEffect(() => {
    loadAutores();
  }, []);

  const loadAutores = async () => {
    try {
      const response = await api.get('/autores');
      setAutores(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar autores:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingAutor) {
        await api.put(`/autores/${editingAutor.id_autor}`, formData);
        setMessage({ type: 'success', text: 'Autor atualizado com sucesso!' });
      } else {
        await api.post('/autores', formData);
        setMessage({ type: 'success', text: 'Autor cadastrado com sucesso!' });
      }

      setModalOpen(false);
      resetForm();
      loadAutores();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao salvar autor',
      });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente deletar este autor?')) return;

    try {
      await api.delete(`/autores/${id}`);
      setMessage({ type: 'success', text: 'Autor deletado com sucesso!' });
      loadAutores();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao deletar autor',
      });
    }
  };

  const openModal = (autor = null) => {
    if (autor) {
      setEditingAutor(autor);
      setFormData({
        nome: autor.nome,
        data_nascimento: autor.data_nascimento
          ? new Date(autor.data_nascimento).toISOString().split('T')[0]
          : '',
        nacionalidade: autor.nacionalidade || '',
        biografia: autor.biografia || '',
      });
    } else {
      resetForm();
    }
    setModalOpen(true);
    setMessage({ type: '', text: '' });
  };

  const resetForm = () => {
    setEditingAutor(null);
    setFormData({
      nome: '',
      data_nascimento: '',
      nacionalidade: '',
      biografia: '',
    });
  };

  const filteredAutores = autores.filter((autor) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      autor.nome?.toLowerCase().includes(search) ||
      autor.nacionalidade?.toLowerCase().includes(search)
    );
  });

  const calcularIdade = (dataNascimento) => {
    if (!dataNascimento) return null;
    const hoje = new Date();
    const nascimento = new Date(dataNascimento);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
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
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">✍️ Gerenciar Autores</h1>
          <button
            onClick={() => openModal()}
            className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition font-medium"
          >
            + Novo Autor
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Total de Autores</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{autores.length}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Autores Brasileiros</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {autores.filter((a) => a.nacionalidade?.toLowerCase().includes('brasil')).length}
            </p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Autores Estrangeiros</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {autores.filter((a) => a.nacionalidade && !a.nacionalidade.toLowerCase().includes('brasil')).length}
            </p>
          </Card>
        </div>

        {/* Busca */}
        <Card className="mb-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome ou nacionalidade..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          />
        </Card>

        {/* Lista de Autores */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nome</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nacionalidade</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Data Nascimento</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Idade</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Biografia</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAutores.map((autor) => {
                  const idade = calcularIdade(autor.data_nascimento);
                  return (
                    <tr key={autor.id_autor} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-600">#{autor.id_autor}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">
                        {autor.nome}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {autor.nacionalidade || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {autor.data_nascimento
                          ? new Date(autor.data_nascimento).toLocaleDateString('pt-BR')
                          : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {idade ? `${idade} anos` : 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 max-w-xs truncate">
                        {autor.biografia || 'Sem biografia'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openModal(autor)}
                            className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-sm"
                          >
                            ✏️ Editar
                          </button>
                          <button
                            onClick={() => handleDelete(autor.id_autor)}
                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 transition text-sm"
                          >
                            🗑️ Deletar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredAutores.length === 0 && (
              <div className="text-center py-8 text-gray-500">Nenhum autor encontrado</div>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de Cadastro/Edição */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAutor ? 'Editar Autor' : 'Novo Autor'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-700 font-medium mb-2">Nome *</label>
            <input
              type="text"
              value={formData.nome}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Data de Nascimento</label>
              <input
                type="date"
                value={formData.data_nascimento}
                onChange={(e) =>
                  setFormData({ ...formData, data_nascimento: e.target.value })
                }
                max={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Nacionalidade</label>
              <input
                type="text"
                value={formData.nacionalidade}
                onChange={(e) => setFormData({ ...formData, nacionalidade: e.target.value })}
                placeholder="Ex: Brasileira, Americana..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Biografia</label>
            <textarea
              value={formData.biografia}
              onChange={(e) => setFormData({ ...formData, biografia: e.target.value })}
              rows={5}
              placeholder="Breve biografia do autor..."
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
              {editingAutor ? 'Atualizar' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
