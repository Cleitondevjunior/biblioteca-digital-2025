import express from 'express';
import {
  register,
  registerValidation,
  login,
  loginValidation,
  getProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Rotas públicas
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Rotas protegidas
router.get('/profile', authenticate, getProfile);

export default router;
