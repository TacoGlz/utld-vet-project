const { response } = require('express');
const { Pool } = require('pg');

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'vet_clinic',
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432
});

pool.query('SELECT NOW()', (error, response) => {
    if (error) {
        console.error('Error connecting to the database', error);
    } else {
        console.log('Database connected:', response);
    }
});

module.exports = pool;