import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('ERROR: La variable de entorno JWT_SECRET no está configurada. El servidor no puede iniciar sin ella.');
}

export interface AuthRequest extends Request {
  doctorId?: number;
  patientId?: number;
}

// Middleware para doctores
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  console.log('[AUTH] Headers:', JSON.stringify(req.headers));
  console.log('[AUTH] authHeader:', authHeader);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Token de autenticación requerido' });
    return;
  }

  const token = authHeader.substring(7);
  console.log('[AUTH] Token:', token.substring(0, 30) + '...');
  console.log('[AUTH] JWT_SECRET:', JWT_SECRET);

  try {
    const decoded = jwt.verify(token, JWT_SECRET!) as { doctorId: number };
    console.log('[AUTH] Decoded:', decoded);
    req.doctorId = decoded.doctorId;
    next();
  } catch (err) {
    console.error('[AUTH] Token verify error:', err);
    res.status(401).json({ message: 'Token inválido o expirado' });
  }
};

// Middleware para pacientes - autentica mediante email y contraseña
export const patientAuthMiddleware = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  const { email, password } = req.body;
  const authHeader = req.headers['x-patient-auth'];

  // Si viene con header de auth básica
  if (authHeader) {
    try {
      const [rows]: any = await pool.query(
        'SELECT id, password_hash FROM pacientes WHERE email = ?',
        [authHeader]
      );

      if (rows.length === 0) {
        res.status(401).json({ message: 'Credenciales inválidas' });
        return;
      }

      const patient = rows[0];
      if (!patient.password_hash) {
        res.status(401).json({ message: 'Cuenta sin contraseña configurada' });
        return;
      }

      // Verificar contraseña
      const isValid = await bcrypt.compare(password || '', patient.password_hash);
      if (!isValid) {
        res.status(401).json({ message: 'Credenciales inválidas' });
        return;
      }

      req.patientId = patient.id;
      next();
    } catch (error) {
      console.error('Error en autenticación de paciente:', error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
    return;
  }

  res.status(401).json({ message: 'Autenticación de paciente requerida' });
};

// Generar token JWT para paciente (para uso futuro con tokens de sesión)
export const generatePatientToken = (patientId: number): string => {
  return jwt.sign({ patientId }, JWT_SECRET!, { expiresIn: '24h' });
};

// Verificar token de paciente
export const verifyPatientToken = (token: string): { patientId: number } | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET!) as { patientId: number };
    return decoded;
  } catch {
    return null;
  }
};
