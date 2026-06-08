import { Request, Response } from 'express';
import pool from '../config/db';
import bcrypt from 'bcryptjs';
import { generatePatientToken } from '../middleware/auth.middleware';

export const patientLogin = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT id, nombre_completo, email, telefono, fecha_nacimiento, 
             documento_identidad, sexo, estado_civil, direccion, 
             pais, contacto_emergencia, password_hash, activo
      FROM pacientes WHERE email = ?
    `, [email]);

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const patient = rows[0];
    
    if (patient.activo === 0) {
      return res.status(401).json({ message: 'Esta cuenta ha sido desactivada.' });
    }
    
    if (!patient.password_hash) {
      return res.status(401).json({ message: 'Esta cuenta no tiene contraseña configurada. Por favor contacte al administrador.' });
    }

    const isValidPassword = await bcrypt.compare(password, patient.password_hash);
    
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = generatePatientToken(patient.id);

    const { password_hash, ...patientWithoutPassword } = patient;
    res.status(200).json({ ...patientWithoutPassword, token });
  } catch (error) {
    console.error('Error en login de paciente:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const setPatientPassword = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son requeridos' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    
    await pool.query(`
      UPDATE pacientes SET password_hash = ? WHERE email = ?
    `, [passwordHash, email]);

    res.status(200).json({ message: 'Contraseña configurada exitosamente' });
  } catch (error) {
    console.error('Error configurando contraseña:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const requestPasswordReset = async (req: Request, res: Response) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'El email es requerido' });
  }

  try {
    const [patients]: any = await pool.query('SELECT id FROM pacientes WHERE email = ?', [email]);
    
    if (patients.length === 0) {
      return res.status(200).json({ message: 'Si el email existe, recibirás un código de recuperación.' });
    }

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    const expiracion = new Date(Date.now() + 30 * 60 * 1000);

    await pool.query(`
      INSERT INTO password_resets (email, codigo, expiracion) VALUES (?, ?, ?)
    `, [email, codigo, expiracion]);

    // NO loguear el código - es información sensible
    console.log(`Código de recuperación solicitado para: ${email}`);

    res.status(200).json({ message: 'Si el email está registrado, recibirás un código de recuperación.' });
  } catch (error) {
    console.error('Error solicitando recuperación:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  const { email, codigo, nuevaPassword } = req.body;

  if (!email || !codigo || !nuevaPassword) {
    return res.status(400).json({ message: 'Email, código y nueva contraseña son requeridos' });
  }

  try {
    const [resets]: any = await pool.query(`
      SELECT * FROM password_resets 
      WHERE email = ? AND codigo = ? AND usado = 0 AND expiracion > NOW()
      ORDER BY creado_en DESC LIMIT 1
    `, [email, codigo]);

    if (resets.length === 0) {
      return res.status(400).json({ message: 'Código inválido o expirado' });
    }

    const passwordHash = await bcrypt.hash(nuevaPassword, 10);
    
    await pool.query('UPDATE pacientes SET password_hash = ? WHERE email = ?', [passwordHash, email]);
    await pool.query('UPDATE password_resets SET usado = 1 WHERE id = ?', [resets[0].id]);

    res.status(200).json({ message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error restableciendo contraseña:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getPatientAppointments = async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId);

  if (isNaN(patientId) || patientId <= 0) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  try {
    const query = `
      SELECT 
        c.id, 
        c.paciente_id AS "patientId", 
        c.doctor_id AS "doctorId", 
        DATE_FORMAT(c.fecha_hora, '%Y-%m-%d') AS "date", 
        DATE_FORMAT(c.fecha_hora, '%H:%i') AS "time", 
        c.motivo_consulta AS "pathologySummary", 
        c.estado AS "status",
        c.metodo_pago AS "paymentMethod",
        c.tipo_cita AS "appointmentType",
        c.direccion AS "address",
        c.imagen_data AS "imageData",
        c.imagen_fecha_subida AS "imageUploadedAt",
        c.estado_reprogramacion AS "rescheduleStatus",
        c.notas_reprogramacion AS "rescheduleNotes",
        DATE_FORMAT(c.fecha_original, '%Y-%m-%d') AS "originalDate",
        DATE_FORMAT(c.fecha_original, '%H:%i') AS "originalTime",
        d.nombre_completo AS "doctorName",
        d.especialidad AS "doctorSpecialty"
      FROM citas c
      LEFT JOIN doctores d ON c.doctor_id = d.id
      WHERE c.paciente_id = ?
      ORDER BY c.fecha_hora DESC
    `;
    const [rows]: any = await pool.query(query, [patientId]);
    res.status(200).json(rows);
  } catch (error: any) {
    console.error('Error obteniendo citas del paciente:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      res.status(200).json([]);
    } else {
      res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
  }
};

export const getPatientAppointmentsWithHistory = async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId);

  if (isNaN(patientId) || patientId <= 0) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  try {
    const query = `
      SELECT 
        c.id, 
        c.paciente_id AS "patientId", 
        c.doctor_id AS "doctorId", 
        DATE_FORMAT(c.fecha_hora, '%Y-%m-%d') AS "date", 
        DATE_FORMAT(c.fecha_hora, '%H:%i') AS "time", 
        c.motivo_consulta AS "pathologySummary", 
        c.estado AS "status",
        c.metodo_pago AS "paymentMethod",
        c.tipo_cita AS "appointmentType",
        c.direccion AS "address",
        c.imagen_data AS "imageData",
        c.imagen_fecha_subida AS "imageUploadedAt",
        c.estado_reprogramacion AS "rescheduleStatus",
        c.notas_reprogramacion AS "rescheduleNotes",
        DATE_FORMAT(c.fecha_original, '%Y-%m-%d') AS "originalDate",
        DATE_FORMAT(c.fecha_original, '%H:%i') AS "originalTime",
        hc.id AS "historyId",
        hc.razon_consulta AS "historyReason",
        hc.tiempo_evolucion AS "historyEvolution",
        hc.sintomas_principales AS "historySymptoms",
        hc.antecedentes_patologicos AS "historyPathological",
        hc.antecedentes_familiares AS "historyFamily",
        hc.medicamentos_actuales AS "historyCurrentMeds",
        hc.dosis AS "historyDose",
        hc.frecuencia AS "historyFrequency",
        hc.automedicacion AS "historySelfMedication",
        hc.pa_sistolica AS "historyPaSystolic",
        hc.pa_diastolica AS "historyPaDiastolic",
        hc.frecuencia_cardiaca AS "historyHeartRate",
        hc.temperatura AS "historyTemperature",
        hc.saturacion_o2 AS "historyO2Saturation",
        hc.hallazgos_relevantes AS "historyFindings",
        hc.diagnostico_presuntivo AS "historyDiagnosis",
        hc.diagnostico_diferencial AS "historyDifferential",
        hc.estudios_solicitados AS "historyStudies",
        hc.tratamiento_indicado AS "historyTreatment",
        hc.medicacion_recetada AS "historyPrescribed",
        hc.recomendaciones AS "historyRecommendations",
        hc.seguimiento AS "historyFollowUp",
        DATE_FORMAT(hc.creado_en, '%Y-%m-%d') AS "historyDate",
        d.nombre_completo AS "doctorName",
        d.especialidad AS "doctorSpecialty"
      FROM citas c
      INNER JOIN historias_clinicas hc ON c.id = hc.cita_id
      LEFT JOIN doctores d ON c.doctor_id = d.id
      WHERE c.paciente_id = ?
      ORDER BY c.fecha_hora DESC
    `;
    const [rows]: any = await pool.query(query, [patientId]);
    res.status(200).json(rows);
  } catch (error: any) {
    console.error('Error obteniendo citas con historia clínica:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      res.status(200).json([]);
    } else {
      res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
  }
};

export const getPatientMedicalHistory = async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId);

  if (isNaN(patientId)) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT 
        hc.id,
        hc.cita_id AS "appointmentId",
        hc.razon_consulta AS "reason",
        hc.tiempo_evolucion AS "evolution",
        hc.sintomas_principales AS "symptoms",
        hc.diagnostico_presuntivo AS "diagnosis",
        hc.tratamiento_indicado AS "treatment",
        hc.medicacion_recetada AS "prescribedMeds",
        hc.recomendaciones AS "recommendations",
        hc.seguimiento AS "followUp",
        hc.pa_sistolica,
        hc.pa_diastolica,
        hc.frecuencia_cardiaca,
        hc.temperatura,
        hc.saturacion_o2,
        hc.creado_en AS "createdAt",
        d.nombre_completo AS "doctorName",
        d.especialidad AS "doctorSpecialty",
        DATE_FORMAT(c.fecha_hora, '%Y-%m-%d') AS "appointmentDate"
      FROM historias_clinicas hc
      LEFT JOIN doctores d ON hc.doctor_id = d.id
      LEFT JOIN citas c ON hc.cita_id = c.id
      WHERE hc.paciente_id = ?
      ORDER BY hc.creado_en DESC
    `, [patientId]);

    // Format the data for the frontend
    const historyData = rows.map((row: any) => ({
      ...row,
      vitalSigns: {
        bloodPressure: row.pa_sistolica && row.pa_diastolica ? `${row.pa_sistolica}/${row.pa_diastolica}` : null,
        heartRate: row.frecuencia_cardiaca,
        temperature: row.temperatura,
        oxygenSaturation: row.saturacion_o2
      }
    }));

    res.status(200).json(historyData);
  } catch (error: any) {
    console.error('Error obteniendo historia clínica:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      res.status(200).json([]);
    } else {
      res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
  }
};

