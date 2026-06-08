import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432'),
});

console.log('--- Intentando conectar con: ---');
console.log('User:', process.env.DB_USER);
console.log('Database:', process.env.DB_NAME);
console.log('Host:', process.env.DB_HOST);

pool.connect((err, client, release) => {
  if (err) {
    console.error('ERROR DE CONEXIÓN:', err.message);
    console.error('DETALLE:', err.stack);
    process.exit(1);
  }
  console.log('✅ CONEXIÓN EXITOSA');
  client?.query('SELECT * FROM pacientes', (err, result) => {
    release();
    if (err) {
      console.error('ERROR EN QUERY:', err.message);
    } else {
      console.log('FILAS ENCONTRADAS:', result.rows.length);
      console.log('DATOS:', result.rows);
    }
    process.exit(0);
  });
});
