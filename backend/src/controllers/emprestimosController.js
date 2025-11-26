import asyncHandler from 'express-async-handler';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';

/**
 * Criar novo empréstimo
 */
export const createEmprestimo = [
  body('id_livro').isInt().withMessage('ID do livro é obrigatório'),
  body('data_devolucao_prevista')
    .isISO8601()
    .withMessage('Data de devolução prevista inválida')
    .custom((value) => {
      const dataPrevista = new Date(value);
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      
      if (dataPrevista <= hoje) {
        throw new Error('Data de devolução deve ser futura');
      }
      return true;
    }),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id_livro, data_devolucao_prevista } = req.body;
    const id_usuario = req.user.userId;

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Verificar disponibilidade do livro
      const livroResult = await executeQuery(connection,
        'SELECT titulo, quantidade_disponivel FROM livros WHERE id_livro = ? FOR UPDATE',
        [id_livro]
      );

      if (livroResult.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: 'Livro não encontrado' });
      }

      const livro = livroResult[0];

      if (livro.quantidade_disponivel <= 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'Livro indisponível para empréstimo' });
      }

      // Verificar se usuário já tem empréstimo ativo deste livro
      const emprestimoAtivo = await executeQuery(connection,
        'SELECT id_emprestimo FROM emprestimos WHERE id_usuario = ? AND id_livro = ? AND status = ?',
        [id_usuario, id_livro, 'ativo']
      );

      if (emprestimoAtivo.length > 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'Você já possui um empréstimo ativo deste livro' });
      }

      // Criar empréstimo
      const emprestimoInsert = await executeQuery(connection,
        `INSERT INTO emprestimos (id_usuario, id_livro, status) 
         VALUES (?, ?, 'ativo')`,
        [id_usuario, id_livro]
      );

      // MySQL não suporta RETURNING, buscar dados inseridos
      const emprestimoResult = await executeQuery(connection,
        'SELECT id_emprestimo, data_emprestimo FROM emprestimos WHERE id_emprestimo = ?',
        [emprestimoInsert.insertId]
      );

      // Decrementar quantidade disponível
      await executeQuery(connection,
        'UPDATE livros SET quantidade_disponivel = quantidade_disponivel - 1 WHERE id_livro = ?',
        [id_livro]
      );

      await connection.commit();

      res.status(201).json({
        message: 'Empréstimo realizado com sucesso',
        emprestimo: {
          ...emprestimoResult[0],
          data_devolucao_prevista,
          livro_titulo: livro.titulo,
        },
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
];

/**
 * Listar empréstimos do usuário autenticado
 */
export const getMeusEmprestimos = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const id_usuario = req.user.userId;

  let query = `
    SELECT 
      e.id_emprestimo,
      e.data_emprestimo,
      e.data_devolucao,
      e.status,
      l.id_livro,
      l.titulo as livro_titulo,
      l.isbn,
      GROUP_CONCAT(DISTINCT a.nome SEPARATOR ', ') as autores
    FROM emprestimos e
    JOIN livros l ON e.id_livro = l.id_livro
    LEFT JOIN livro_autor la ON l.id_livro = la.id_livro
    LEFT JOIN autores a ON la.id_autor = a.id_autor
    WHERE e.id_usuario = ?
  `;

  const params = [id_usuario];

  if (status) {
    params.push(status);
    query += ` AND e.status = ?`;
  }

  query += ' GROUP BY e.id_emprestimo, l.id_livro, l.titulo, l.isbn, e.data_emprestimo, e.data_devolucao, e.status ORDER BY e.data_emprestimo DESC';

  const result = await executeQuery(pool, query, params);
  res.json(result);
});

/**
 * Listar todos os empréstimos (staff apenas)
 */
export const getAllEmprestimos = asyncHandler(async (req, res) => {
  const { status, usuario_id, livro_id } = req.query;

  let query = `
    SELECT 
      e.id_emprestimo,
      e.data_emprestimo,
      e.data_devolucao,
      e.status,
      u.id_usuario,
      u.nome as usuario_nome,
      u.email as usuario_email,
      l.id_livro,
      l.titulo as livro_titulo,
      l.isbn
    FROM emprestimos e
    JOIN usuarios u ON e.id_usuario = u.id_usuario
    JOIN livros l ON e.id_livro = l.id_livro
    WHERE 1=1
  `;

  const params = [];

  if (status) {
    params.push(status);
    query += ` AND e.status = ?`;
  }

  if (usuario_id) {
    params.push(usuario_id);
    query += ` AND e.id_usuario = ?`;
  }

  if (livro_id) {
    params.push(livro_id);
    query += ` AND e.id_livro = ?`;
  }

  query += ' ORDER BY e.data_emprestimo DESC';

  const result = await executeQuery(pool, query, params);
  res.json(result);
});

/**
 * Realizar devolução
 */
export const devolverLivro = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const id_usuario = req.user.userId;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Buscar empréstimo
    const emprestimoResult = await executeQuery(connection,
      'SELECT e.*, l.titulo FROM emprestimos e JOIN livros l ON e.id_livro = l.id_livro WHERE e.id_emprestimo = ? FOR UPDATE',
      [id]
    );

    if (emprestimoResult.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Empréstimo não encontrado' });
    }

    const emprestimo = emprestimoResult[0];

    // Verificar se é o dono do empréstimo ou staff
    if (emprestimo.id_usuario !== id_usuario && !req.user.isAdmin && !req.user.isBibliotecario) {
      await connection.rollback();
      return res.status(403).json({ message: 'Você não tem permissão para devolver este livro' });
    }

    if (emprestimo.status !== 'ativo') {
      await connection.rollback();
      return res.status(400).json({ message: 'Este empréstimo já foi finalizado' });
    }

    // Atualizar empréstimo
    await executeQuery(connection,
      'UPDATE emprestimos SET data_devolucao = CURRENT_TIMESTAMP, status = ? WHERE id_emprestimo = ?',
      ['devolvido', id]
    );

    // Incrementar quantidade disponível
    await executeQuery(connection,
      'UPDATE livros SET quantidade_disponivel = quantidade_disponivel + 1 WHERE id_livro = ?',
      [emprestimo.id_livro]
    );

    await connection.commit();

    res.json({
      message: 'Livro devolvido com sucesso',
      emprestimo: {
        id_emprestimo: emprestimo.id_emprestimo,
        livro_titulo: emprestimo.titulo,
        data_devolucao: new Date(),
      },
    });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

/**
 * Renovar empréstimo
 */
export const renovarEmprestimo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const id_usuario = req.user.userId;

  const emprestimoResult = await executeQuery(pool,
    'SELECT * FROM emprestimos WHERE id_emprestimo = ?',
    [id]
  );

  if (emprestimoResult.length === 0) {
    return res.status(404).json({ message: 'Empréstimo não encontrado' });
  }

  const emprestimo = emprestimoResult[0];

  if (emprestimo.id_usuario !== id_usuario && !req.user.isAdmin && !req.user.isBibliotecario) {
    return res.status(403).json({ message: 'Você não tem permissão para renovar este empréstimo' });
  }

  if (emprestimo.status !== 'ativo') {
    return res.status(400).json({ message: 'Apenas empréstimos ativos podem ser renovados' });
  }

  res.json({
    message: 'Empréstimo renovado com sucesso',
    emprestimo: { id_emprestimo: id },
  });
});

export default {
  createEmprestimo,
  getMeusEmprestimos,
  getAllEmprestimos,
  devolverLivro,
  renovarEmprestimo,
};