export const getPatientImages = async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId);

  if (isNaN(patientId) || patientId <= 0) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  try {
    const [rows]: any = await pool.query(`
      SELECT id, paciente_id, cita_id, tipo, descripcion, imagen_data, creado_en
      FROM paciente_imagenes 
      WHERE paciente_id = ?
      ORDER BY creado_en DESC
    `, [patientId]);
    res.status(200).json(rows);
  } catch (error: any) {
    console.error('Error obteniendo imágenes del paciente:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      res.status(200).json([]);
    } else {
      res.status(500).json({ message: 'Error interno del servidor: ' + error.message });
    }
  }
};

export const uploadPatientImage = async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId);

  if (isNaN(patientId) || patientId <= 0) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  const { tipo, descripcion, imagen_data, cita_id } = req.body;

  console.log('Upload request:', { patientId, tieneImagen: !!imagen_data });

  if (!imagen_data) {
    return res.status(400).json({ message: 'La imagen es requerida' });
  }

  try {
    const [historias]: any = await pool.query(
      'SELECT id FROM historias_clinicas WHERE paciente_id = ? ORDER BY id ASC LIMIT 1',
      [patientId]
    );
    
    const historiaClinicaId = historias.length > 0 ? historias[0].id : null;

    const query = `
      INSERT INTO paciente_imagenes (paciente_id, cita_id, historia_clinica_id, tipo, descripcion, imagen_data)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result]: any = await pool.query(query, [
      patientId, 
      cita_id || null,
      historiaClinicaId,
      tipo || 'historial', 
      descripcion || '', 
      imagen_data
    ]);

    console.log('Imagen insertada con ID:', result.insertId, 'Historia ID:', historiaClinicaId);

    res.status(201).json({ 
      id: result.insertId, 
      message: 'Imagen subida exitosamente' 
    });
  } catch (error: any) {
    console.error('Error subiendo imagen:', error);
    res.status(500).json({ message: 'Error al subir la imagen: ' + error.message });
  }
};

export const getAllPatients = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query(`
      SELECT 
        id, 
        nombre_completo AS "fullName", 
        fecha_nacimiento AS "birthDate", 
        email, 
        telefono AS "phone", 
        COALESCE(documento_identidad, '') AS "documentId",
        COALESCE(sexo, '') AS "sexo",
        COALESCE(estado_civil, '') AS "estadoCivil",
        COALESCE(direccion, '') AS "direccion",
        COALESCE(pais, '') AS "pais",
        COALESCE(contacto_emergencia, '') AS "contactoEmergencia",
        activo,
        creado_en AS "createdAt"
      FROM pacientes 
      ORDER BY creado_en DESC
    `);
    console.log('Raw database rows:', JSON.stringify(rows.slice(0, 3)));
    console.log('First row keys:', Object.keys(rows[0] || {}));
    
    // Explicitly map to ensure activo field is included
    const mappedRows = rows.map((row: any) => ({
      id: row.id,
      nombre_completo: row.fullName,
      email: row.email,
      telefono: row.phone,
      fecha_nacimiento: row.birthDate,
      documento_identidad: row.documentId,
      sexo: row.sexo,
      estado_civil: row.estadoCivil,
      direccion: row.direccion,
      pais: row.pais,
      contacto_emergencia: row.contactoEmergencia,
      activo: row.activo,
      creado_en: row.createdAt
    }));
    
    console.log('Mapped rows with activo:', JSON.stringify(mappedRows.slice(0, 3)));
    res.status(200).json(mappedRows);
  } catch (error) {
    console.error('Error obteniendo pacientes:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const upsertPatient = async (req: Request, res: Response) => {
  const { 
    fullName, name, birthDate, email, phone, 
    documentId, document, docType, country, sexo, estadoCivil, direccion, contactoEmergencia,
    password, consentimiento
  } = req.body;
  
  const patientName = fullName || name;
  const patientDocument = documentId || document;
  
  if (!email) {
    res.status(400).json({ message: 'El correo electrónico es requerido' });
    return;
  }
  
  const connection = await pool.getConnection();
  
  try {
    // Verificar si ya existe paciente con ese email
    const [existingEmail]: any = await connection.query(
      'SELECT id FROM pacientes WHERE email = ?',
      [email]
    );
    
    if (existingEmail.length > 0) {
      res.status(400).json({ message: 'Ya existe un paciente registrado con este correo electrónico' });
      return;
    }
    
    // Verificar si ya existe paciente con ese documento (si se proporcionó)
    if (patientDocument) {
      const [existingDoc]: any = await connection.query(
        'SELECT id FROM pacientes WHERE documento_identidad = ?',
        [patientDocument]
      );
      
      if (existingDoc.length > 0) {
        res.status(400).json({ message: 'Ya existe un paciente registrado con este número de documento' });
        return;
      }
    }
    
    let passwordHash = null;
    if (password) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const query = `
      INSERT INTO pacientes (
        nombre_completo, fecha_nacimiento, email, telefono, 
        documento_identidad, tipo_documento, sexo, estado_civil, direccion, pais, contacto_emergencia, password_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const values = [
      patientName, birthDate, email, phone, 
      patientDocument || null, docType || null, sexo || null, estadoCivil || null, direccion || null, country || null, contactoEmergencia || null,
      passwordHash
    ];
    await connection.query(query, values);
    
    const [rows]: any = await connection.query(`
      SELECT 
        id, 
        nombre_completo, 
        email, 
        telefono, 
        fecha_nacimiento, 
        COALESCE(documento_identidad, '') AS documento_identidad,
        COALESCE(sexo, '') AS sexo,
        COALESCE(estado_civil, '') AS estado_civil,
        COALESCE(direccion, '') AS direccion,
        COALESCE(pais, '') AS pais,
        COALESCE(contacto_emergencia, '') AS contacto_emergencia,
        activo, 
        creado_en AS createdAt
      FROM pacientes WHERE email = ?
    `, [email]);
    
    if (!rows || rows.length === 0) {
      throw new Error('No se pudo obtener el paciente registrado');
    }

    if (consentimiento) {
      await connection.query(`
        INSERT INTO consentimientos (paciente_id, tipo, version, texto, aceptado, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        rows[0].id,
        consentimiento.tipo || 'registro',
        consentimiento.version || '1.0',
        consentimiento.texto || 'Consentimiento informado para tratamiento de datos personales y de salud',
        true,
        req.ip || null,
        req.headers['user-agent'] || null,
      ]);
    }

    res.status(200).json(rows[0]);
  } catch (error) {
    console.error('Error en upsert de paciente:', error);
    const message = error instanceof Error ? error.message : 'Error al registrar paciente';
    res.status(500).json({ message });
  } finally {
    connection.release();
  }
};

export const saveConsentimiento = async (req: Request, res: Response) => {
  const { paciente_id, tipo, version, texto, aceptado, ip_address, user_agent } = req.body;

  if (!tipo || !version || !texto || aceptado === undefined) {
    return res.status(400).json({ message: 'Faltan campos requeridos' });
  }

  try {
    const [result]: any = await pool.query(`
      INSERT INTO consentimientos (paciente_id, tipo, version, texto, aceptado, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [paciente_id || null, tipo, version, texto, aceptado, ip_address || null, user_agent || null]);

    res.status(201).json({ id: result.insertId, message: 'Consentimiento guardado' });
  } catch (error: any) {
    console.error('Error guardando consentimiento:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(200).json({ id: null, message: 'Tabla de consentimiento no existe aún' });
    }
    res.status(500).json({ message: 'Error al guardar consentimiento' });
  }
};

export const getConsentimiento = async (req: Request, res: Response) => {
  const { tipo, version } = req.query;

  try {
    const [rows]: any = await pool.query(`
      SELECT * FROM consentimientos
      WHERE tipo = ? AND version = ?
      ORDER BY creado_en DESC LIMIT 1
    `, [tipo as string, version as string]);

    res.status(200).json(rows.length > 0 ? rows[0] : null);
  } catch (error: any) {
    console.error('Error obteniendo consentimiento:', error);
    if (error.code === 'ER_NO_SUCH_TABLE') {
      return res.status(200).json(null);
    }
  }
};

export const solicitarBajaPaciente = async (req: Request, res: Response) => {
  const patientId = Number(req.params.id);
  const { motivo } = req.body;

  if (isNaN(patientId) || patientId <= 0) {
    return res.status(400).json({ message: 'ID de paciente inválido' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Insertar solicitud
    await connection.query(`
      INSERT INTO solicitudes_eliminacion (paciente_id, motivo)
      VALUES (?, ?)
    `, [patientId, motivo || 'Solicitud del usuario vía portal']);

    // Soft delete
    await connection.query(`
      UPDATE pacientes 
      SET activo = 0, fecha_baja = NOW() 
      WHERE id = ?
    `, [patientId]);

    await connection.commit();
    res.status(200).json({ message: 'Cuenta desactivada exitosamente' });
  } catch (error: any) {
    await connection.rollback();
    console.error('Error procesando baja:', error);
    res.status(500).json({ message: 'Error interno al procesar la baja' });
  } finally {
    connection.release();
  }
};

export const updatePatient = async (req: Request, res: Response) => {
  const { id } = req.params;
  const { fullName, email, phone, direccion, documentId } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ message: 'El nombre y el correo son obligatorios.' });
  }

  try {
    await pool.query(`
      UPDATE pacientes 
      SET nombre_completo = ?, email = ?, telefono = ?, direccion = ?, documento_identidad = ?
      WHERE id = ?
    `, [fullName, email, phone, direccion, documentId, id]);

    res.status(200).json({ message: 'Paciente actualizado correctamente' });
  } catch (error: any) {
    console.error('Error actualizando paciente:', error);
    res.status(500).json({ message: 'Error interno al actualizar paciente' });
  }
};

export const checkPatientExists = async (req: Request, res: Response) => {
  const { email, document } = req.query;
  if (document && typeof document === 'string') {
    try {
      const [rows]: any = await pool.query('SELECT id FROM pacientes WHERE documento_identidad = ?', [document]);
      res.json({ exists: rows.length > 0, field: 'document' });
      return;
    } catch (error) {
      console.error('Error checking document existence:', error);
      res.status(500).json({ exists: false, field: 'document' });
      return;
    }
  }
  if (!email || typeof email !== 'string') {
    return res.status(400).json({ exists: false });
  }
  try {
    const [rows]: any = await pool.query('SELECT id FROM pacientes WHERE email = ?', [email]);
    res.json({ exists: rows.length > 0, field: 'email' });
  } catch (error) {
    console.error('Error checking patient existence:', error);
    res.status(500).json({ exists: false });
  }
};
