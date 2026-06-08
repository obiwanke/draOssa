import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../config/db';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-key';

type DoctorService = {
  tipo: string;
  precio: number;
  direccionConsultorio?: string;
  direccionConsultorio2?: string;
  activo: boolean;
};

const getDoctorServices = async (doctorId: number): Promise<DoctorService[]> => {
  const [rows]: any = await pool.query(
    `SELECT tipo_servicio AS tipo, precio, direccion_consultorio AS direccionConsultorio, 
            direccion_consultorio_2 AS direccionConsultorio2, activo
     FROM medico_servicios WHERE doctor_id = ?`,
    [doctorId]
  );
  return rows.map((row: any) => ({
    ...row,
    precio: parseFloat(row.precio),
    activo: row.activo === 1,
  }));
};

const saveDoctorServices = async (
  doctorId: number, 
  servicios: DoctorService[]
): Promise<void> => {
  if (!servicios || servicios.length === 0) return;
  
  await pool.query('DELETE FROM medico_servicios WHERE doctor_id = ?', [doctorId]);
  
  for (const s of servicios) {
    if (s.activo) {
      await pool.query(
        `INSERT INTO medico_servicios (doctor_id, tipo_servicio, precio, direccion_consultorio, direccion_consultorio_2, activo)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [doctorId, s.tipo, s.precio, s.direccionConsultorio || null, s.direccionConsultorio2 || null, s.activo ? 1 : 0]
      );
    }
  }
};

export const getAllDoctors = async (req: Request, res: Response) => {
  try {
      const [rows]: any = await pool.query(`
        SELECT 
          d.id, 
          d.nombre_completo AS "name", 
          d.especialidad AS "specialty", 
          d.especialidad_secundaria AS "secondarySpecialty", 
          d.email, 
          d.telefono AS "phone",
          IFNULL(d.ciudad, 'Bogotá') AS "city", 
          IFNULL(d.pais, 'Colombia') AS "country", 
          IFNULL(d.anios_experiencia, 0) AS "yearsExperience", 
          IFNULL(d.acerca_de, '') AS "about", 
          IFNULL(d.precio_consulta, 0) AS "consultationFee", 
          IFNULL(d.idiomas, '["Español"]') AS "languages", 
          IFNULL(d.dias_disponibles, '[1,2,3,4,5]') AS "availableWeekdays", 
          IFNULL(d.horarios, '["09:00", "11:00", "15:00"]') AS "timeSlots", 
          IFNULL(d.zona_horaria, 'America/Bogota') AS "timezone",
          IFNULL(d.imagen_url, '/doctor-valeria.svg') AS "imageUrl",
          IFNULL(d.matricula_nacional_front, '') AS "matriculaNacionalFront",
          IFNULL(d.matricula_nacional_back, '') AS "matriculaNacionalBack",
          IFNULL(d.matricula_provincial_front, '') AS "matriculaProvincialFront",
          IFNULL(d.matricula_provincial_back, '') AS "matriculaProvincialBack",
          IFNULL(d.documento_adicional_1, '') AS "documentoAdicional1",
          IFNULL(d.documento_adicional_2, '') AS "documentoAdicional2",
          d.activo,
          e.id AS "specialtyId"
        FROM doctores d
        LEFT JOIN especialidades e ON d.especialidad = e.nombre
      `);

    const formattedRows = await Promise.all(rows.map(async (row: any) => ({
      ...row,
      id: String(row.id),
      languages: typeof row.languages === 'string' ? JSON.parse(row.languages) : row.languages,
      availableWeekdays: typeof row.availableWeekdays === 'string' ? JSON.parse(row.availableWeekdays) : row.availableWeekdays,
      timeSlots: typeof row.timeSlots === 'string' ? JSON.parse(row.timeSlots) : row.timeSlots,
      servicios: await getDoctorServices(row.id),
    })));

    res.status(200).json(formattedRows);
  } catch (error) {
    console.error('Error obteniendo doctores:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const createDoctor = async (req: Request, res: Response) => {
  try {
    console.log('=== CREATE DOCTOR REQUEST ===');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    
    const { 
      name, specialty, secondarySpecialty, email, phone, city, country, 
      yearsExperience, about, consultationFee, languages, availableWeekdays, 
      timeSlots, timezone, imageUrl, activo, servicios, username, password,
      matriculaNacionalFront, matriculaNacionalBack,
      matriculaProvincialFront, matriculaProvincialBack,
      documentoAdicional1, documentoAdicional2
    } = req.body;
    
    if (!name || !specialty) {
      return res.status(400).json({ message: 'Nombre y especialidad son obligatorios' });
    }

    const fee = consultationFee || 0;
    const activoVal = activo !== undefined ? (activo ? 1 : 0) : 1;

    let passwordHash = null;
    if (password && password.trim()) {
      passwordHash = await bcrypt.hash(password, 10);
    }

    const [result]: any = await pool.query(`
      INSERT INTO doctores (
        nombre_completo, especialidad, especialidad_secundaria, email, telefono, activo, 
        precio_consulta, anios_experiencia, acerca_de, ciudad, pais, idiomas, 
        dias_disponibles, horarios, zona_horaria, imagen_url, username, password_hash,
        matricula_nacional_front, matricula_nacional_back, 
        matricula_provincial_front, matricula_provincial_back,
        documento_adicional_1, documento_adicional_2
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      name, specialty, secondarySpecialty || null, email || null, phone || null, activoVal, fee,
      yearsExperience || 0,
      about || '',
      city || 'Bogotá',
      country || 'Colombia',
      JSON.stringify(languages || ['Español']),
      JSON.stringify(availableWeekdays || [1,2,3,4,5]),
      JSON.stringify(timeSlots || ['09:00', '11:00', '15:00']),
      timezone || 'America/Bogota',
      imageUrl || '/doctor-valeria.svg',
      username || null,
      passwordHash,
      matriculaNacionalFront || null,
      matriculaNacionalBack || null,
      matriculaProvincialFront || null,
      matriculaProvincialBack || null,
      documentoAdicional1 || null,
      documentoAdicional2 || null
    ]);

    const insertId = result.insertId;
    
    if (servicios && servicios.length > 0) {
      await saveDoctorServices(insertId, servicios);
    }

    if (email) {
      const mensaje = `Hola ${name}, bienvenido al sistema de Consultas médicas online. Tu registro ha sido completado con éxito.`;
      await pool.query(`
        INSERT INTO logs_notificaciones (tipo, estado, destinatario, mensaje)
        VALUES ('email', 'enviado', ?, ?)
      `, [email, mensaje]);
      
      console.log(`✅ Simulando envío de correo de confirmación a: ${email}`);
    }

    res.status(201).json({ 
      id: String(insertId), 
      name, specialty, secondarySpecialty: secondarySpecialty || null, 
      email: email || null, phone: phone || null, activo: activoVal,
      consultationFee: fee, yearsExperience: yearsExperience || 0,
      about: about || '', city: city || 'Bogotá', country: country || 'Colombia',
      languages: languages || ['Español'], 
      availableWeekdays: availableWeekdays || [1,2,3,4,5],
      timeSlots: timeSlots || ['09:00', '11:00', '15:00'],
      timezone: timezone || 'America/Bogota',
      imageUrl: imageUrl || '/doctor-valeria.svg',
      username: username || null,
      matriculaNacionalFront: matriculaNacionalFront || '',
      matriculaNacionalBack: matriculaNacionalBack || '',
      matriculaProvincialFront: matriculaProvincialFront || '',
      matriculaProvincialBack: matriculaProvincialBack || '',
      documentoAdicional1: documentoAdicional1 || '',
      documentoAdicional2: documentoAdicional2 || '',
      servicios: []
    });
  } catch (error: any) {
    console.error('=== CREATE DOCTOR ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: 'Error interno del servidor al crear doctor', error: error.message });
  }
};

export const updateDoctor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { 
      name, specialty, secondarySpecialty, email, phone, activo, 
      consultationFee, yearsExperience, about, city, country, 
      languages, availableWeekdays, timeSlots, timezone, imageUrl, servicios, 
      password, username,
      matriculaNacionalFront, matriculaNacionalBack,
      matriculaProvincialFront, matriculaProvincialBack,
      documentoAdicional1, documentoAdicional2
    } = req.body;

    if (!name || !specialty) {
      return res.status(400).json({ message: 'Nombre y especialidad son obligatorios' });
    }

    const activoValue = activo !== undefined ? (activo ? 1 : 0) : 1;
    const fee = consultationFee || 0;

    // Build dynamic query for password if provided
    let passwordHash = null;
    let passwordQuery = '';
    let passwordValues: any[] = [];
    
    if (password && password.trim()) {
      passwordHash = await bcrypt.hash(password, 10);
      passwordQuery = ', password_hash = ?';
      passwordValues = [passwordHash];
    }

    await pool.query(`
      UPDATE doctores 
      SET nombre_completo = ?, especialidad = ?, especialidad_secundaria = ?, 
          email = ?, telefono = ?, activo = ?, precio_consulta = ?,
          anios_experiencia = ?, acerca_de = ?, ciudad = ?, pais = ?,
          idiomas = ?, dias_disponibles = ?, horarios = ?, zona_horaria = ?, imagen_url = ?,
          username = ?,
          matricula_nacional_front = ?, matricula_nacional_back = ?,
          matricula_provincial_front = ?, matricula_provincial_back = ?,
          documento_adicional_1 = ?, documento_adicional_2 = ? ${passwordQuery}
      WHERE id = ?
    `, [
      name, specialty, secondarySpecialty || null, email || null, phone || null, activoValue, fee,
      yearsExperience || 0,
      about || '',
      city || 'Bogotá',
      country || 'Colombia',
      JSON.stringify(languages || ['Español']),
      JSON.stringify(availableWeekdays || [1,2,3,4,5]),
      JSON.stringify(timeSlots || ['09:00', '11:00', '15:00']),
      timezone || 'America/Bogota',
      imageUrl || '/doctor-valeria.svg',
      username || null,
      matriculaNacionalFront || null,
      matriculaNacionalBack || null,
      matriculaProvincialFront || null,
      matriculaProvincialBack || null,
      documentoAdicional1 || null,
      documentoAdicional2 || null,
      ...passwordValues,
      id
    ]);

    if (servicios !== undefined) {
      await saveDoctorServices(parseInt(String(id)), servicios);
    }

    res.status(200).json({ 
      id: String(id), 
      name, specialty, secondarySpecialty: secondarySpecialty || null, 
      email: email || null, phone: phone || null, activo: activoValue,
      consultationFee: fee, yearsExperience: yearsExperience || 0,
      about: about || '', city: city || 'Bogotá', country: country || 'Colombia',
      languages: languages || ['Español'], 
      availableWeekdays: availableWeekdays || [1,2,3,4,5],
      timeSlots: timeSlots || ['09:00', '11:00', '15:00'],
      timezone: timezone || 'America/Bogota',
      imageUrl: imageUrl || '/doctor-valeria.svg',
      username: username || null,
      matriculaNacionalFront: matriculaNacionalFront || '',
      matriculaNacionalBack: matriculaNacionalBack || '',
      matriculaProvincialFront: matriculaProvincialFront || '',
      matriculaProvincialBack: matriculaProvincialBack || '',
      documentoAdicional1: documentoAdicional1 || '',
      documentoAdicional2: documentoAdicional2 || '',
      servicios: servicios || []
    });
  } catch (error) {
    console.error('Error actualizando doctor:', error);
    res.status(500).json({ message: 'Error interno del servidor al actualizar doctor' });
  }
};

export const doctorLogin = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  try {
    // Buscar por username o email
    const [rows]: any = await pool.query('SELECT * FROM doctores WHERE (username = ? OR email = ?) AND activo = 1', [username, username]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas o cuenta inactiva.' });
    }
    
    const doctor = rows[0];
    if (!doctor.password_hash) {
      return res.status(401).json({ message: 'Esta cuenta no tiene contraseña configurada. Por favor contacte al administrador.' });
    }
    
    const isValidPassword = await bcrypt.compare(password, doctor.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Credenciales inválidas o cuenta inactiva.' });
    }
    
    const token = jwt.sign({ doctorId: doctor.id }, JWT_SECRET, { expiresIn: '7d' });
    
    res.status(200).json({
      id: String(doctor.id),
      name: doctor.nombre_completo,
      specialty: doctor.especialidad,
      secondarySpecialty: doctor.especialidad_secundaria,
      email: doctor.email,
      timezone: doctor.zona_horaria || 'America/Bogota',
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const getSpecialties = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query('SELECT * FROM especialidades WHERE activo = 1 ORDER BY nombre ASC');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error obteniendo especialidades:', error);
    res.status(500).json({ message: 'Error al obtener especialidades' });
  }
};
