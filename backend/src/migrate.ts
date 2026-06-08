import pool from './config/db';

async function updateDoctor() {
  console.log('Actualizando datos de la Dra. Claudia Ossa...');
  try {
    await pool.query(`
      UPDATE doctores 
      SET 
        nombre_completo = 'Dra. Claudia Ossa',
        especialidad = 'Medicina Familiar',
        ciudad = 'Buenos Aires',
        pais = 'Argentina',
        experiencia = 10,
        precio_consulta = 40,
        sobre_mi = 'Especialista en medicina familiar con enfoque integral y preventivo.',
        email = 'claudia.ossa@mediconecta.com',
        idiomas = '["Español"]'
      WHERE id = 1 OR nombre_completo = 'Dra. Laura Ossa' OR nombre_completo = 'Dr. Carlos Pérez';
    `);
    console.log('✅ Datos de la Dra. Claudia Ossa actualizados correctamente.');
  } catch (err) {
    console.error('❌ Error actualizando datos:', err);
  } finally {
    process.exit();
  }
}

updateDoctor();
