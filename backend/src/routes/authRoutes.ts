import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate, schemas } from '../middleware/validator';

const router = Router();

// POST /api/auth/login - Login
router.post('/login', validate(schemas.login), authController.login);

// GET /api/auth/me - Obtener usuario actual
router.get('/me', authenticate, authController.me);

// POST /api/auth/change-password - Cambiar contraseña
router.post('/change-password', authenticate, authController.changePassword);

export default router;
