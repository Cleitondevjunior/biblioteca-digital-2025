import express from 'express';
import {
  getAllCategorias,
  createCategoria,
  updateCategoria,
  deleteCategoria,
} from '../controllers/catalogoController.js';
import { authenticate, requireStaff } from '../middleware/auth.js';
import { requestLogger } from '../middleware/logging.js';

const router = express.Router();

// Rotas públicas
router.get('/', getAllCategorias);

// Rotas protegidas
router.post('/', authenticate, requireStaff, requestLogger('CRIAR_CATEGORIA'), createCategoria);
router.put('/:id', authenticate, requireStaff, requestLogger('ATUALIZAR_CATEGORIA'), updateCategoria);
router.delete('/:id', authenticate, requireStaff, requestLogger('DELETAR_CATEGORIA'), deleteCategoria);

export default router;
