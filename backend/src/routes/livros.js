import express from 'express';
import {
  getAllLivros,
  getLivroById,
  createLivro,
  updateLivro,
  deleteLivro,
} from '../controllers/catalogoController.js';
import { authenticate, requireStaff } from '../middleware/auth.js';
import { requestLogger } from '../middleware/logging.js';

const router = express.Router();

// Rotas públicas (apenas leitura)
router.get('/', getAllLivros);
router.get('/:id', getLivroById);

// Rotas protegidas (staff apenas)
router.post('/', authenticate, requireStaff, requestLogger('CRIAR_LIVRO'), createLivro);
router.put('/:id', authenticate, requireStaff, requestLogger('ATUALIZAR_LIVRO'), updateLivro);
router.delete('/:id', authenticate, requireStaff, requestLogger('DELETAR_LIVRO'), deleteLivro);

export default router;
