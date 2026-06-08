import { Router } from 'express';
import fichasController from '../controllers/fichas.controller';

const router = Router();

router.get('/especialidades', fichasController.obtenerEspecialidades);
router.get('/config/:especialidadId', fichasController.obtenerConfiguracion);
router.post('/', fichasController.guardarHistoriaClinica);
router.get('/cita/:citaId', fichasController.obtenerHistoriaClinica);
router.get('/paciente/:pacienteId', fichasController.obtenerHistorialPaciente);

export default router;