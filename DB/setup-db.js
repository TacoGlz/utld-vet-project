const pool = require("../DB/database");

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
            );

            CREATE TABLE IF NOT EXISTS vet.appointments (
            id SERIAL PRIMARY KEY,
            pet_id INTEGER NOT NULL,
            appointment_date VARCHAR(50) NOT NULL,
            reason TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT fk_pet
            FOREIGN KEY (pet_id) 
            REFERENCES vet.pets(id)
            ON DELETE CASCADE
);`);

await pool.query(`
    INSERT INTO vet.pets (
    name, species, breed, age, owner_name, owner_phone)
    VALUES 
    ('Fido', 'Dog', 'Labrador', 16, 'Axel Gonzalez', '8716397163'),
    ('Rosko', 'Dog', 'Pug', 1, 'Leonardo Gael Bobadilla Herrera', '879301682'),
    ('Chicharron', 'Hedgehog', 'African Pygmy', 3, 'Maria Fernanda Sanchez', '8712456789')
    ON CONFLICT DO NOTHING;`);

await pool.query(`
    INSERT INTO vet.appointments (
    pet_id, appointment_date, reason)
    VALUES 
    (1, '2024-12-10 09:00:00', 'Annual checkup and vaccinations'),
    (1, '2024-12-15 14:30:00', 'Follow-up on hip dysplasia'),
    (2, '2024-12-08 10:00:00', 'Skin rash examination'),
    (2, '2024-12-20 11:00:00', 'Dental cleaning'),
    (3, '2024-12-12 16:00:00', 'Nail trimming and general checkup'),
    (3, '2025-01-05 13:00:00', 'Respiratory issue consultation')
    ON CONFLICT DO NOTHING;`);
  } catch (error) {
  console.error("Error setting up the database:", error);
  }
}

setupDatabase();
