import { Router } from 'express';
import * as solicitudController from '../controllers/solicitudController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, schemas } from '../middleware/validator';
import { upload } from '../middleware/upload';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// POST /api/solicitudes - Crear nueva solicitud (con soporte para archivos)
router.post('/', upload.single('documento'), solicitudController.crearSolicitud);

// GET /api/solicitudes - Obtener solicitudes (con filtros)
router.get('/', solicitudController.obtenerMisSolicitudes);

// GET /api/solicitudes/mis-solicitudes - Obtener mis solicitudes
router.get('/mis-solicitudes', solicitudController.obtenerMisSolicitudes);

// GET /api/solicitudes/pendientes - Obtener solicitudes pendientes (Supervisor)
router.get('/pendientes', authorize('Supervisor', 'RRHH', 'Admin', 'SuperAdmin'), solicitudController.obtenerSolicitudesPendientes);

// GET /api/solicitudes/mi-saldo - Obtener mi saldo
router.get('/mi-saldo', solicitudController.obtenerMiSaldo);

// POST /api/solicitudes/calculate-days - Calcular días hábiles
router.post('/calculate-days', solicitudController.calcularDiasHabiles);

// GET /api/solicitudes/saldos - Obtener saldos del usuario
router.get('/saldos', solicitudController.obtenerMiSaldo);

// PATCH /api/solicitudes/:id - Actualizar solicitud (cancelar)
router.patch('/:id', solicitudController.cancelarSolicitud);

// PUT /api/solicitudes/:id/aprobar - Aprobar/Rechazar solicitud (Supervisor, RRHH)
router.put('/:id/aprobar', authorize('Supervisor', 'RRHH', 'Admin', 'SuperAdmin'), validate(schemas.aprobarSolicitud), solicitudController.aprobarRechazarSolicitud);

// PUT /api/solicitudes/:id/cancelar - Cancelar solicitud
router.put('/:id/cancelar', solicitudController.cancelarSolicitud);

export default router;
