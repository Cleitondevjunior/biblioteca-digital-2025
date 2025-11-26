import pool from '../config/database.js';
import { executeQuery } from './mysql-helper.js';

/**
 * Registra uma ação no sistema de logs
 * @param {number} userId - ID do usuário que realizou a ação
 * @param {string} action - Descrição da ação realizada
 * @param {string} ip - Endereço IP do usuário
 * @param {string} userAgent - User agent do navegador
 */
export async function logAction(userId, action, ip, userAgent) {
  try {
    await executeQuery(pool,
      `INSERT INTO logs_acesso (id_usuario, acao, ip_address, user_agent) 
       VALUES (?, ?, ?, ?)`,
      [userId, action, ip, userAgent]
    );
  } catch (error) {
    console.error('❌ Erro ao registrar log:', error);
  }
}

export default { logAction };
