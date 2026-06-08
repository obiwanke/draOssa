import nodemailer from 'nodemailer';
import { v4 as uuidv4 } from 'uuid';
import pool from '../config/db';

interface CitaInfo {
  id: number;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorName: string;
  doctorEmail: string;
  date: string;
  time: string;
  tipo_cita?: string;
  direccion?: string;
}

interface ConfigDoctor {
  email_habilitado: boolean;
  whatsapp_habilitado: boolean;
  horas_antes: number;
  email_destino?: string | null;
}

const getTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.example.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const generarTokenConfirmacion = async (citaId: number): Promise<{ token: string; expiresAt: Date }> => {
  const token = uuidv4();
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);

  await pool.query(
    `INSERT INTO tokens_confirmacion (token, cita_id, expires_at)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE expires_at = VALUES(expires_at), usado = 0`,
    [token, citaId, expiresAt]
  );

  return { token, expiresAt };
};

export const enviarRecordatorioEmail = async (
  cita: CitaInfo,
  token: string,
  configDoctor: ConfigDoctor
): Promise<boolean> => {
  if (!configDoctor.email_habilitado) {
    console.log(`[EMAIL] Email deshabilitado para doctor ${cita.doctorName}`);
    return false;
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const confirmUrl = `${frontendUrl}/confirmar/${token}`;

  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2c5282; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .details { background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #2c5282; }
        .details p { margin: 5px 0; }
        .button { display: inline-block; background-color: #2c5282; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 20px; font-weight: bold; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Recordatorio de Cita Médica</h1>
        </div>
        <div class="content">
          <p>Estimado/a <strong>${cita.patientName}</strong>,</p>
          <p>Le informamos que tiene una cita médica programada. Por favor confirme su asistencia:</p>
          
          <div class="details">
            <p><strong>Médico:</strong> ${cita.doctorName}</p>
            <p><strong>Fecha:</strong> ${cita.date}</p>
            <p><strong>Hora:</strong> ${cita.time}</p>
            ${cita.tipo_cita ? `<p><strong>Tipo:</strong> ${cita.tipo_cita}</p>` : ''}
            ${cita.direccion ? `<p><strong>Dirección:</strong> ${cita.direccion}</p>` : ''}
          </div>
          
          <p>Si no puede asistir, por favor comuníquese con el consultorio para reprogramar.</p>
          
          <div style="text-align: center;">
            <a href="${confirmUrl}" class="button">Confirmar Mi Cita</a>
          </div>
          
          <p style="margin-top: 20px; font-size: 14px; color: #4a5568;">
            O copie este enlace en su navegador:<br>
            <a href="${confirmUrl}" style="color: #2c5282;">${confirmUrl}</a>
          </p>
        </div>
        <div class="footer">
          <p>Este es un mensaje automático. No responda directamente a este correo.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const emailText = `
    RECORDATORIO DE CITA MÉDICA
    
    Estimado/a ${cita.patientName},
    
    Le informamos que tiene una cita médica programada:
    
    Médico: ${cita.doctorName}
    Fecha: ${cita.date}
    Hora: ${cita.time}
    ${cita.tipo_cita ? `Tipo: ${cita.tipo_cita}` : ''}
    ${cita.direccion ? `Dirección: ${cita.direccion}` : ''}
    
    Para confirmar su cita, visite el siguiente enlace:
    ${confirmUrl}
    
    Si no puede asistir, por favor comuníquese con el consultorio para reprogramar.
  `;

  try {
    const transporter = getTransporter();
    const destinatario = configDoctor.email_destino || cita.patientEmail;

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: destinatario,
      subject: `Recordatorio: Su cita con ${cita.doctorName} mañana`,
      text: emailText,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, destinatario, 'Recordatorio de cita enviado']
    );

    console.log(`[EMAIL] Recordatorio enviado a ${destinatario} para cita ${cita.id}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error enviando email:`, error);
    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'error', ?, ?)`,
      [cita.id, cita.patientEmail, `Error enviando email: ${error}`]
    );
    return false;
  }
};

export const enviarRecordatorioWhatsApp = async (
  cita: CitaInfo,
  token: string
): Promise<boolean> => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  const confirmUrl = `${frontendUrl}/confirmar/${token}`;

  const mensaje = `🏥 *Recordatorio de Cita Médica*\n\n` +
    `Paciente: ${cita.patientName}\n` +
    `Médico: Dr/a. ${cita.doctorName}\n` +
    `📅 Fecha: ${cita.date}\n` +
    `🕐 Hora: ${cita.time}\n` +
    `${cita.tipo_cita ? `📍 Tipo: ${cita.tipo_cita}\n` : ''}` +
    `${cita.direccion ? `🏠 Dirección: ${cita.direccion}\n` : ''}` +
    `\n` +
    `Confirme su asistencia: ${confirmUrl}\n\n` +
    `Si no puede asistir, comuníquese con el consultorio.`;

  try {
    const apiUrl = process.env.WHATSAPP_API_URL;
    const apiToken = process.env.WHATSAPP_API_TOKEN;
    const phoneNumber = process.env.WHATSAPP_PHONE_NUMBER;

    if (!apiUrl || !apiToken || !phoneNumber) {
      console.log('[WHATSAPP] Configuración de WhatsApp no disponible, simulando envío');
      console.log(`[WHATSAPP] Mensaje que se enviaría a ${cita.patientPhone}:`);
      console.log(mensaje);
      
      await pool.query(
        `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
         VALUES (?, 'whatsapp', 'simulado', ?, ?)`,
        [cita.id, cita.patientPhone, 'Recordatorio WhatsApp simulado']
      );
      return true;
    }

    const response = await fetch(`${apiUrl}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cita.patientPhone,
        type: 'text',
        text: { body: mensaje },
      }),
    });

    if (response.ok) {
      await pool.query(
        `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
         VALUES (?, 'whatsapp', 'enviado', ?, ?)`,
        [cita.id, cita.patientPhone, 'Recordatorio WhatsApp enviado']
      );
      console.log(`[WHATSAPP] Recordatorio enviado a ${cita.patientPhone} para cita ${cita.id}`);
      return true;
    } else {
      throw new Error(`WhatsApp API error: ${response.status}`);
    }
  } catch (error) {
    console.error(`[WHATSAPP] Error enviando WhatsApp:`, error);
    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'whatsapp', 'error', ?, ?)`,
      [cita.id, cita.patientPhone, `Error enviando WhatsApp: ${error}`]
    );
    return false;
  }
};

export const notificarMedicoConfirmacion = async (cita: CitaInfo): Promise<boolean> => {
  const mensaje = `✅ *Confirmación de Cita*\n\n` +
    `El paciente ${cita.patientName} ha confirmado su cita.\n\n` +
    `📅 Fecha: ${cita.date}\n` +
    `🕐 Hora: ${cita.time}\n` +
    `📞 Teléfono: ${cita.patientPhone}\n` +
    `${cita.tipo_cita ? `📍 Tipo: ${cita.tipo_cita}\n` : ''}`;

  try {
    const transporter = getTransporter();

    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.doctorEmail,
      subject: `Confirmación: Paciente ${cita.patientName} confirmó su cita`,
      text: mensaje,
      html: mensaje.replace(/\n/g, '<br>').replace(/\*\*/g, '<strong>').replace(/\*/g, '</strong>'),
    });

    console.log(`[EMAIL] Notificación de confirmación enviada al médico ${cita.doctorEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando al médico:`, error);
    return false;
  }
};

// ============================================================================
// NOTIFICACIONES NUEVAS PARA MEDIFY_MED
// ============================================================================

interface NuevaSolicitudParams {
  id: number;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorName: string;
  doctorEmail: string;
  date: string;
  time: string;
  precio: number;
  motivo?: string;
}

export const notificarNuevaSolicitud = async (cita: NuevaSolicitudParams): Promise<boolean> => {
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .details { background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #059669; }
        .details p { margin: 5px 0; }
        .price { font-size: 24px; font-weight: bold; color: #059669; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🩺 Nueva Solicitud de Cita</h1>
        </div>
        <div class="content">
          <p>Dr/a. <strong>${cita.doctorName}</strong>,</p>
          <p>Has recibido una nueva solicitud de cita médica. Revisa y aprueba o rechaza la solicitud.</p>
          
          <div class="details">
            <p><strong>Paciente:</strong> ${cita.patientName}</p>
            <p><strong>Fecha:</strong> ${cita.date}</p>
            <p><strong>Hora:</strong> ${cita.time}</p>
            <p><strong>Email:</strong> ${cita.patientEmail}</p>
            ${cita.patientPhone ? `<p><strong>Teléfono:</strong> ${cita.patientPhone}</p>` : ''}
            ${cita.motivo ? `<p><strong>Motivo:</strong> ${cita.motivo}</p>` : ''}
          </div>
          
          <p class="price">Valor: $${cita.precio} USD</p>
          
          <p style="margin-top: 20px; font-size: 14px; color: #4a5568;">
            ⚠️ Si no respondes en 5 horas, la cita se aprobará automáticamente.
          </p>
        </div>
        <div class="footer">
          <p>Medify_Med - Tu salud, simplificada</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.doctorEmail,
      subject: `🩺 Nueva Solicitud de Cita - ${cita.patientName} - ${cita.date}`,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, cita.doctorEmail, 'Nueva solicitud de cita - notificación enviada al médico']
    );

    console.log(`[EMAIL] Nueva solicitud notificada al médico ${cita.doctorEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando nueva solicitud:`, error);
    return false;
  }
};

interface CitaAprobadaParams {
  id: number;
  patientName: string;
  patientEmail: string;
  patientPhone?: string;
  doctorName: string;
  date: string;
  time: string;
  origen: 'medico' | 'timeout';
}

export const notificarCitaAprobada = async (cita: CitaAprobadaParams): Promise<boolean> => {
  const origenTexto = cita.origen === 'timeout' ? 'automáticamente (el médico no respondió en 5 horas)' : 'por el médico';
  
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #059669; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .success-icon { font-size: 48px; text-align: center; margin-bottom: 20px; }
        .details { background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #059669; }
        .details p { margin: 5px 0; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>✅ ¡Tu Cita ha sido Confirmada!</h1>
        </div>
        <div class="content">
          <div class="success-icon">✅</div>
          <p>Estimado/a <strong>${cita.patientName}</strong>,</p>
          <p>¡Tu cita médica ha sido <strong>confirmada</strong>!</p>
          ${cita.origen === 'timeout' ? '<p><em>Esta confirmación es automática porque el médico no respondió en 5 horas.</em></p>' : ''}
          
          <div class="details">
            <p><strong>Médico:</strong> ${cita.doctorName}</p>
            <p><strong>Fecha:</strong> ${cita.date}</p>
            <p><strong>Hora:</strong> ${cita.time}</p>
          </div>
          
          <p style="margin-top: 20px;">Por favor arrive puntual a tu cita. Te esperamos.</p>
        </div>
        <div class="footer">
          <p>Medify_Med - Tu salud, simplificada</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.patientEmail,
      subject: `✅ ¡Tu cita con ${cita.doctorName} ha sido confirmada!`,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, cita.patientEmail, 'Confirmación de cita - cita aprobada']
    );

    console.log(`[EMAIL] Cita aprobada notificada al paciente ${cita.patientEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando cita aprobada:`, error);
    return false;
  }
};

interface CitaRechazadaParams {
  id: number;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  date: string;
  time: string;
  causa?: string;
  reembolso: number;
}

export const notificarCitaRechazada = async (cita: CitaRechazadaParams): Promise<boolean> => {
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #dc2626; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .info { background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #dc2626; }
        .info p { margin: 5px 0; }
        .refund { background-color: #ecfdf5; padding: 15px; border-radius: 8px; margin: 15px 0; border: 2px solid #059669; text-align: center; }
        .refund .amount { font-size: 24px; font-weight: bold; color: #059669; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>❌ Cita Cancelada</h1>
        </div>
        <div class="content">
          <p>Estimado/a <strong>${cita.patientName}</strong>,</p>
          <p>Lamentamos informarte que tu cita ha sido <strong>cancelada</strong> por el médico.</p>
          
          <div class="info">
            <p><strong>Médico:</strong> ${cita.doctorName}</p>
            <p><strong>Fecha programada:</strong> ${cita.date} a las ${cita.time}</p>
            ${cita.causa ? `<p><strong>Motivo:</strong> ${cita.causa}</p>` : ''}
          </div>
          
          <div class="refund">
            <p>💰 <strong>Reembolso</strong></p>
            <p class="amount">$${cita.reembolso.toFixed(2)} USD</p>
            <p style="font-size: 12px; color: #666;">Se procesará en los próximos días</p>
          </div>
          
          <p style="margin-top: 20px;">Puedes agendar una nueva cita cuando lo desees.</p>
        </div>
        <div class="footer">
          <p>Medify_Med - Tu salud, simplificada</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.patientEmail,
      subject: `❌ Tu cita con ${cita.doctorName} ha sido cancelada - Reembolso procesado`,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, cita.patientEmail, 'Cita cancelada - reembolso iniciado']
    );

    console.log(`[EMAIL] Cita rechazada notificada al paciente ${cita.patientEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando cita rechazada:`, error);
    return false;
  }
};

interface PropuestaFechaParams {
  id: number;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  fechaPropuesta: string;
  horaPropuesta: string;
  mensaje?: string;
}

export const notificarPropuestaFecha = async (cita: PropuestaFechaParams): Promise<boolean> => {
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .date-box { background-color: white; padding: 20px; border-radius: 8px; margin: 15px 0; text-align: center; border: 2px solid #2563eb; }
        .date-box .date { font-size: 24px; font-weight: bold; color: #2563eb; }
        .date-box .time { font-size: 18px; color: #666; margin-top: 5px; }
        .message { background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📅 Nueva Fecha Propuesta</h1>
        </div>
        <div class="content">
          <p>Estimado/a <strong>${cita.patientName}</strong>,</p>
          <p>El Dr/a. <strong>${cita.doctorName}</strong> ha propuesto una nueva fecha para tu cita:</p>
          
          <div class="date-box">
            <p class="date">📅 ${cita.fechaPropuesta}</p>
            <p class="time">🕐 ${cita.horaPropuesta}</p>
          </div>
          
          ${cita.mensaje ? `<div class="message"><p><strong>Mensaje del médico:</strong></p><p>${cita.mensaje}</p></div>` : ''}
          
          <p style="margin-top: 20px;">Por favor responde en el portal si aceptas o rechazas esta fecha.</p>
        </div>
        <div class="footer">
          <p>Medify_Med - Tu salud, simplificada</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.patientEmail,
      subject: `📅 ${cita.doctorName} ha propuesto una nueva fecha para tu cita`,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, cita.patientEmail, 'Propuesta de fecha alternativa enviada']
    );

    console.log(`[EMAIL] Propuesta de fecha notificada al paciente ${cita.patientEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando propuesta de fecha:`, error);
    return false;
  }
};

interface CancelacionParams {
  id: number;
  patientName: string;
  patientEmail: string;
  doctorName: string;
  date: string;
  time: string;
  por: 'paciente' | 'medico';
  porcentajePenalizacion: number;
  montoReembolsado: number;
}

export const notificarCancelacion = async (cita: CancelacionParams): Promise<boolean> => {
  const emailHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #f59e0b; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background-color: #f7fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .details { background-color: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
        .details p { margin: 5px 0; }
        .penalty { background-color: #fef3c7; padding: 15px; border-radius: 8px; margin: 15px 0; border: 1px solid #f59e0b; }
        .footer { text-align: center; margin-top: 20px; color: #718096; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>📋 Cita Cancelada</h1>
        </div>
        <div class="content">
          <p>La cita ha sido <strong>cancelada</strong>.</p>
          
          <div class="details">
            <p><strong>Médico:</strong> ${cita.doctorName}</p>
            <p><strong>Fecha:</strong> ${cita.date} a las ${cita.time}</p>
            <p><strong>Cancelada por:</strong> ${cita.por === 'paciente' ? 'Paciente' : 'Médico'}</p>
          </div>
          
          ${cita.por === 'paciente' && cita.porcentajePenalizacion > 0 ? `
          <div class="penalty">
            <p>⚠️ <strong>Se aplicó penalización del ${cita.porcentajePenalizacion}%</strong></p>
            <p>Motivo: Cancelación con menos de 24h de anticipación.</p>
            <p>Monto reembolsado: <strong>$${cita.montoReembolsado.toFixed(2)} USD</strong></p>
          </div>
          ` : ''}
          
          ${cita.por === 'medico' || (cita.por === 'paciente' && cita.porcentajePenalizacion === 0) ? `
          <p><strong>Reembolso:</strong> $${cita.montoReembolsado.toFixed(2)} USD</p>
          ` : ''}
        </div>
        <div class="footer">
          <p>Medify_Med - Tu salud, simplificada</p>
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: cita.patientEmail,
      subject: `📋 Tu cita ha sido cancelada`,
      html: emailHtml,
    });

    await pool.query(
      `INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
       VALUES (?, 'email', 'enviado', ?, ?)`,
      [cita.id, cita.patientEmail, `Cancelación por ${cita.por}`]
    );

    console.log(`[EMAIL] Cancelación notificada al paciente ${cita.patientEmail}`);
    return true;
  } catch (error) {
    console.error(`[EMAIL] Error notificando cancelación:`, error);
    return false;
  }
};
