import { Request, Response } from 'express';
import pool from '../config/db';
import { notificarMedicoConfirmacion } from '../services/notificaciones.service';
import { AuthRequest } from '../middleware/auth.middleware';

interface TokenInfo {
  id: number;
  token: string;
  cita_id: number;
  usado: number;
  expires_at: Date;
  paciente_id: number;
  doctor_id: number;
  fecha_hora: Date;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorName: string;
  doctorEmail: string;
  tipo_cita?: string;
  direccion?: string;
}

export const getConfirmarInfo = async (req: Request, res: Response): Promise<void> => {
  const { token } = req.params;

  try {
    const [rows]: any = await pool.query(`
      SELECT 
        tc.id,
        tc.token,
        tc.cita_id,
        tc.usado,
        tc.expires_at,
        c.paciente_id,
        c.doctor_id,
        c.fecha_hora,
        c.tipo_cita,
        c.direccion,
        p.nombre_completo AS patientName,
        p.email AS patientEmail,
        p.telefono AS patientPhone,
        d.nombre_completo AS doctorName,
        d.email AS doctorEmail
      FROM tokens_confirmacion tc
      JOIN citas c ON tc.cita_id = c.id
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE tc.token = ?
    `, [token]);

    if (rows.length === 0) {
      res.status(404).json({ 
        success: false,
        message: 'Token no encontrado' 
      });
      return;
    }

    const tokenInfo: TokenInfo = rows[0];

    if (tokenInfo.usado) {
      res.status(400).json({ 
        success: false,
        message: 'Este enlace ya ha sido utilizado' 
      });
      return;
    }

    if (new Date(tokenInfo.expires_at) < new Date()) {
      res.status(400).json({ 
        success: false,
        message: 'Este enlace ha expirado' 
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        token: tokenInfo.token,
        cita: {
          id: tokenInfo.cita_id,
          fecha: formatDate(tokenInfo.fecha_hora),
          hora: formatTime(tokenInfo.fecha_hora),
          tipo: tokenInfo.tipo_cita,
          direccion: tokenInfo.direccion,
          paciente: tokenInfo.patientName,
          doctor: tokenInfo.doctorName,
        }
      }
    });
  } catch (error) {
    console.error('[NOTIFICACIONES] Error obtiendo info de token:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error interno del servidor' 
    });
  }
};

export const confirmarCita = async (req: Request, res: Response): Promise<void> => {
  const { token } = req.params;

  try {
    const [rows]: any = await pool.query(`
      SELECT 
        tc.id AS token_id,
        tc.token,
        tc.cita_id,
        tc.usado,
        tc.expires_at,
        c.paciente_id,
        c.doctor_id,
        c.fecha_hora,
        c.estado AS cita_estado,
        c.tipo_cita,
        c.direccion,
        p.nombre_completo AS patientName,
        p.email AS patientEmail,
        p.telefono AS patientPhone,
        d.nombre_completo AS doctorName,
        d.email AS doctorEmail
      FROM tokens_confirmacion tc
      JOIN citas c ON tc.cita_id = c.id
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE tc.token = ?
    `, [token]);

    if (rows.length === 0) {
      res.status(404).json({ 
        success: false,
        message: 'Token no encontrado' 
      });
      return;
    }

    const tokenInfo = rows[0];

    if (tokenInfo.usado) {
      res.status(400).json({ 
        success: false,
        message: 'Este enlace ya ha sido utilizado' 
      });
      return;
    }

    if (new Date(tokenInfo.expires_at) < new Date()) {
      res.status(400).json({ 
        success: false,
        message: 'Este enlace ha expirado' 
      });
      return;
    }

    if (tokenInfo.cita_estado !== 'confirmada') {
      res.status(400).json({ 
        success: false,
        message: 'La cita ya no está confirmada' 
      });
      return;
    }

    await pool.query(
      `UPDATE tokens_confirmacion SET usado = 1 WHERE id = ?`,
      [tokenInfo.token_id]
    );

    await pool.query(
      `INSERT INTO recordatorios_enviados (cita_id, tipo, email_enviado, whatsapp_enviado, confirmado)
       VALUES (?, 'confirmacion', 0, 0, 1)`,
      [tokenInfo.cita_id]
    );

    await notificarMedicoConfirmacion({
      id: tokenInfo.cita_id,
      patientName: tokenInfo.patientName,
      patientEmail: tokenInfo.patientEmail,
      patientPhone: tokenInfo.patientPhone,
      doctorName: tokenInfo.doctorName,
      doctorEmail: tokenInfo.doctorEmail,
      date: formatDate(tokenInfo.fecha_hora),
      time: formatTime(tokenInfo.fecha_hora),
      tipo_cita: tokenInfo.tipo_cita,
      direccion: tokenInfo.direccion,
    });

    res.status(200).json({
      success: true,
      message: 'Cita confirmada exitosamente',
      data: {
        paciente: tokenInfo.patientName,
        doctor: tokenInfo.doctorName,
        fecha: formatDate(tokenInfo.fecha_hora),
        hora: formatTime(tokenInfo.fecha_hora),
      }
    });
  } catch (error) {
    console.error('[NOTIFICACIONES] Error confirmando cita:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error interno del servidor' 
    });
  }
};

