const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

console.log('--- TEST DE CONEXIÓN ---');
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ ERROR FATAL:', err.message);
    if (err.code === '28P01') console.log('Sugerencia: Error de contraseña (el usuario postgres no tiene password o es incorrecta)');
    if (err.code === 'ECONNREFUSED') console.log('Sugerencia: El servicio PostgreSQL no está corriendo en el puerto 5432');
  } else {
    console.log('✅ OK! Hora en DB:', res.rows[0].now);
  }
  process.exit();
});
