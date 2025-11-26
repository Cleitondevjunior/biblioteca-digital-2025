import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import asyncHandler from 'express-async-handler';
import pool from '../config/database.js';
import { logAction } from '../utils/logger.js';
import { executeQuery } from '../utils/mysql-helper.js';
import { getClientIP } from '../utils/ip-helper.js';

/**
 * Validações para registro
 */
export const registerValidation = [
  body('nome').trim().notEmpty().withMessage('Nome é obrigatório'),
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('telefone').optional().trim(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Senha deve ter no mínimo 6 caracteres'),
];

/**
 * Validações para login
 */
export const loginValidation = [
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').notEmpty().withMessage('Senha é obrigatória'),
];

/**
 * Registro de novo usuário
 */
export const register = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { nome, email, telefone, cpf, endereco, password, is_admin, is_bibliotecario } = req.body;

  // Verificar se email já existe
  const existingUser = await executeQuery(pool,
    'SELECT id_usuario FROM usuarios WHERE email = ?',
    [email]
  );

  if (existingUser.length > 0) {
    return res.status(400).json({ message: 'Email já cadastrado' });
  }

  // Hash da senha
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Inserir usuário
  const result = await executeQuery(pool,
    `INSERT INTO usuarios (nome, email, telefone, cpf, endereco, password_hash, is_admin, is_bibliotecario) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [nome, email, telefone || null, cpf || null, endereco || null, passwordHash, is_admin || 0, is_bibliotecario || 0]
  );

  // Buscar o usuário inserido (MySQL não tem RETURNING)
  const userQuery = await executeQuery(pool,
    'SELECT id_usuario, nome, email, is_admin, is_bibliotecario FROM usuarios WHERE id_usuario = ?',
    [result.insertId]
  );
  
  const user = userQuery[0];

  // Registrar log
  const ip = getClientIP(req);
  const userAgent = req.get('user-agent') || 'Unknown';
  await logAction(user.id_usuario, 'REGISTRO_NOVO_USUARIO', ip, userAgent);

  // Gerar token
  const token = jwt.sign(
    { userId: user.id_usuario },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.status(201).json({
    message: 'Usuário cadastrado com sucesso',
    token,
    user: {
      id: user.id_usuario,
      nome: user.nome,
      email: user.email,
      isAdmin: user.is_admin,
      isBibliotecario: user.is_bibliotecario,
    },
  });
});

/**
 * Login de usuário
 */
export const login = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  // Buscar usuário
  const result = await executeQuery(pool,
    'SELECT id_usuario, nome, email, password_hash, is_admin, is_bibliotecario, ativo FROM usuarios WHERE email = ?',
    [email]
  );

  if (result.length === 0) {
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }

  const user = result[0];

  if (!user.ativo) {
    return res.status(403).json({ message: 'Usuário inativo' });
  }

  // Verificar senha
  const isMatch = await bcrypt.compare(password, user.password_hash);

  if (!isMatch) {
    return res.status(401).json({ message: 'Credenciais inválidas' });
  }

  // Registrar log
  const ip = getClientIP(req);
  const userAgent = req.get('user-agent') || 'Unknown';
  await logAction(user.id_usuario, 'LOGIN_SUCESSO', ip, userAgent);

  // Gerar token
  const token = jwt.sign(
    { userId: user.id_usuario },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  res.json({
    message: 'Login realizado com sucesso',
    token,
    user: {
      id: user.id_usuario,
      nome: user.nome,
      email: user.email,
      isAdmin: user.is_admin,
      isBibliotecario: user.is_bibliotecario,
    },
  });
});

/**
 * Obter perfil do usuário autenticado
 */
export const getProfile = asyncHandler(async (req, res) => {
  const result = await executeQuery(pool,
    'SELECT id_usuario, nome, email, telefone, is_admin, is_bibliotecario, data_cadastro FROM usuarios WHERE id_usuario = ?',
    [req.user.userId]
  );

  if (result.length === 0) {
    return res.status(404).json({ message: 'Usuário não encontrado' });
  }

  res.json(result[0]);
});

export default {
  register,
  registerValidation,
  login,
  loginValidation,
  getProfile,
};
