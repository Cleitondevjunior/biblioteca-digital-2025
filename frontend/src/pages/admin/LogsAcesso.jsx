import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import Navbar from '../../components/Navbar';
import Card from '../../components/Card';
import api from '../../services/api';

export default function LogsAcesso() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [filtroAcao, setFiltroAcao] = useState('');
  const [filtroUsuario, setFiltroUsuario] = useState('');
  const limit = 50;

  useEffect(() => {
    loadData();
  }, [page, filtroAcao]);

  const loadData = async () => {
    try {
      const params = { limit, offset: page * limit };
      if (filtroAcao) params.acao = filtroAcao;
      if (filtroUsuario) params.userId = filtroUsuario;

      const [logsRes, statsRes] = await Promise.all([
        api.get('/logs', { params }),
        page === 0 ? api.get('/logs/stats') : Promise.resolve(null),
      ]);

      setLogs(logsRes.data.logs);
      setHasMore(logsRes.data.pagination.hasMore);
      
      if (statsRes) {
        setStats(statsRes.data);
      }

      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
      setLoading(false);
    }
  };

  const getDeviceInfo = (userAgent) => {
    if (!userAgent) return { icon: '🌐', text: 'Desconhecido' };
    
    let browser = '🌐';
    let browserName = '';
    
    if (userAgent.includes('Edg')) { browser = '🔷'; browserName = 'Edge'; }
    else if (userAgent.includes('Chrome')) { browser = '🌐'; browserName = 'Chrome'; }
    else if (userAgent.includes('Firefox')) { browser = '🦊'; browserName = 'Firefox'; }
    else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) { browser = '🧭'; browserName = 'Safari'; }
    else if (userAgent.includes('PowerShell')) { browser = '💻'; browserName = 'PowerShell'; }
    else { browserName = 'Outro'; }
    
    let os = '';
    if (userAgent.includes('Windows NT 10')) os = 'Windows 10/11';
    else if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac OS')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    return {
      icon: browser,
      text: os ? `${browserName} - ${os}` : browserName,
      full: userAgent
    };
  };

  const getAcaoBadgeColor = (acao) => {
    const colors = {
      'LOGIN': 'bg-green-100 text-green-800',
      'LOGOUT': 'bg-gray-100 text-gray-800',
      'CADASTRO': 'bg-blue-100 text-blue-800',
      'EMPRESTIMO': 'bg-yellow-100 text-yellow-800',
      'DEVOLUCAO': 'bg-purple-100 text-purple-800',
      'RENOVACAO': 'bg-indigo-100 text-indigo-800',
      'CRIAR': 'bg-cyan-100 text-cyan-800',
      'ATUALIZAR': 'bg-orange-100 text-orange-800',
      'DELETAR': 'bg-red-100 text-red-800',
    };
    
    for (const [key, color] of Object.entries(colors)) {
      if (acao.includes(key)) return color;
    }
    return 'bg-blue-100 text-blue-800';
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Logs de Acesso</h1>

        {/* Estatísticas */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <h3 className="text-gray-600 text-sm font-medium">Total de Acessos</h3>
              <p className="text-3xl font-bold text-primary-600 mt-2">
                {stats.estatisticas.total_acessos}
              </p>
            </Card>
            <Card>
              <h3 className="text-gray-600 text-sm font-medium">Usuários Ativos</h3>
              <p className="text-3xl font-bold text-primary-600 mt-2">
                {stats.estatisticas.usuarios_ativos}
              </p>
            </Card>
            <Card>
              <h3 className="text-gray-600 text-sm font-medium">Total de Logins</h3>
              <p className="text-3xl font-bold text-primary-600 mt-2">
                {stats.estatisticas.total_logins}
              </p>
            </Card>
            <Card>
              <h3 className="text-gray-600 text-sm font-medium">Empréstimos (Log)</h3>
              <p className="text-3xl font-bold text-primary-600 mt-2">
                {stats.estatisticas.total_emprestimos_log}
              </p>
            </Card>
          </div>
        )}

        {/* Usuários Recentes */}
        {stats && stats.usuarios_recentes.length > 0 && (
          <Card className="mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Usuários Recentes</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Nome</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Email</th>
                    <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Último Acesso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {stats.usuarios_recentes.map((user) => (
                    <tr key={user.id_usuario}>
                      <td className="px-4 py-2 text-sm text-gray-800">{user.nome}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">{user.email}</td>
                      <td className="px-4 py-2 text-sm text-gray-600">
                        {format(new Date(user.ultimo_acesso), 'dd/MM/yyyy HH:mm')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Tabela de Logs */}
        <Card>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-800">Histórico de Ações</h2>
            <div className="flex gap-3">
              <select
                value={filtroAcao}
                onChange={(e) => { setFiltroAcao(e.target.value); setPage(0); }}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="">Todas as Ações</option>
                <option value="LOGIN">Login</option>
                <option value="LOGOUT">Logout</option>
                <option value="CADASTRO">Cadastro</option>
                <option value="EMPRESTIMO">Empréstimo</option>
                <option value="DEVOLUCAO">Devolução</option>
                <option value="RENOVACAO">Renovação</option>
                <option value="CRIAR">Criar</option>
                <option value="ATUALIZAR">Atualizar</option>
                <option value="DELETAR">Deletar</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Data/Hora</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Usuário</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Ação</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">IP</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Dispositivo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {logs.map((log) => (
                  <tr key={log.id_log} className="hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-600 whitespace-nowrap">
                      {format(new Date(log.data_hora), 'dd/MM/yyyy HH:mm:ss')}
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-800">
                      {log.usuario_nome}
                      <br />
                      <span className="text-xs text-gray-500">{log.usuario_email}</span>
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-800">
                      <span className={`${getAcaoBadgeColor(log.acao)} px-2 py-1 rounded text-xs font-medium`}>
                        {log.acao}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-600">
                      <div className="font-mono text-xs bg-gray-100 px-2 py-1 rounded inline-block">
                        {log.ip_address === '::1' ? (
                          <span title="IPv6 Localhost">127.0.0.1 (localhost)</span>
                        ) : log.ip_address === '::ffff:127.0.0.1' ? (
                          <span title="IPv4-mapped IPv6">127.0.0.1 (localhost)</span>
                        ) : (
                          <span title={`Endereço IP completo: ${log.ip_address}`}>{log.ip_address}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-sm text-gray-600" title={getDeviceInfo(log.user_agent).full}>
                      <span>{getDeviceInfo(log.user_agent).icon} {getDeviceInfo(log.user_agent).text}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          <div className="mt-4 flex justify-between items-center">
            <button
              onClick={() => setPage(Math.max(0, page - 1))}
              disabled={page === 0}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Anterior
            </button>
            <span className="text-gray-600">Página {page + 1}</span>
            <button
              onClick={() => setPage(page + 1)}
              disabled={!hasMore}
              className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
              Próxima
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
