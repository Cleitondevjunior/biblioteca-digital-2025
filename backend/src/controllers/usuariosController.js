import asyncHandler from 'express-async-handler';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';

/**
 * Listar todos os usuários (admin apenas)
 */
export const getAllUsuarios = asyncHandler(async (req, res) => {
  const result = await executeQuery(pool,
    `SELECT 
      id_usuario, nome, email, telefone, cpf, endereco,
      is_admin, is_bibliotecario, ativo, data_cadastro
    FROM usuarios
    ORDER BY nome`
  );

  res.json(result);
});

/**
 * Obter usuário por ID (admin ou próprio usuário)
 */
export const getUsuarioById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Verificar permissão
  if (parseInt(id) !== req.user.userId && !req.user.isAdmin) {
    return res.status(403).json({ message: 'Acesso negado' });
  }

  const result = await executeQuery(pool,
    `SELECT 
      id_usuario, nome, email, telefone, cpf, endereco,
      is_admin, is_bibliotecario, ativo, data_cadastro
    FROM usuarios
    WHERE id_usuario = ?`,
    [id]
  );

  if (result.length === 0) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }

  res.json(result[0]);
});

/**
 * Atualizar usuário (admin ou próprio usuário)
 */
export const updateUsuario = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nome, email, telefone, cpf, endereco, password, is_admin, is_bibliotecario, ativo } = req.body;

  // Verificar permissão
  const isSelf = parseInt(id) === req.user.userId;
  const isAdmin = req.user.isAdmin;

  if (!isSelf && !isAdmin) {
    return res.status(403).json({ message: 'Acesso negado' });
  }

  const updates = [];
  const params = [];

  if (nome !== undefined) {
    params.push(nome);
    updates.push(`nome = ?`);
  }

  if (email !== undefined) {
    params.push(email);
    updates.push(`email = ?`);
  }

  if (telefone !== undefined) {
    params.push(telefone);
    updates.push(`telefone = ?`);
  }

  if (cpf !== undefined) {
    params.push(cpf);
    updates.push(`cpf = ?`);
  }

  if (endereco !== undefined) {
    params.push(endereco);
    updates.push(`endereco = ?`);
  }

  if (password !== undefined && password.length >= 6) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    params.push(passwordHash);
    updates.push(`password_hash = ?`);
  }

  // Apenas admin pode alterar permissões
  if (isAdmin) {
    if (is_admin !== undefined) {
      params.push(is_admin);
      updates.push(`is_admin = ?`);
    }

    if (is_bibliotecario !== undefined) {
      params.push(is_bibliotecario);
      updates.push(`is_bibliotecario = ?`);
    }

    if (ativo !== undefined) {
      params.push(ativo);
      updates.push(`ativo = ?`);
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({ message: 'Nenhum campo para atualizar' });
  }

  // Adicionar id no final dos params para o WHERE
  params.push(id);

  const result = await executeQuery(pool,
    `UPDATE usuarios SET ${updates.join(', ')} WHERE id_usuario = ?`,
    params
  );

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }

  // MySQL não suporta RETURNING, buscar dados atualizados
  const updatedUser = await executeQuery(pool,
    'SELECT id_usuario, nome, email, telefone, cpf, endereco, is_admin, is_bibliotecario, ativo FROM usuarios WHERE id_usuario = ?',
    [id]
  );

  res.json({ message: 'Usuário atualizado com sucesso', usuario: updatedUser[0] });
});

/**
 * Deletar usuário (admin apenas)
 */
export const deleteUsuario = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Não permitir deletar a si mesmo
  if (parseInt(id) === req.user.userId) {
    return res.status(400).json({ message: 'Você não pode deletar sua própria conta' });
  }

  const result = await executeQuery(pool, 'DELETE FROM usuarios WHERE id_usuario = ?', [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }

  res.json({ message: 'Usuário excluído com sucesso' });
});

export default {
  getAllUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
};
