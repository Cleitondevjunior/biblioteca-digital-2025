import express from 'express';
import {
  getAllUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario,
} from '../controllers/usuariosController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { requestLogger } from '../middleware/logging.js';

const router = express.Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

router.get('/', requireAdmin, requestLogger('VISUALIZAR_USUARIOS'), getAllUsuarios);
router.get('/:id', requestLogger('VISUALIZAR_USUARIO'), getUsuarioById);
router.put('/:id', requestLogger('ATUALIZAR_USUARIO'), updateUsuario);
router.delete('/:id', requireAdmin, requestLogger('DELETAR_USUARIO'), deleteUsuario);

export default router;
