import pool from './config/db';

async function runMigration() {
  console.log('Iniciando migracion utf8mb4...');
  
  const tables = [
    'pacientes',
    'doctores', 
    'citas',
    'noticias',
    'historias_clinicas',
    'logs_notificaciones',
    'password_resets',
    'imagenes_paciente'
  ];

  try {
    // Convert database
    await pool.query('ALTER DATABASE dra_ossa_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('Base de datos convertida a utf8mb4');

    // Convert each table
    for (const table of tables) {
      await pool.query(`ALTER TABLE ${table} CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
      console.log(`Tabla ${table} convertida a utf8mb4`);
    }

    console.log('✅ Migracion utf8mb4 completada exitosamente');
  } catch (err) {
    console.error('❌ Error en migracion:', err);
  } finally {
    process.exit();
  }
}

runMigration();