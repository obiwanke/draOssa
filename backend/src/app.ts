import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import { authMiddleware } from './middleware/auth.middleware';

dotenv.config();

const app: Application = express();

// CSRF Token Cookie Options
const csrfCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
};

// ============================================================
// IMPORTANTE: Para PROD, verificar que las constantes de rate
// limiting estén activas. Currently deshabilitado para DEV.
// ============================================================

// Rate limiting general
const generalLimiter = process.env.NODE_ENV === 'production'
  ? rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: { message: 'Demasiadas solicitudes. Intenta en 15 minutos.' },
    })
  : ((req: Request, res: Response, next: NextFunction) => next());

// Rate limiting para auth
const authLimiter = process.env.NODE_ENV === 'production'
  ? rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      message: { message: 'Demasiados intentos de autenticación. Intenta en 15 minutos.' },
    })
  : ((req: Request, res: Response, next: NextFunction) => next());

// Rate limiting para uploads
const uploadLimiter = process.env.NODE_ENV === 'production'
  ? rateLimit({
      windowMs: 60 * 1000,
      max: 10,
      message: { message: 'Demasiadas solicitudes de upload. Intenta en 1 minuto.' },
    })
  : ((req: Request, res: Response, next: NextFunction) => next());

app.use(generalLimiter);

// Helmet - Headers de seguridad (incluye X-Frame-Options, X-Content-Type-Options, etc.)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));

// CORS configurado con credenciales
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-patient-email'],
}));

// Límites de payload - 10mb para soportar imágenes Base64 de doctores
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

import pool from './config/db';
import * as pacientesController from './controllers/pacientes.controller';
import * as doctoresController from './controllers/doctores.controller';
import * as citasController from './controllers/citas.controller';
import * as noticiasController from './controllers/noticias.controller';
import * as historiasController from './controllers/historias.controller';
import * as notificacionesController from './controllers/notificaciones.controller';
import fichasController from './controllers/fichas.controller';

// Endpoint para obtener token CSRF
app.get('/api/csrf-token', (req: Request, res: Response) => {
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie('csrf_token', csrfToken, csrfCookieOptions);
  res.json({ csrfToken });
});

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'Servidor operativo',
    timestamp: new Date().toISOString()
  });
});

// Pacientes públicos (sin datos sensibles)
app.get('/api/pacientes', pacientesController.getAllPatients);
app.get('/api/pacientes/exists', pacientesController.checkPatientExists);
app.post('/api/pacientes', pacientesController.upsertPatient);
app.put('/api/pacientes/:id', pacientesController.updatePatient);

// Auth de pacientes - CON rate limiting
app.post('/api/auth/patient/login', authLimiter, pacientesController.patientLogin);
app.post('/api/auth/patient/set-password', authLimiter, pacientesController.setPatientPassword);
app.post('/api/auth/patient/request-reset', authLimiter, pacientesController.requestPasswordReset);
app.post('/api/auth/patient/reset-password', authLimiter, pacientesController.resetPassword);

// Endpoints de pacientes - CON autenticación
app.get('/api/pacientes/:patientId/citas', pacientesController.getPatientAppointments);
app.get('/api/pacientes/:patientId/citas-con-historia', pacientesController.getPatientAppointmentsWithHistory);
app.get('/api/pacientes/:patientId/imagenes', pacientesController.getPatientImages);
app.post('/api/pacientes/:patientId/imagenes', uploadLimiter, pacientesController.uploadPatientImage);
app.get('/api/pacientes/:patientId/historia', pacientesController.getPatientMedicalHistory);
app.post('/api/pacientes/:id/solicitar-baja', pacientesController.solicitarBajaPaciente);

// Consentimientos
app.post('/api/consentimientos', pacientesController.saveConsentimiento);
app.get('/api/consentimientos', pacientesController.getConsentimiento);

// Doctores
app.get('/api/doctores', doctoresController.getAllDoctors);
app.post('/api/doctores', doctoresController.createDoctor);
app.put('/api/doctores/:id', doctoresController.updateDoctor);
app.get('/api/especialidades', doctoresController.getSpecialties);

// Citas
app.get('/api/citas', citasController.getAllAppointments);
app.post('/api/citas', citasController.createAppointment);
app.put('/api/citas/:id/solicitar-reprogramacion', citasController.requestReschedule);
app.put('/api/citas/:id/marcar-aceptada', citasController.markRescheduleAccepted);
app.put('/api/citas/:id/reprogramar', citasController.rescheduleAppointment);

// Acciones del médico sobre citas
app.put('/api/citas/:id/aprobar', citasController.approveAppointment);
app.put('/api/citas/:id/rechazar', citasController.rejectAppointment);
app.put('/api/citas/:id/proponer-fecha', citasController.proposeDate);
app.get('/api/doctores/:doctorId/citas-pendientes', citasController.getPendingAppointmentsByDoctor);
app.post('/api/citas/auto-approve-timeout', citasController.autoApproveTimeout);

// Cancelar citas
app.put('/api/citas/:id/cancelar', citasController.cancelAppointment);
app.post('/api/citas/:id/cancelar', citasController.cancelAppointment);
app.put('/api/citas/:id/cancelar-medico', citasController.cancelByDoctor);

// Propuestas de fecha
app.get('/api/citas/:id/propuestas', citasController.getAppointmentProposals);
app.put('/api/citas/:id/respuesta-propuesta', citasController.respondToProposal);
app.get('/api/pacientes/:patientId/propuestas-pendientes', citasController.getPendingProposalsForPatient);

// Noticias
app.get('/api/noticias', noticiasController.getAllNews);
app.post('/api/noticias', noticiasController.createNews);

// Historias clínicas
app.get('/api/historias/:pacienteId', historiasController.getPatientHistory);
app.post('/api/historias', authMiddleware, historiasController.createMedicalRecord);

// Notificaciones públicas
app.get('/api/notificaciones/confirmar/:token', notificacionesController.getConfirmarInfo);
app.post('/api/notificaciones/confirmar/:token', notificacionesController.confirmarCita);

// Login de doctores (Unificado con App.tsx)
app.post('/api/doctores/login', authLimiter, doctoresController.doctorLogin);

// Notificaciones protegidas
app.get('/api/notificaciones/config', authMiddleware, notificacionesController.getConfig);
app.put('/api/notificaciones/config', authMiddleware, notificacionesController.updateConfig);

// Fichas médicas por especialidad
app.get('/api/fichas/especialidades', fichasController.obtenerEspecialidades);
app.get('/api/fichas/config/:especialidadId', fichasController.obtenerConfiguracion);
app.post('/api/fichas', fichasController.guardarHistoriaClinica);
app.get('/api/fichas/cita/:citaId', fichasController.obtenerHistoriaClinica);
app.get('/api/fichas/paciente/:pacienteId', fichasController.obtenerHistorialPaciente);

// Manejo de errores global - NO expone detalles en producción
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  if (process.env.NODE_ENV === 'production') {
    res.status(500).json({ message: 'Error interno del servidor' });
  } else {
    res.status(500).json({ message: 'Error interno del servidor', error: err.message });
  }
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ message: 'Endpoint no encontrado' });
});

export default app;
