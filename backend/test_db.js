const mysql = require('mysql2/promise');
require('dotenv').config();

async function test() {
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    
    console.log('Connected to database');
    
    const [rows] = await conn.query('SELECT id, nombre_completo, activo FROM pacientes LIMIT 3');
    console.log('Query result:');
    console.log(JSON.stringify(rows, null, 2));
    
    await conn.end();
    console.log('Connection closed');
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
