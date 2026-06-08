import { Request, Response } from 'express';
import pool from '../config/db';
import { 
  notificarNuevaSolicitud,
  notificarCitaAprobada,
  notificarCitaRechazada,
  notificarPropuestaFecha,
  notificarCancelacion
} from '../services/notificaciones.service';

const appointmentSelectFields = `
  c.id, 
  c.paciente_id AS "patientId", 
  c.doctor_id AS "doctorId", 
  DATE_FORMAT(c.fecha_hora, '%Y-%m-%d') AS "date", 
  DATE_FORMAT(c.fecha_hora, '%H:%i') AS "time", 
  c.motivo_consulta AS "pathologySummary", 
  c.imagen_data AS "imageData",
  c.imagen_fecha_subida AS "imageUploadedAt",
  c.estado AS "status",
  c.metodo_pago AS "paymentMethod",
  c.tipo_cita AS "appointmentType",
  c.direccion AS "address",
  c.estado_reprogramacion AS "rescheduleStatus",
  c.notas_reprogramacion AS "rescheduleNotes",
  DATE_FORMAT(c.fecha_original, '%Y-%m-%d') AS "originalDate",
  DATE_FORMAT(c.fecha_original, '%H:%i') AS "originalTime",
  c.zona_horaria_paciente AS "patientTimezone",
  d.zona_horaria AS "doctorTimezone",
  p.nombre_completo AS "patientName", 
  p.email AS "patientEmail",
  p.telefono AS "patientPhone",
  d.nombre_completo AS "doctorName",
  d.email AS "doctorEmail",
  ms.precio AS "paymentAmount",
  e.id AS "specialtyId"
`;

const appointmentJoinQuery = `
  FROM citas c
  JOIN pacientes p ON c.paciente_id = p.id
  JOIN doctores d ON c.doctor_id = d.id
  LEFT JOIN medico_servicios ms ON c.doctor_id = ms.doctor_id AND c.tipo_cita = ms.tipo_servicio
  LEFT JOIN especialidades e ON d.especialidad = e.nombre
`;

