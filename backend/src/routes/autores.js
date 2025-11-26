import express from 'express';
import {
  getAllAutores,
  createAutor,
  updateAutor,
  deleteAutor,
} from '../controllers/catalogoController.js';
import { authenticate, requireStaff } from '../middleware/auth.js';
import { requestLogger } from '../middleware/logging.js';

const router = express.Router();

// Rotas públicas
router.get('/', getAllAutores);

// Rotas protegidas
router.post('/', authenticate, requireStaff, requestLogger('CRIAR_AUTOR'), createAutor);
router.put('/:id', authenticate, requireStaff, requestLogger('ATUALIZAR_AUTOR'), updateAutor);
router.delete('/:id', authenticate, requireStaff, requestLogger('DELETAR_AUTOR'), deleteAutor);

export default router;
