const pool = require('../DB/database');

async function setupDatabase() {
    try {
        await pool.query(`
            CREATE SCHEMA IF NOT EXISTS vet;

            CREATE TABLE IF NOT EXISTS vet.pets (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                species VARCHAR(50) NOT NULL,
                breed VARCHAR(100),
                age INT,
                owner_name VARCHAR(100) NOT NULL,
                owner_phone VARCHAR(15)
            );`);

            await pool.query(`
                INSERT INTO vet.pets (
                name, species, breed, age, owner_name, owner_phone)
                VALUES 
                ('Fido', 'Dog', 'Labrador', 16, 'Axel Gonzalez', '8716397163'),
                ('Rosko', 'Dog', 'Pug', 1, 'Leonardo Gael Bobadilla Herrera', '879301682'),
                ('Chicharron', 'Hedgehog', 'African Pygmy', 3, 'Maria Fernanda Sanchez', '8712456789')
                ON CONFLICT DO NOTHING;`);

    } catch (error) {
        console.error('Error setting up the database:', error);
    }
}

setupDatabase();