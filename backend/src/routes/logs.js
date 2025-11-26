import express from 'express';
import { getAllLogs, getLogStats } from '../controllers/logsController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Todas as rotas requerem admin
router.use(authenticate, requireAdmin);

router.get('/', getAllLogs);
router.get('/stats', getLogStats);

export default router;
