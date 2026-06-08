const mysql = require('mysql2/promise');
require('dotenv').config();

(async () => {
    try {
        console.log('--- DB TEST ---');
        console.log('Host:', process.env.DB_HOST);
        console.log('User:', process.env.DB_USER);
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });
        console.log('✅ SUCCESS: Connected to MySQL');
        const [rows] = await connection.execute('SELECT COUNT(*) as count FROM doctores');
        console.log('Doctors count:', rows[0].count);
        await connection.end();
    } catch (err) {
        console.error('❌ ERROR:', err.message);
    }
})();
