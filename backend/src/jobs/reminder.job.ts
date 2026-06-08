import * as cron from 'node-cron';
import pool from '../config/db';
import {
  generarTokenConfirmacion,
  enviarRecordatorioEmail,
  enviarRecordatorioWhatsApp
} from '../services/notificaciones.service';

interface CitaParaRecordatorio {
  id: number;
  paciente_id: number;
  doctor_id: number;
  fecha_hora: Date;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorName: string;
  doctorEmail: string;
  email_habilitado: boolean;
  whatsapp_habilitado: boolean;
  horas_antes: number;
  email_destino: string | null;
}

const iniciarJobRecordatorios = (): void => {
  cron.schedule('0 * * * *', async () => {
    console.log(`[CRON] Iniciando job de recordatorios: ${new Date().toISOString()}`);
    
    try {
      await procesarRecordatorios();
    } catch (error) {
      console.error('[CRON] Error en job de recordatorios:', error);
    }
  });

  console.log('[CRON] Job de recordatorios configurado - Se ejecuta cada hora');
};

const procesarRecordatorios = async (): Promise<void> => {
  const ahora = new Date();
  const en20Horas = new Date(ahora.getTime() + 20 * 60 * 60 * 1000);
  const en28Horas = new Date(ahora.getTime() + 28 * 60 * 60 * 1000);

  const query = `
    SELECT 
      c.id,
      c.paciente_id,
      c.doctor_id,
      c.fecha_hora,
      p.nombre_completo AS patientName,
      p.email AS patientEmail,
      p.telefono AS patientPhone,
      d.nombre_completo AS doctorName,
      d.email AS doctorEmail,
      COALESCE(nc.email_habilitado, 1) AS email_habilitado,
      COALESCE(nc.whatsapp_habilitado, 0) AS whatsapp_habilitado,
      COALESCE(nc.horas_antes, 24) AS horas_antes,
      nc.email_destino
    FROM citas c
    JOIN pacientes p ON c.paciente_id = p.id
    JOIN doctores d ON c.doctor_id = d.id
    LEFT JOIN config_notificaciones nc ON d.id = nc.doctor_id
    WHERE c.estado = 'confirmada'
      AND c.fecha_hora BETWEEN ? AND ?
      AND NOT EXISTS (
        SELECT 1 FROM recordatorios_enviados re 
        WHERE re.cita_id = c.id AND re.tipo = 'recordatorio'
      )
    ORDER BY c.fecha_hora ASC
  `;

  const [citas]: any = await pool.query(query, [en20Horas, en28Horas]);

  console.log(`[CRON] Citas encontradas para recordatorio: ${citas.length}`);

  for (const cita of citas) {
    await procesarCita(cita);
  }
};

const procesarCita = async (cita: CitaParaRecordatorio): Promise<void> => {
  try {
    console.log(`[CRON] Procesando cita ${cita.id} - Paciente: ${cita.patientName}`);

    const { token, expiresAt } = await generarTokenConfirmacion(cita.id);

    const citaInfo = {
      id: cita.id,
      patientName: cita.patientName,
      patientEmail: cita.patientEmail,
      patientPhone: cita.patientPhone,
      doctorName: cita.doctorName,
      doctorEmail: cita.doctorEmail,
      date: formatDate(cita.fecha_hora),
      time: formatTime(cita.fecha_hora),
    };

    const configDoctor = {
      email_habilitado: Boolean(cita.email_habilitado),
      whatsapp_habilitado: Boolean(cita.whatsapp_habilitado),
      horas_antes: cita.horas_antes,
      email_destino: cita.email_destino,
    };

    let emailEnviado = false;
    let whatsappEnviado = false;

    if (configDoctor.email_habilitado) {
      emailEnviado = await enviarRecordatorioEmail(citaInfo, token, configDoctor);
    }

    if (configDoctor.whatsapp_habilitado) {
      whatsappEnviado = await enviarRecordatorioWhatsApp(citaInfo, token);
    }

    await pool.query(
      `INSERT INTO recordatorios_enviados (cita_id, tipo, email_enviado, whatsapp_enviado, token, expires_at)
       VALUES (?, 'recordatorio', ?, ?, ?, ?)`,
      [cita.id, emailEnviado ? 1 : 0, whatsappEnviado ? 1 : 0, token, expiresAt]
    );

    console.log(`[CRON] Recordatorio procesado para cita ${cita.id} - Email: ${emailEnviado}, WhatsApp: ${whatsappEnviado}`);
  } catch (error) {
    console.error(`[CRON] Error procesando cita ${cita.id}:`, error);
  }
};

const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

const formatTime = (date: Date): string => {
  return date.toTimeString().substring(0, 5);
};

export const iniciarJobs = (): void => {
  iniciarJobRecordatorios();
  console.log('[CRON] Todos los jobs iniciados');
};
