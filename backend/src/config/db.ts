import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({
  user: process.env.DB_USER || 'root',
  host: process.env.DB_HOST || '127.0.0.1',
  database: process.env.DB_NAME || 'dra_ossa_db',
  password: process.env.DB_PASSWORD || '',
  port: parseInt(process.env.DB_PORT || '3306'),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test de conexión al iniciar
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexión a MySQL establecida exitosamente');
    connection.release();
  } catch (err: any) {
    console.error('❌ Error conectando a MySQL:', err.message);
  }
})();

export default pool;
