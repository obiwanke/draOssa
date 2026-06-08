import * as cron from 'node-cron';
import pool from '../config/db';

const iniciarJobLimpiezaDatos = (): void => {
  // Ejecutar todos los días a las 3:00 AM
  cron.schedule('0 3 * * *', async () => {
    console.log(`[CRON] Iniciando job de limpieza de datos (Derechos ARCO): ${new Date().toISOString()}`);
    
    try {
      await procesarLimpiezaDatos();
    } catch (error) {
      console.error('[CRON] Error en job de limpieza de datos:', error);
    }
  });

  console.log('[CRON] Job de limpieza de datos configurado - Se ejecuta a las 3:00 AM');
};

const procesarLimpiezaDatos = async (): Promise<void> => {
  const connection = await pool.getConnection();

  try {
    // Buscar pacientes que solicitaron baja hace más de 48 horas
    const query = `
      SELECT id, email 
      FROM pacientes 
      WHERE activo = 0 
        AND fecha_baja IS NOT NULL 
        AND fecha_baja < DATE_SUB(NOW(), INTERVAL 48 HOUR)
    `;

    const [pacientesAEliminar]: any = await connection.query(query);

    if (pacientesAEliminar.length === 0) {
      console.log('[CRON] No hay datos de pacientes pendientes de eliminación definitiva hoy.');
      connection.release();
      return;
    }

    console.log(`[CRON] Encontrados ${pacientesAEliminar.length} pacientes para eliminación definitiva.`);

    await connection.beginTransaction();

    for (const paciente of pacientesAEliminar) {
      const patientId = paciente.id;
      
      console.log(`[CRON] Eliminando definitivamente datos del paciente ID: ${patientId}`);

      // Eliminar registros dependientes manualmente por si ON DELETE CASCADE no está configurado en todas las tablas
      await connection.query('DELETE FROM paciente_imagenes WHERE paciente_id = ?', [patientId]);
      await connection.query('DELETE FROM historias_clinicas WHERE paciente_id = ?', [patientId]);
      await connection.query('DELETE FROM citas WHERE paciente_id = ?', [patientId]);
      await connection.query('DELETE FROM consentimientos WHERE paciente_id = ?', [patientId]);
      await connection.query('DELETE FROM solicitudes_eliminacion WHERE paciente_id = ?', [patientId]);
      
      // Finalmente eliminar el paciente
      await connection.query('DELETE FROM pacientes WHERE id = ?', [patientId]);
    }

    await connection.commit();
    console.log('[CRON] Limpieza de datos completada exitosamente.');

  } catch (error) {
    await connection.rollback();
    console.error('[CRON] Error durante la limpieza de datos, se revirtieron los cambios:', error);
    throw error;
  } finally {
    connection.release();
  }
};

export { iniciarJobLimpiezaDatos };
