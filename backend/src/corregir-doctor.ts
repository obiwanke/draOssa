import pool from './config/db';

async function setupDoctor() {
  console.log('⏳ Aplicando los datos de la Dra. Claudia Ossa a la base de datos MySQL...');
  try {
    // 1. Desactivar todos los demás médicos para no causar conflictos
    await pool.query(`UPDATE doctores SET activo = 0 WHERE id != 1;`);
    
    // 2. Actualizar solo el primer doctor con los datos de Dra. Claudia Ossa
    const [res]: any = await pool.query(`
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
        idiomas = '["Español"]',
        activo = 1
      WHERE id = 1;
    `);
    console.log(`✅ ¡Éxito! Base de datos actualizada con los nuevos datos (${res.affectedRows} registros).`);
  } catch (err: any) {
    console.error('❌ Hubo un error al actualizar:', err.message);
  } finally {
    process.exit();
  }
}

setupDoctor();
