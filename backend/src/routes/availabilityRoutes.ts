import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getAreaAvailability } from '../controllers/availabilityController';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// Obtener disponibilidad del área
router.get('/area', getAreaAvailability);

export default router;
