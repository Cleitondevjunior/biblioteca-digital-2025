import jwt from 'jsonwebtoken';
import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';

/**
 * Middleware para verificar autenticação JWT
 */
export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token não fornecido' });
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar usuário no banco
    const result = await executeQuery(pool,
      'SELECT id_usuario, nome, email, is_admin, is_bibliotecario, ativo FROM usuarios WHERE id_usuario = ?',
      [decoded.userId]
    );

    if (result.length === 0) {
      return res.status(401).json({ message: 'Usuário não encontrado' });
    }

    const user = result[0];

    if (!user.ativo) {
      return res.status(403).json({ message: 'Usuário inativo' });
    }

    req.user = {
      userId: user.id_usuario,
      nome: user.nome,
      email: user.email,
      isAdmin: user.is_admin,
      isBibliotecario: user.is_bibliotecario,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Token inválido' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    console.error('Erro no middleware de autenticação:', error);
    return res.status(500).json({ message: 'Erro ao verificar autenticação' });
  }
};

/**
 * Middleware para verificar se usuário é admin
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: 'Acesso negado: apenas administradores' });
  }
  next();
};

/**
 * Middleware para verificar se usuário é admin ou bibliotecário
 */
export const requireStaff = (req, res, next) => {
  if (!req.user || (!req.user.isAdmin && !req.user.isBibliotecario)) {
    return res.status(403).json({ message: 'Acesso negado: apenas administradores ou bibliotecários' });
  }
  next();
};

export default { authenticate, requireAdmin, requireStaff };
