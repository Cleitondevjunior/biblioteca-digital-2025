import asyncHandler from 'express-async-handler';
import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';

/**
 * Listar todos os logs de acesso (apenas admin)
 */
export const getAllLogs = asyncHandler(async (req, res) => {
  const { limit = 100, offset = 0, userId, acao } = req.query;

  let query = `
    SELECT 
      l.id_log,
      l.data_hora,
      l.acao,
      l.ip_address,
      l.user_agent,
      l.id_usuario,
      u.nome as usuario_nome,
      u.email as usuario_email
    FROM logs_acesso l
    LEFT JOIN usuarios u ON l.id_usuario = u.id_usuario
  `;

  const params = [];
  let paramIndex = 0;
  const conditions = [];

  if (userId) {
    paramIndex++;
    conditions.push(`l.id_usuario = $${paramIndex}`);
    params.push(userId);
  }

  if (acao) {
    paramIndex++;
    conditions.push(`l.acao LIKE $${paramIndex}`);
    params.push(`%${acao}%`);
  }

  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }

  paramIndex++;
  query += ` ORDER BY l.data_hora DESC LIMIT $${paramIndex}`;
  params.push(parseInt(limit));
  
  paramIndex++;
  query += ` OFFSET $${paramIndex}`;
  params.push(parseInt(offset));

  const result = await executeQuery(pool, query, params);

  // Contar total
  let countQuery = 'SELECT COUNT(*) FROM logs_acesso';
  const countParams = [];
  const countConditions = [];
  let countParamIndex = 0;

  if (userId) {
    countParamIndex++;
    countConditions.push(`id_usuario = $${countParamIndex}`);
    countParams.push(userId);
  }

  if (acao) {
    countParamIndex++;
    countConditions.push(`acao LIKE $${countParamIndex}`);
    countParams.push(`%${acao}%`);
  }

  if (countConditions.length > 0) {
    countQuery += ` WHERE ${countConditions.join(' AND ')}`;
  }

  const countResult = await executeQuery(pool, countQuery, countParams);
  const total = parseInt(countResult[0].count || countResult[0]['COUNT(*)']);

  res.json({
    logs: result,
    pagination: {
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
      hasMore: parseInt(offset) + result.length < total,
    },
  });
});

/**
 * Obter estatísticas de logs (apenas admin)
 */
export const getLogStats = asyncHandler(async (req, res) => {
  const stats = await executeQuery(pool, `
    SELECT 
      COUNT(*) as total_acessos,
      COUNT(DISTINCT id_usuario) as usuarios_ativos,
      COUNT(CASE WHEN acao LIKE '%LOGIN%' THEN 1 END) as total_logins,
      COUNT(CASE WHEN acao LIKE '%EMPRESTIMO%' THEN 1 END) as total_emprestimos_log
    FROM logs_acesso
  `);

  const recentUsers = await executeQuery(pool, `
    SELECT 
      u.id_usuario,
      u.nome,
      u.email,
      MAX(l.data_hora) as ultimo_acesso
    FROM logs_acesso l
    JOIN usuarios u ON l.id_usuario = u.id_usuario
    GROUP BY u.id_usuario, u.nome, u.email
    ORDER BY ultimo_acesso DESC
    LIMIT 10
  `);

  res.json({
    estatisticas: stats[0],
    usuarios_recentes: recentUsers,
  });
});

export default {
  getAllLogs,
  getLogStats,
};
