import { pool } from './config/db';

async function test() {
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
        COALESCE(contacto_emergencia, '') AS "contactoEmergencia",
        activo,
        creado_en AS "createdAt"
      FROM pacientes 
      LIMIT 3
    `);
    console.log('Query result:');
    console.log(JSON.stringify(rows, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
