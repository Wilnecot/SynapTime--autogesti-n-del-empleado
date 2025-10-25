import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  getAllUsers,
  createUser,
  updateUser,
  toggleUserStatus
} from '../controllers/adminController';

const router = Router();

// Todas las rutas requieren autenticación y rol Admin o SuperAdmin
router.use(authenticate);
router.use(authorize('Admin', 'SuperAdmin'));

// Obtener todos los usuarios
router.get('/users', getAllUsers);

// Crear nuevo usuario
router.post('/users', createUser);

// Actualizar usuario
router.put('/users/:id', updateUser);

// Activar/Suspender usuario
router.patch('/users/:id/toggle-status', toggleUserStatus);

export default router;
