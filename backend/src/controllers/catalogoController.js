import asyncHandler from 'express-async-handler';
import { body, validationResult } from 'express-validator';
import pool from '../config/database.js';
import { executeQuery } from '../utils/mysql-helper.js';

// ==================== LIVROS ====================

export const getAllLivros = asyncHandler(async (req, res) => {
  const { search, categoria, disponivel } = req.query;

  let query = `
    SELECT 
      l.id_livro,
      l.titulo,
      l.isbn,
      l.editora,
      l.ano_publicacao,
      l.quantidade_total,
      l.quantidade_disponivel,
      GROUP_CONCAT(DISTINCT a.nome SEPARATOR ', ') as autores,
      GROUP_CONCAT(DISTINCT c.descricao SEPARATOR ', ') as categorias,
      GROUP_CONCAT(DISTINCT a.id_autor) as autor_ids,
      GROUP_CONCAT(DISTINCT c.id_categoria) as categoria_ids
    FROM livros l
    LEFT JOIN livro_autor la ON l.id_livro = la.id_livro
    LEFT JOIN autores a ON la.id_autor = a.id_autor
    LEFT JOIN categorias_livros cl ON l.id_livro = cl.id_livro
    LEFT JOIN categorias c ON cl.id_categoria = c.id_categoria
  `;

  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`, `%${search}%`);
    conditions.push(`(l.titulo LIKE ? OR l.isbn LIKE ?)`);
  }

  if (categoria) {
    params.push(categoria);
    conditions.push(`c.id_categoria = ?`);
  }

  if (disponivel === 'true') {
    conditions.push('l.quantidade_disponivel > 0');
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' GROUP BY l.id_livro ORDER BY l.titulo';

  const result = await executeQuery(pool, query, params);
  res.json(result);
});

export const getLivroById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await executeQuery(pool,
    `SELECT 
      l.id_livro,
      l.titulo,
      l.isbn,
      l.editora,
      l.ano_publicacao,
      l.quantidade_total,
      l.quantidade_disponivel,
      GROUP_CONCAT(DISTINCT CONCAT(a.id_autor, ':', a.nome) SEPARATOR '|||') as autores,
      GROUP_CONCAT(DISTINCT CONCAT(c.id_categoria, ':', c.descricao) SEPARATOR '|||') as categorias
    FROM livros l
    LEFT JOIN livro_autor la ON l.id_livro = la.id_livro
    LEFT JOIN autores a ON la.id_autor = a.id_autor
    LEFT JOIN categorias_livros cl ON l.id_livro = cl.id_livro
    LEFT JOIN categorias c ON cl.id_categoria = c.id_categoria
    WHERE l.id_livro = ?
    GROUP BY l.id_livro`,
    [id]
  );

  if (result.length === 0) {
    return res.status(404).json({ message: 'Livro não encontrado' });
  }

  // Transformar strings concatenadas em arrays de objetos
  const livro = result[0];
  if (livro.autores) {
    livro.autores = livro.autores.split('|||').map(item => {
      const [id, nome] = item.split(':');
      return { id: parseInt(id), nome };
    });
  } else {
    livro.autores = [];
  }

  if (livro.categorias) {
    livro.categorias = livro.categorias.split('|||').map(item => {
      const [id, descricao] = item.split(':');
      return { id: parseInt(id), descricao };
    });
  } else {
    livro.categorias = [];
  }

  res.json(livro);
});

export const createLivro = [
  body('titulo').trim().notEmpty().withMessage('Título é obrigatório'),
  body('isbn').optional().trim(),
  body('ano_publicacao').optional().isInt({ min: 1000, max: 9999 }),
  body('quantidade_total').isInt({ min: 1 }).withMessage('Quantidade deve ser no mínimo 1'),
  body('autores').optional().isArray(),
  body('categorias').optional().isArray(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { titulo, isbn, ano_publicacao, quantidade_total, autores, categorias } = req.body;

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Inserir livro
      const livroInsert = await executeQuery(connection,
        `INSERT INTO livros (titulo, isbn, ano_publicacao, quantidade_total, quantidade_disponivel)
         VALUES (?, ?, ?, ?, ?)`,
        [titulo, isbn || null, ano_publicacao || null, quantidade_total, quantidade_total]
      );

      // MySQL não suporta RETURNING, buscar dados inseridos
      const livroResult = await executeQuery(connection,
        'SELECT * FROM livros WHERE id_livro = ?',
        [livroInsert.insertId]
      );
      
      const livro = livroResult[0];

      // Associar autores
      if (autores && autores.length > 0) {
        for (const autorId of autores) {
          await executeQuery(connection,
            'INSERT INTO livro_autor (id_livro, id_autor) VALUES (?, ?)',
            [livro.id_livro, autorId]
          );
        }
      }

      // Associar categorias
      if (categorias && categorias.length > 0) {
        for (const categoriaId of categorias) {
          await executeQuery(connection,
            'INSERT INTO categorias_livros (id_livro, id_categoria) VALUES (?, ?)',
            [livro.id_livro, categoriaId]
          );
        }
      }

      await connection.commit();

      res.status(201).json({ message: 'Livro criado com sucesso', livro });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }),
];

export const updateLivro = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { titulo, isbn, ano_publicacao, quantidade_total, autores, categorias } = req.body;

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Verificar se livro existe
    const check = await executeQuery(connection, 'SELECT quantidade_disponivel FROM livros WHERE id_livro = ?', [id]);
    if (check.length === 0) {
      await connection.rollback();
      return res.status(404).json({ message: 'Livro não encontrado' });
    }

    // Atualizar livro
    const updates = [];
    const params = [id];

    if (titulo !== undefined) {
      params.push(titulo);
      updates.push(`titulo = ?`);
    }
    if (isbn !== undefined) {
      params.push(isbn);
      updates.push(`isbn = ?`);
    }
    if (ano_publicacao !== undefined) {
      params.push(ano_publicacao);
      updates.push(`ano_publicacao = ?`);
    }
    if (quantidade_total !== undefined) {
      params.push(quantidade_total);
      updates.push(`quantidade_total = ?`);
    }

    if (updates.length > 0) {
      await executeQuery(connection,
        `UPDATE livros SET ${updates.join(', ')} WHERE id_livro = ?`,
        params
      );
    }

    // Atualizar autores
    if (autores !== undefined) {
      await executeQuery(connection, 'DELETE FROM livro_autor WHERE id_livro = ?', [id]);
      for (const autorId of autores) {
        await executeQuery(connection,
          'INSERT INTO livro_autor (id_livro, id_autor) VALUES (?, ?)',
          [id, autorId]
        );
      }
    }

    // Atualizar categorias
    if (categorias !== undefined) {
      await executeQuery(connection, 'DELETE FROM categorias_livros WHERE id_livro = ?', [id]);
      for (const categoriaId of categorias) {
        await executeQuery(connection,
          'INSERT INTO categorias_livros (id_livro, id_categoria) VALUES (?, ?)',
          [id, categoriaId]
        );
      }
    }

    await connection.commit();

    res.json({ message: 'Livro atualizado com sucesso' });
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
});

export const deleteLivro = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await executeQuery(pool, 'DELETE FROM livros WHERE id_livro = ?', [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Livro não encontrado' });
  }

  res.json({ message: 'Livro excluído com sucesso' });
});

// ==================== AUTORES ====================

export const getAllAutores = asyncHandler(async (req, res) => {
  const result = await executeQuery(pool, 'SELECT * FROM autores ORDER BY nome');
  res.json(result);
});

export const createAutor = [
  body('nome').trim().notEmpty().withMessage('Nome é obrigatório'),
  body('data_nascimento').optional().isISO8601(),
  body('nacionalidade').optional().trim(),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { nome, data_nascimento, nacionalidade } = req.body;

    const insertResult = await executeQuery(pool,
      'INSERT INTO autores (nome, data_nascimento, nacionalidade) VALUES (?, ?, ?)',
      [nome, data_nascimento || null, nacionalidade || null]
    );

    const result = await executeQuery(pool, 
      'SELECT * FROM autores WHERE id_autor = ?',
      [insertResult.insertId]
    );

    res.status(201).json({ message: 'Autor criado com sucesso', autor: result[0] });
  }),
];

export const updateAutor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { nome, data_nascimento, nacionalidade } = req.body;

  const updateResult = await executeQuery(pool,
    'UPDATE autores SET nome = COALESCE(?, nome), data_nascimento = COALESCE(?, data_nascimento), nacionalidade = COALESCE(?, nacionalidade) WHERE id_autor = ?',
    [nome, data_nascimento, nacionalidade, id]
  );

  if (updateResult.affectedRows === 0) {
    return res.status(404).json({ message: 'Autor não encontrado' });
  }

  const result = await executeQuery(pool, 'SELECT * FROM autores WHERE id_autor = ?', [id]);

  res.json({ message: 'Autor atualizado com sucesso', autor: result[0] });
});

export const deleteAutor = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await executeQuery(pool, 'DELETE FROM autores WHERE id_autor = ?', [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Autor não encontrado' });
  }

  res.json({ message: 'Autor excluído com sucesso' });
});

// ==================== CATEGORIAS ====================

export const getAllCategorias = asyncHandler(async (req, res) => {
  const result = await executeQuery(pool, 'SELECT * FROM categorias ORDER BY descricao');
  res.json(result);
});

export const createCategoria = [
  body('descricao').trim().notEmpty().withMessage('Descrição é obrigatória'),

  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { descricao } = req.body;

    const insertResult = await executeQuery(pool,
      'INSERT INTO categorias (descricao) VALUES (?)',
      [descricao]
    );

    const result = await executeQuery(pool,
      'SELECT * FROM categorias WHERE id_categoria = ?',
      [insertResult.insertId]
    );

    res.status(201).json({ message: 'Categoria criada com sucesso', categoria: result[0] });
  }),
];

export const updateCategoria = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { descricao } = req.body;

  const updateResult = await executeQuery(pool,
    'UPDATE categorias SET descricao = ? WHERE id_categoria = ?',
    [descricao, id]
  );

  if (updateResult.affectedRows === 0) {
    return res.status(404).json({ message: 'Categoria não encontrada' });
  }

  const result = await executeQuery(pool, 'SELECT * FROM categorias WHERE id_categoria = ?', [id]);

  res.json({ message: 'Categoria atualizada com sucesso', categoria: result[0] });
});

export const deleteCategoria = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await executeQuery(pool, 'DELETE FROM categorias WHERE id_categoria = ?', [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'Categoria não encontrada' });
  }

  res.json({ message: 'Categoria excluída com sucesso' });
});

export default {
  getAllLivros,
  getLivroById,
  createLivro,
  updateLivro,
  deleteLivro,
  getAllAutores,
  createAutor,
  updateAutor,
  deleteAutor,
  getAllCategorias,
  createCategoria,
  updateCategoria,
  deleteCategoria,
};
