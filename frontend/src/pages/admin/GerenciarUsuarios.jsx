import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import Modal from '../../components/Modal';
import api from '../../services/api';

export default function GerenciarUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    password: '',
    cpf: '',
    telefone: '',
    endereco: '',
    isAdmin: false,
    isBibliotecario: false,
  });

  useEffect(() => {
    loadUsuarios();
  }, []);

  const loadUsuarios = async () => {
    try {
      const response = await api.get('/usuarios');
      setUsuarios(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingUsuario) {
        // Editar usuário existente
        const updateData = {
          nome: formData.nome,
          email: formData.email,
          cpf: formData.cpf || null,
          telefone: formData.telefone || null,
          endereco: formData.endereco || null,
          is_admin: formData.isAdmin ? 1 : 0,
          is_bibliotecario: formData.isBibliotecario ? 1 : 0,
        };
        await api.put(`/usuarios/${editingUsuario.id_usuario}`, updateData);
        setMessage({ type: 'success', text: 'Usuário atualizado com sucesso!' });
      } else {
        // Criar novo usuário
        if (!formData.password || formData.password.length < 6) {
          setMessage({ 
            type: 'error', 
            text: 'Senha é obrigatória e deve ter no mínimo 6 caracteres' 
          });
          return;
        }

        const newUserData = {
          nome: formData.nome,
          email: formData.email,
          password: formData.password,
          cpf: formData.cpf || null,
          telefone: formData.telefone || null,
          endereco: formData.endereco || null,
          is_admin: formData.isAdmin ? 1 : 0,
          is_bibliotecario: formData.isBibliotecario ? 1 : 0,
        };
        
        console.log('Criando usuário:', newUserData);
        await api.post('/auth/register', newUserData);
        setMessage({ type: 'success', text: 'Usuário criado com sucesso!' });
      }
      closeModal();
      loadUsuarios();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      console.error('Erro ao salvar usuário:', error.response?.data);
      
      // Mostrar erros de validação se existirem
      let errorMsg = '';
      if (error.response?.data?.errors) {
        errorMsg = error.response.data.errors.map(e => e.msg).join(', ');
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else {
        errorMsg = `Erro ao ${editingUsuario ? 'atualizar' : 'criar'} usuário`;
      }
      
      setMessage({
        type: 'error',
        text: errorMsg,
      });
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Deseja realmente deletar este usuário?')) return;

    try {
      await api.delete(`/usuarios/${id}`);
      setMessage({ type: 'success', text: 'Usuário deletado com sucesso!' });
      loadUsuarios();
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Erro ao deletar usuário',
      });
    }
  };

  const openModal = (usuario = null) => {
    setMessage({ type: '', text: '' });
    
    if (usuario) {
      setEditingUsuario(usuario);
      setFormData({
        nome: usuario.nome,
        email: usuario.email,
        password: '',
        cpf: usuario.cpf || '',
        telefone: usuario.telefone || '',
        endereco: usuario.endereco || '',
        isAdmin: usuario.is_admin === 1 || usuario.is_admin === true,
        isBibliotecario: usuario.is_bibliotecario === 1 || usuario.is_bibliotecario === true,
      });
    } else {
      setEditingUsuario(null);
      setFormData({
        nome: '',
        email: '',
        password: '',
        cpf: '',
        telefone: '',
        endereco: '',
        isAdmin: false,
        isBibliotecario: false,
      });
    }
    
    setModalOpen(true);
  };
  
  const closeModal = () => {
    setModalOpen(false);
    setMessage({ type: '', text: '' });
    setTimeout(() => {
      resetForm();
    }, 300);
  };

  const resetForm = () => {
    setEditingUsuario(null);
    setFormData({
      nome: '',
      email: '',
      password: '',
      cpf: '',
      telefone: '',
      endereco: '',
      isAdmin: false,
      isBibliotecario: false,
    });
    setMessage({ type: '', text: '' });
  };

  const getRoleBadge = (usuario) => {
    const isAdmin = usuario.is_admin === 1 || usuario.is_admin === true;
    const isBiblio = usuario.is_bibliotecario === 1 || usuario.is_bibliotecario === true;

    if (isAdmin) {
      return <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-medium">👑 Admin</span>;
    }
    if (isBiblio) {
      return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium">📚 Bibliotecário</span>;
    }
    return <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded text-xs font-medium">👤 Usuário</span>;
  };

  const filteredUsuarios = usuarios.filter((user) => {
    const matchesSearch = !searchTerm || 
      user.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.cpf?.includes(searchTerm);

    const matchesRole = !filterRole ||
      (filterRole === 'admin' && (user.is_admin === 1 || user.is_admin === true)) ||
      (filterRole === 'bibliotecario' && (user.is_bibliotecario === 1 || user.is_bibliotecario === true)) ||
      (filterRole === 'usuario' && user.is_admin !== 1 && user.is_bibliotecario !== 1 && !user.is_admin && !user.is_bibliotecario);

    return matchesSearch && matchesRole;
  });

  // Estatísticas
  const stats = {
    total: usuarios.length,
    admins: usuarios.filter((u) => u.is_admin === 1 || u.is_admin === true).length,
    bibliotecarios: usuarios.filter((u) => u.is_bibliotecario === 1 || u.is_bibliotecario === true).length,
    usuarios: usuarios.filter((u) => u.is_admin !== 1 && u.is_bibliotecario !== 1 && !u.is_admin && !u.is_bibliotecario).length,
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">👥 Gerenciar Usuários</h1>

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
            <h3 className="text-gray-600 text-sm font-medium">Total de Usuários</h3>
            <p className="text-3xl font-bold text-primary-600 mt-2">{stats.total}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Admins</h3>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.admins}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Bibliotecários</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{stats.bibliotecarios}</p>
          </Card>
          <Card>
            <h3 className="text-gray-600 text-sm font-medium">Usuários Comuns</h3>
            <p className="text-3xl font-bold text-gray-600 mt-2">{stats.usuarios}</p>
          </Card>
        </div>

        {/* Filtros e Botão Novo */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Buscar</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nome, email ou CPF..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Tipo de Usuário</label>
              <select
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Todos</option>
                <option value="admin">Admins</option>
                <option value="bibliotecario">Bibliotecários</option>
                <option value="usuario">Usuários Comuns</option>
              </select>
            </div>
            <div>
              <button
                onClick={() => openModal()}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
              >
                ➕ Novo Usuário
              </button>
            </div>
          </div>
        </Card>

        {/* Lista de Usuários */}
        <Card>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Nome</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">CPF</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Telefone</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Tipo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Cadastro</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsuarios.map((usuario) => (
                  <tr key={usuario.id_usuario} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-600">#{usuario.id_usuario}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">
                      {usuario.nome}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{usuario.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 font-mono">
                      {usuario.cpf || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {usuario.telefone || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm">{getRoleBadge(usuario)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {format(new Date(usuario.data_cadastro), 'dd/MM/yyyy')}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openModal(usuario)}
                          className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition text-sm"
                        >
                          ✏️ Editar
                        </button>
                        <button
                          onClick={() => handleDelete(usuario.id_usuario)}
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
            {filteredUsuarios.length === 0 && (
              <div className="text-center py-8 text-gray-500">Nenhum usuário encontrado</div>
            )}
          </div>
        </Card>
      </div>

      {/* Modal de Criação/Edição */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingUsuario ? "Editar Usuário" : "Novo Usuário"}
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

          <div>
            <label className="block text-gray-700 font-medium mb-2">Email *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {!editingUsuario && (
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Senha * <span className="text-sm text-gray-500">(Obrigatória para novos usuários)</span>
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
              {formData.password && formData.password.length < 6 && (
                <p className="text-red-500 text-xs mt-1">⚠️ A senha deve ter no mínimo 6 caracteres</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">CPF</label>
              <input
                type="text"
                value={formData.cpf}
                onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-2">Telefone</label>
              <input
                type="text"
                value={formData.telefone}
                onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">Endereço</label>
            <textarea
              value={formData.endereco}
              onChange={(e) => setFormData({ ...formData, endereco: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isBibliotecario}
                onChange={(e) =>
                  setFormData({ ...formData, isBibliotecario: e.target.checked })
                }
                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-gray-700">É Bibliotecário</span>
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isAdmin}
                onChange={(e) => setFormData({ ...formData, isAdmin: e.target.checked })}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-gray-700">É Administrador</span>
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
            >
              {editingUsuario ? 'Atualizar' : 'Criar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
