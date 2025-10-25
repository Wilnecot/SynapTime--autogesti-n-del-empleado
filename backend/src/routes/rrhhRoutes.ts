import { Router } from 'express';
import * as rrhhController from '../controllers/rrhhController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, schemas } from '../middleware/validator';

const router = Router();

// Todas las rutas requieren autenticación
router.use(authenticate);

// ============ POLÍTICAS ============

// GET /api/rrhh/politicas - Obtener todas las políticas
router.get('/politicas', rrhhController.obtenerPoliticas);

// POST /api/rrhh/politicas - Crear política (solo RRHH)
router.post('/politicas', authorize('RRHH', 'Admin', 'SuperAdmin'), validate(schemas.politica), rrhhController.crearPolitica);

// PUT /api/rrhh/politicas/:id - Actualizar política (solo RRHH)
router.put('/politicas/:id', authorize('RRHH', 'Admin', 'SuperAdmin'), validate(schemas.politica), rrhhController.actualizarPolitica);

// DELETE /api/rrhh/politicas/:id - Eliminar política (solo RRHH)
router.delete('/politicas/:id', authorize('RRHH', 'Admin', 'SuperAdmin'), rrhhController.eliminarPolitica);

// ============ FERIADOS ============

// GET /api/rrhh/feriados - Obtener todos los feriados
router.get('/feriados', rrhhController.obtenerFeriados);

// POST /api/rrhh/feriados - Crear feriado (solo RRHH)
router.post('/feriados', authorize('RRHH', 'Admin', 'SuperAdmin'), validate(schemas.feriado), rrhhController.crearFeriado);

// PUT /api/rrhh/feriados/:id - Actualizar feriado (solo RRHH)
router.put('/feriados/:id', authorize('RRHH', 'Admin', 'SuperAdmin'), validate(schemas.feriado), rrhhController.actualizarFeriado);

// DELETE /api/rrhh/feriados/:id - Eliminar feriado (solo RRHH)
router.delete('/feriados/:id', authorize('RRHH', 'Admin', 'SuperAdmin'), rrhhController.eliminarFeriado);

// ============ KPIs ============

// GET /api/rrhh/kpis - Obtener KPIs (solo RRHH)
router.get('/kpis', authorize('RRHH', 'Admin', 'SuperAdmin'), rrhhController.obtenerKPIs);

// GET /api/rrhh/export-csv - Exportar solicitudes a CSV (solo RRHH)
router.get('/export-csv', authorize('RRHH', 'Admin', 'SuperAdmin'), rrhhController.exportarSolicitudesCSV);

export default router;
