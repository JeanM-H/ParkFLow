// ========================================================================
// CONTENIDO DEL ARCHIVO: db.js (NUEVA VERSIÓN PARA POSTGRES/NEON)
// ========================================================================
require('dotenv').config();
const { Pool } = require('pg'); 

const dbPool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASS,
    port: process.env.DB_PORT || 5432, // El puerto por defecto es 5432
    max: 10,                         // Máximo de conexiones en el pool
    ssl: {
        rejectUnauthorized: false,  // CRUCIAL: Necesario para que Render/Neon funcionen juntos
    }
});

// Ayuda para que tus controladores (auth, entrada, etc.) no necesiten muchos cambios
const db = {
    // La función query de Postgres recibe el texto y los valores como un array de parámetros
    // y devuelve un objeto con la propiedad 'rows' (registros)
    query: async (text, params) => {
        try {
            const result = await dbPool.query(text, params);
            // Replicamos el formato de mysql2/promise ([rows], [fields])
            // En PostgreSQL, el Pool.query devuelve un objeto con .rows
            return [result.rows, result.fields];
        } catch (error) {
            console.error('Error en la query:', error.message);
            throw error; 
        }
    }
};

// Comprobación de conexión
dbPool.query('SELECT NOW()')
  .then(() => {
    console.log('✅ Conectado a PostgreSQL (Neon) con éxito.');
  })
  .catch(err => {
    console.error('❌ Error conectando a PostgreSQL (Neon):', err.message);
  });


module.exports = db;
