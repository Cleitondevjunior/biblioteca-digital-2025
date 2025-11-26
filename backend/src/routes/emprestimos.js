import express from 'express';
import {
  createEmprestimo,
  getMeusEmprestimos,
  getAllEmprestimos,
  devolverLivro,
  renovarEmprestimo,
} from '../controllers/emprestimosController.js';
import { authenticate, requireStaff } from '../middleware/auth.js';
import { requestLogger } from '../middleware/logging.js';

const router = express.Router();

// Todas as rotas requerem autenticação
router.use(authenticate);

// Rotas do usuário
router.post('/', requestLogger('CRIAR_EMPRESTIMO'), createEmprestimo);
router.get('/meus', requestLogger('VISUALIZAR_MEUS_EMPRESTIMOS'), getMeusEmprestimos);
router.put('/:id/devolver', requestLogger('DEVOLVER_LIVRO'), devolverLivro);
router.put('/:id/renovar', requestLogger('RENOVAR_EMPRESTIMO'), renovarEmprestimo);

// Rotas staff
router.get('/', requireStaff, requestLogger('VISUALIZAR_TODOS_EMPRESTIMOS'), getAllEmprestimos);

export default router;