export const getConfig = async (req: AuthRequest, res: Response): Promise<void> => {
  const { doctor_id } = req.query;

  if (!doctor_id) {
    res.status(400).json({ 
      success: false,
      message: 'doctor_id es requerido' 
    });
    return;
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT 
        id,
        doctor_id AS doctorId,
        email_habilitado AS emailHabilitado,
        whatsapp_habilitado AS whatsappHabilitado,
        horas_antes AS horasAntes,
        email_destino AS emailDestino,
        actualizado_en AS updatedAt
      FROM config_notificaciones
      WHERE doctor_id = ?
    `, [doctor_id]);

    if (rows.length === 0) {
      res.status(200).json({
        success: true,
        data: {
          doctorId: Number(doctor_id),
          emailHabilitado: true,
          whatsappHabilitado: false,
          horasAntes: 24,
          emailDestino: null,
        }
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        ...rows[0],
        emailHabilitado: Boolean(rows[0].emailHabilitado),
        whatsappHabilitado: Boolean(rows[0].whatsappHabilitado),
      }
    });
  } catch (error) {
    console.error('[NOTIFICACIONES] Error obtiendo config:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error interno del servidor' 
    });
  }
};

export const updateConfig = async (req: AuthRequest, res: Response): Promise<void> => {
  const { doctorId, emailHabilitado, whatsappHabilitado, horasAntes, emailDestino } = req.body;

  if (!doctorId) {
    res.status(400).json({ 
      success: false,
      message: 'doctorId es requerido' 
    });
    return;
  }

  try {
    await pool.query(`
      INSERT INTO config_notificaciones (doctor_id, email_habilitado, whatsapp_habilitado, horas_antes, email_destino)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
        email_habilitado = VALUES(email_habilitado),
        whatsapp_habilitado = VALUES(whatsapp_habilitado),
        horas_antes = VALUES(horas_antes),
        email_destino = VALUES(email_destino)
    `, [
      doctorId,
      emailHabilitado ? 1 : 0,
      whatsappHabilitado ? 1 : 0,
      horasAntes || 24,
      emailDestino || ''
    ]);

    res.status(200).json({
      success: true,
      message: 'Configuración actualizada exitosamente',
      data: {
        doctorId,
        emailHabilitado: Boolean(emailHabilitado),
        whatsappHabilitado: Boolean(whatsappHabilitado),
        horasAntes: horasAntes || 24,
        emailDestino: emailDestino || null,
      }
    });
  } catch (error) {
    console.error('[NOTIFICACIONES] Error actualizando config:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error interno del servidor' 
    });
  }
};

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const formatTime = (date: Date): string => {
  return date.toTimeString().substring(0, 5);
};
