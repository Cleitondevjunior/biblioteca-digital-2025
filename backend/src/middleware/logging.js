import { logAction } from '../utils/logger.js';
import { getClientIP } from '../utils/ip-helper.js';

/**
 * Middleware para registrar ações de usuários autenticados
 */
export const requestLogger = (action) => {
  return async (req, res, next) => {
    try {
      if (req.user && req.user.userId) {
        const ip = getClientIP(req);
        const userAgent = req.get('user-agent') || 'Unknown';
        
        // Registra de forma assíncrona sem bloquear a requisição
        logAction(req.user.userId, action || req.method + ' ' + req.originalUrl, ip, userAgent)
          .catch(err => console.error('Erro ao registrar log:', err));
      }
      next();
    } catch (error) {
      console.error('Erro no middleware de logging:', error);
      next();
    }
  };
};

export default { requestLogger };