export const getAllAppointments = async (req: Request, res: Response) => {
  try {
    const query = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} ORDER BY c.fecha_hora DESC`;
    const [rows]: any = await pool.query(query);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error obteniendo citas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const createAppointment = async (req: Request, res: Response) => {
  const { patientId, doctorId, date, time, pathologySummary, paymentMethod, appointmentType, address, imageData, zonaHorariaPaciente } = req.body;

  if ((appointmentType === 'domicilio' || appointmentType === 'ecografia') && (!address || address.trim() === '')) {
    return res.status(400).json({ message: 'La dirección es requerida para citas a domicilio y ecografías.' });
  }

  // Verificar que el paciente exista y esté activo
  const [patientCheck]: any = await pool.query('SELECT activo FROM pacientes WHERE id = ?', [patientId]);
  if (patientCheck.length === 0) {
    return res.status(404).json({ message: 'Paciente no encontrado.' });
  }
  if (patientCheck[0].activo === 0) {
    return res.status(400).json({ message: 'El paciente no está activo para agendar citas.' });
  }

  // Verificar que el médico esté activo
  const [doctorCheck]: any = await pool.query('SELECT activo FROM doctores WHERE id = ?', [doctorId]);
  if (doctorCheck.length === 0) {
    return res.status(404).json({ message: 'Médico no encontrado.' });
  }
  if (doctorCheck[0].activo === 0) {
    return res.status(400).json({ message: 'El médico no está disponible para agendar citas.' });
  }
  
  try {
    const timestamp = `${date} ${time}`;
    const imagenFechaSubida = imageData ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null;

    const checkQuery = 'SELECT id FROM citas WHERE doctor_id = ? AND fecha_hora = ? AND estado = "confirmada"';
    const [existing]: any = await pool.query(checkQuery, [doctorId, timestamp]);
    
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Lo sentimos, este horario ya ha sido reservado por otro paciente.' });
    }

    const zonaPaciente = zonaHorariaPaciente || Intl.DateTimeFormat().resolvedOptions().timeZone;

    const query = `
      INSERT INTO citas (paciente_id, doctor_id, fecha_hora, motivo_consulta, imagen_data, imagen_fecha_subida, metodo_pago, tipo_cita, direccion, estado_reprogramacion, zona_horaria_paciente)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'solicitada', ?)
    `;
    const values = [patientId, doctorId, timestamp, pathologySummary, imageData || null, imagenFechaSubida, paymentMethod, appointmentType || 'online', address || null, zonaPaciente];
    const [result]: any = await pool.query(query, values);
    
    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [newRows]: any = await pool.query(selectQuery, [result.insertId]);
    res.status(201).json(newRows[0]);
  } catch (error: any) {
    console.error('Error creando cita:', error);
    const errorMessage = error?.message || error?.code || 'Error al agendar la cita';
    res.status(500).json({ message: errorMessage });
  }
};

export const requestReschedule = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { mensaje } = req.body;

  if (!mensaje || mensaje.trim() === '') {
    return res.status(400).json({ message: 'El mensaje es requerido para solicitar el cambio.' });
  }

  try {
    const [rows]: any = await pool.query(`SELECT * FROM citas WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];
    if (appointment.estado !== 'confirmada') {
      return res.status(400).json({ message: 'Solo se pueden reprogramar citas confirmadas.' });
    }

    await pool.query(`
      UPDATE citas 
      SET estado_reprogramacion = 'solicitada',
          notas_reprogramacion = ?,
          fecha_original = fecha_hora
      WHERE id = ?
    `, [mensaje, id]);

    await pool.query(`
      INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
      VALUES (?, 'email', 'enviado', ?, ?)
    `, [id, appointment.patientEmail, 
      `Solicitud de cambio de cita: ${mensaje}\n\nSu cita actual es para el ${appointment.fecha_hora}.\nPor favor responda a este email si acepta el cambio o contacte directamente con el consultorio.`]);

    res.status(200).json({ message: 'Solicitud de reprogramación enviada al paciente.' });
  } catch (error) {
    console.error('Error solicitando reprogramación:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const markRescheduleAccepted = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const [rows]: any = await pool.query(`SELECT * FROM citas WHERE id = ?`, [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];
    
    // Si la cita está pendiente (nueva cita), se confirma
    if (appointment.estado === 'pendiente_aprobacion' && appointment.estado_reprogramacion === 'solicitada') {
      await pool.query(`
        UPDATE citas SET estado = 'confirmada', estado_reprogramacion = 'aceptada' WHERE id = ?
      `, [id]);
      return res.status(200).json({ message: 'Cita aceptada exitosamente.' });
    }
    
    // Si ya estaba aceptada, es una reprogramación
    if (appointment.estado_reprogramacion === 'solicitada') {
      await pool.query(`
        UPDATE citas SET estado_reprogramacion = 'aceptada' WHERE id = ?
      `, [id]);
      return res.status(200).json({ message: 'Reprogramación aceptada. Ahora puede reprogramar la cita.' });
    }
    
    return res.status(400).json({ message: 'La cita ya está confirmada.' });
  } catch (error) {
    console.error('Error marcando reprogramación como aceptada:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const rescheduleAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nuevaFecha, nuevaHora } = req.body;

  console.log('Reprogramando cita:', id, nuevaFecha, nuevaHora);

  if (!nuevaFecha || !nuevaHora) {
    return res.status(400).json({ message: 'La nueva fecha y hora son requeridas.' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.nombre_completo AS patientName, 
             d.email AS doctorEmail, d.nombre_completo AS doctorName
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];
    console.log('Cita encontrada - estado:', appointment.estado, 'estado_reprogramacion:', appointment.estado_reprogramacion);

    // Verificar que la cita existe y está confirmada o pendiente
    if (appointment.estado !== 'confirmada' && appointment.estado !== 'pendiente') {
      return res.status(400).json({ message: 'La cita no está en un estado válido para reprogramar.' });
    }

    // Si la cita ya está confirmada, se puede reprogramar directamente
    // No es necesario que tenga estado_reprogramacion = 'aceptada'
    if (appointment.estado === 'confirmada') {
      // Continuar con la reprogramación
    } else if (appointment.estado_reprogramacion !== 'aceptada') {
      return res.status(400).json({ message: 'La cita debe tener la solicitud de cambio aceptada primero.' });
    }

    const nuevaFechaHora = `${nuevaFecha} ${nuevaHora}`;

    const [existing]: any = await pool.query(`
      SELECT id FROM citas WHERE doctor_id = ? AND fecha_hora = ? AND estado = 'confirmada' AND id != ?
    `, [appointment.doctor_id, nuevaFechaHora, id]);

    if (existing.length > 0) {
      return res.status(409).json({ message: 'El nuevo horario ya está reservado.' });
    }

    const fechaOriginal = appointment.fecha_original || appointment.fecha_hora;

    await pool.query(`
      UPDATE citas 
      SET fecha_hora = ?,
          estado_reprogramacion = 'ninguna',
          notas_reprogramacion = NULL,
          fecha_original = NULL
      WHERE id = ?
    `, [nuevaFechaHora, id]);

    let fechaOriginalFormateada = "No disponible";
    let nuevaFechaFormateada = "No disponible";
    
    try {
      fechaOriginalFormateada = new Date(fechaOriginal).toLocaleString('es-ES', { 
        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
      });
      nuevaFechaFormateada = new Date(nuevaFechaHora).toLocaleString('es-ES', { 
        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
      });
    } catch (e) {
      console.error('Error formateando fechas:', e);
    }

    const mensajePaciente = `Su cita ha sido reprogramada exitosamente.

Fecha anterior: ${fechaOriginalFormateada}
Nueva fecha: ${nuevaFechaFormateada}

Medico: ${appointment.doctorName}
Si tiene alguna duda, por favor contacte al consultorio.

Gracias por su confianza en Dra. Ossa.`;

    const mensajeDoctor = `La cita ha sido reprogramada.

Paciente: ${appointment.patientName}
Fecha anterior: ${fechaOriginalFormateada}
Nueva fecha: ${nuevaFechaFormateada}`;

    await pool.query(`
      INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
      VALUES (?, 'email', 'enviado', ?, ?)
    `, [id, appointment.patientEmail, mensajePaciente]);

    await pool.query(`
      INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
      VALUES (?, 'email', 'enviado', ?, ?)
    `, [id, appointment.doctorEmail, mensajeDoctor]);

    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [updatedRows]: any = await pool.query(selectQuery, [id]);

    res.status(200).json({ 
      message: 'Cita reprogramada exitosamente. Paciente y médico han sido notificados.',
      appointment: updatedRows[0]
    });
  } catch (error: any) {
    console.error('Error reprogramando cita:', error);
    const errorMessage = error?.message || error?.code || 'Error desconocido';
    res.status(500).json({ message: 'Error interno del servidor: ' + errorMessage });
  }
};

// Aprobar cita por el médico
export const approveAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { doctorId } = req.body;

  if (!doctorId) {
    return res.status(400).json({ message: 'ID de médico requerido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];

    if (appointment.doctor_id !== parseInt(doctorId)) {
      return res.status(403).json({ message: 'No tienes permiso para aprobar esta cita.' });
    }

    if (appointment.estado !== 'pendiente_aprobacion' && appointment.estado !== 'pendiente') {
      return res.status(400).json({ message: 'Esta cita no puede ser aprobada en su estado actual.' });
    }

    await pool.query(`
      UPDATE citas SET estado = 'confirmada', estado_reprogramacion = 'aceptada' WHERE id = ?
    `, [id]);

    notificarCitaAprobada({
      id: appointment.id,
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      patientPhone: appointment.patientPhone,
      doctorName: appointment.doctorName,
      date: new Date(appointment.fecha_hora).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
      time: new Date(appointment.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      origen: 'medico'
    });

    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [updatedRows]: any = await pool.query(selectQuery, [id]);

    res.status(200).json({ 
      message: 'Cita aprobada exitosamente.',
      appointment: updatedRows[0]
    });
  } catch (error) {
    console.error('Error approving appointment:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Rechazar cita por el médico
export const rejectAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { doctorId, causa_rechazo } = req.body;

  if (!doctorId) {
    return res.status(400).json({ message: 'ID de médico requerido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];

    if (appointment.doctor_id !== parseInt(doctorId)) {
      return res.status(403).json({ message: 'No tienes permiso para rechazar esta cita.' });
    }

    if (appointment.estado !== 'pendiente_aprobacion') {
      return res.status(400).json({ message: 'Esta cita no puede ser rechazada en su estado actual.' });
    }

    await pool.query(`
      UPDATE citas SET estado = 'rechazada' WHERE id = ?
    `, [id]);

    await pool.query(`
      INSERT INTO reembolsos (cita_id, monto_original, monto_reembolsado, porcentaje_penalizacion, causa, estado)
      VALUES (?, ?, ?, 0, 'medico_rechaza', 'pendiente')
    `, [id, appointment.paymentAmount || 0]);

    notificarCitaRechazada({
      id: appointment.id,
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      doctorName: appointment.doctorName,
      date: new Date(appointment.fecha_hora).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
      time: new Date(appointment.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      causa: causa_rechazo,
      reembolso: appointment.paymentAmount || 0
    });

    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [updatedRows]: any = await pool.query(selectQuery, [id]);

    res.status(200).json({ 
      message: 'Cita rechazada. Reembolso iniciado.',
      appointment: updatedRows[0]
    });
  } catch (error) {
    console.error('Error rejecting appointment:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Proponer fecha alternativa
export const proposeDate = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { doctorId, fecha_propuesta, mensaje } = req.body;

  if (!doctorId || !fecha_propuesta) {
    return res.status(400).json({ message: 'ID de médico y fecha propuesta son requeridos' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];

    if (appointment.doctor_id !== parseInt(doctorId)) {
      return res.status(403).json({ message: 'No tienes permiso para modificar esta cita.' });
    }

    if (appointment.estado !== 'pendiente_aprobacion') {
      return res.status(400).json({ message: 'Esta cita no puede ser modificada en su estado actual.' });
    }

    await pool.query(`
      INSERT INTO propuestas_fecha (cita_id, fecha_propuesta, propuesta_por, mensaje)
      VALUES (?, ?, 'medico', ?)
    `, [id, fecha_propuesta, mensaje || 'El médico propone esta nueva fecha para tu cita.']);

    const fechaParts = fecha_propuesta.split(' ');
    const fechaDate = new Date(fecha_propuesta);
    
    notificarPropuestaFecha({
      id: appointment.id,
      patientName: appointment.patientName,
      patientEmail: appointment.patientEmail,
      doctorName: appointment.doctorName,
      fechaPropuesta: fechaDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
      horaPropuesta: fechaDate.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      mensaje: mensaje
    });

    res.status(200).json({ 
      message: 'Fecha propuesta enviada al paciente.',
      fecha_propuesta
    });
  } catch (error) {
    console.error('Error proposing date:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Auto-aprobar citas por timeout (5 horas)
export const autoApproveTimeout = async (req: Request, res: Response) => {
  try {
    const [pendingAppointments]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName, d.email AS doctorEmail
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.estado = 'pendiente_aprobacion'
      AND c.created_at < DATE_SUB(NOW(), INTERVAL 5 HOUR)
    `);

    if (pendingAppointments.length === 0) {
      return res.status(200).json({ message: 'No hay citas para auto-aprobar', count: 0 });
    }

    const approvedIds: number[] = [];

    for (const appointment of pendingAppointments) {
      await pool.query(`
        UPDATE citas 
        SET estado = 'confirmada', 
            timeout_5h_at = NOW(),
            estado_reprogramacion = 'auto_aprobada'
        WHERE id = ?
      `, [appointment.id]);

      notificarCitaAprobada({
        id: appointment.id,
        patientName: appointment.patientName,
        patientEmail: appointment.patientEmail,
        patientPhone: appointment.patientPhone,
        doctorName: appointment.doctorName,
        date: new Date(appointment.fecha_hora).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
        time: new Date(appointment.fecha_hora).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
        origen: 'timeout'
      });

      approvedIds.push(appointment.id);
    }

    res.status(200).json({ 
      message: `${approvedIds.length} citas auto-aprobadas por timeout`,
      count: approvedIds.length,
      ids: approvedIds
    });
  } catch (error) {
    console.error('Error auto-approving appointments:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Obtener citas pendientes de aprobación para un médico
export const getPendingAppointmentsByDoctor = async (req: Request, res: Response) => {
  const { doctorId } = req.params;

  if (!doctorId) {
    return res.status(400).json({ message: 'ID de médico requerido' });
  }

  try {
    const query = `
      SELECT ${appointmentSelectFields} ${appointmentJoinQuery}
      WHERE c.doctor_id = ? AND (c.estado = 'pendiente_aprobacion' OR c.estado = 'pendiente')
      ORDER BY c.created_at ASC
    `;
    const [rows]: any = await pool.query(query, [doctorId]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error getting pending appointments:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Cancelar cita por el paciente (con penalización si ≤24h)
export const cancelAppointment = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { patientId } = req.body;

  if (!patientId) {
    return res.status(400).json({ message: 'ID de paciente requerido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName, d.email AS doctorEmail
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];

    if (appointment.paciente_id !== parseInt(patientId)) {
      return res.status(403).json({ message: 'No tienes permiso para cancelar esta cita.' });
    }

    if (!['pendiente_aprobacion', 'confirmada'].includes(appointment.estado)) {
      return res.status(400).json({ message: 'Esta cita no puede ser cancelada en su estado actual.' });
    }

    const fechaHora = new Date(appointment.fecha_hora);
    const ahora = new Date();
    const horasRestantes = (fechaHora.getTime() - ahora.getTime()) / (1000 * 60 * 60);

    let porcentajePenalizacion = 0;
    let causa = 'paciente_cancela';

    if (horasRestantes < 24) {
      porcentajePenalizacion = 15;
    }

    const montoOriginal = appointment.paymentAmount || 0;
    const montoReembolsado = montoOriginal * (100 - porcentajePenalizacion) / 100;

    await pool.query(`
      UPDATE citas SET estado = 'cancelada_paciente' WHERE id = ?
    `, [id]);

    await pool.query(`
      INSERT INTO reembolsos (cita_id, monto_original, monto_reembolsado, porcentaje_penalizacion, causa, estado)
      VALUES (?, ?, ?, ?, ?, 'pendiente')
    `, [id, montoOriginal, montoReembolsado, porcentajePenalizacion, causa]);

    await pool.query(`
      INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
      VALUES (?, 'email', 'pendiente', ?, ?)
    `, [id, appointment.doctorEmail,
      `El paciente ${appointment.patientName} ha cancelado su cita.\n\nFecha: ${appointment.fecha_hora}\n\nMonto a reembolsar: $${montoReembolsado.toFixed(2)} (penalización: ${porcentajePenalizacion}%)`]);

    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [updatedRows]: any = await pool.query(selectQuery, [id]);

    res.status(200).json({ 
      message: porcentajePenalizacion > 0 
        ? `Cita cancelada. Se aplicará una penalización del 15%. Reembolso: $${montoReembolsado.toFixed(2)}`
        : 'Cita cancelada. Reembolso completo procesado.',
      monto_reembolsado: montoReembolsado,
      porcentaje_penalizacion: porcentajePenalizacion,
      appointment: updatedRows[0]
    });
  } catch (error) {
    console.error('Error canceling appointment:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Cancelar cita por el médico (reembolso 100%)
export const cancelByDoctor = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { doctorId } = req.body;

  if (!doctorId) {
    return res.status(400).json({ message: 'ID de médico requerido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT c.*, p.email AS patientEmail, p.telefono AS patientPhone, p.nombre_completo AS patientName,
             d.nombre_completo AS doctorName, d.email AS doctorEmail
      FROM citas c
      JOIN pacientes p ON c.paciente_id = p.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada.' });
    }

    const appointment = rows[0];

    if (appointment.doctor_id !== parseInt(doctorId)) {
      return res.status(403).json({ message: 'No tienes permiso para cancelar esta cita.' });
    }

    if (!['pendiente_aprobacion', 'confirmada'].includes(appointment.estado)) {
      return res.status(400).json({ message: 'Esta cita no puede ser cancelada en su estado actual.' });
    }

    const montoOriginal = appointment.paymentAmount || 0;

    await pool.query(`
      UPDATE citas SET estado = 'cancelada_medico' WHERE id = ?
    `, [id]);

    await pool.query(`
      INSERT INTO reembolsos (cita_id, monto_original, monto_reembolsado, porcentaje_penalizacion, causa, estado)
      VALUES (?, ?, ?, 0, 'medico_cancela', 'pendiente')
    `, [id, montoOriginal, montoOriginal]);

    await pool.query(`
      INSERT INTO logs_notificaciones (cita_id, tipo, estado, destinatario, mensaje)
      VALUES (?, 'email', 'pendiente', ?, ?)
    `, [id, appointment.patientEmail,
      `Tu cita ha sido cancelada por el médico.\n\nMédico: ${appointment.doctorName}\nFecha: ${appointment.fecha_hora}\n\nSe realizará el reembolso completo de tu pago.`]);

    const selectQuery = `SELECT ${appointmentSelectFields} ${appointmentJoinQuery} WHERE c.id = ?`;
    const [updatedRows]: any = await pool.query(selectQuery, [id]);

    res.status(200).json({ 
      message: 'Cita cancelada. Reembolso completo iniciado.',
      appointment: updatedRows[0]
    });
  } catch (error) {
    console.error('Error canceling by doctor:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Obtener propuestas de fecha para una cita
export const getAppointmentProposals = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const [rows]: any = await pool.query(`
      SELECT * FROM propuestas_fecha WHERE cita_id = ? ORDER BY created_at DESC
    `, [id]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error getting proposals:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Responder a propuesta de fecha (paciente acepta/rechaza)
export const respondToProposal = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { proposalId, accept } = req.body;

  if (!proposalId || accept === undefined) {
    return res.status(400).json({ message: 'ID de propuesta y respuesta son requeridos' });
  }

  try {
    const [proposal]: any = await pool.query(`
      SELECT * FROM propuestas_fecha WHERE id = ? AND cita_id = ?
    `, [proposalId, id]);

    if (proposal.length === 0) {
      return res.status(404).json({ message: 'Propuesta no encontrada.' });
    }

    const newStatus = accept ? 'aceptada' : 'rechazada';

    await pool.query(`
      UPDATE propuestas_fecha SET estado = ?, respondida_en = NOW() WHERE id = ?
    `, [newStatus, proposalId]);

    if (accept) {
      await pool.query(`
        UPDATE citas SET 
          fecha_hora = ?,
          estado = 'confirmada',
          estado_reprogramacion = 'aceptada'
        WHERE id = ?
      `, [proposal[0].fecha_propuesta, id]);
    }

    res.status(200).json({ 
      message: accept ? 'Fecha aceptada. Tu cita ha sido confirmada.' : 'Fecha rechazada.'
    });
  } catch (error) {
    console.error('Error responding to proposal:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

// Obtener propuestas pendientes para un paciente
export const getPendingProposalsForPatient = async (req: Request, res: Response) => {
  const { patientId } = req.params;

  if (!patientId) {
    return res.status(400).json({ message: 'ID de paciente requerido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT pf.*, c.fecha_hora as fecha_original, c.estado as cita_estado,
             d.nombre_completo AS doctorName
      FROM propuestas_fecha pf
      JOIN citas c ON pf.cita_id = c.id
      JOIN doctores d ON c.doctor_id = d.id
      WHERE c.paciente_id = ?
      AND pf.estado = 'pendiente'
      AND c.estado = 'pendiente_aprobacion'
      ORDER BY pf.creado_en DESC
    `, [patientId]);

    const formattedProposals = rows.map((p: any) => {
      // Manejo seguro de fechas para evitar errores de formato
      let fechaPropuestaFormatted = '';
      let horaPropuestaFormatted = '';
      
      if (p.fecha_propuesta) {
        try {
          const fecha = new Date(p.fecha_propuesta);
          fechaPropuestaFormatted = fecha.toLocaleDateString('es-ES', { 
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' 
          });
          horaPropuestaFormatted = fecha.toLocaleTimeString('es-ES', { 
            hour: '2-digit', minute: '2-digit' 
          });
        } catch (dateError) {
          // Si falla el formateo de locale, usar formato básico
          console.warn('Error formateando fecha para propuesta:', p.fecha_propuesta, dateError);
          fechaPropuestaFormatted = p.fecha_propuesta.toString();
          horaPropuestaFormatted = '';
        }
      }

      return {
        id: p.id,
        citaId: p.cita_id,
        doctorName: p.doctorName || '',
        fechaPropuesta: fechaPropuestaFormatted,
        horaPropuesta: horaPropuestaFormatted,
        mensaje: p.mensaje || '',
        estado: p.estado || 'pendiente'
      };
    });

    res.status(200).json(formattedProposals);
  } catch (error) {
    console.error('Error getting pending proposals:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};
