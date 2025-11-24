const express = require("express");
const router = express.Router();
const pool = require("../DB/database");

// Get all pets
router.get("/allPets", async (request, response) => {
  console.log("Fetching all pets");

  try {
    const result = await pool.query("SELECT * FROM vet.pets ORDER BY id");
    console.log("Pets fetched successfully:", result.rows);
    response.json(result.rows);
  } catch (error) {
    console.error("Error fetching pets:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

//Get pet by ID
router.get("/pet/:id", async (request, response) => {
  const petId = Number(request.params.id);
  console.log("Fetching pet for ID:", petId);

  try {
    if (Number.isNaN(petId) || petId <= 0) {
      return response.status(400).json({ error: "Invalid pet ID" });
    }

    const result = await pool.query(`SELECT * FROM vet.pets WHERE id = $1`, [
      petId,
    ]);
    if (result.rows.length === 0) {
      console.log("No pet found with ID:", petId);
      return response.status(404).json({ error: "Pet not found" });
    }
    console.log("Pet fetched successfully: ", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching pet:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Add a new pet
router.post("/newPet", async (request, response) => {
  console.log("Adding a new pet with data:", JSON.stringify(request.body));

  const { name, species, breed, age, owner_name, owner_phone } = request.body;

  try {
    if (!name || !species || !owner_name) {
      return response
        .status(400)
        .json({ error: "Name, species and owner name are required" });
    }

    const result = await pool.query(
      `INSERT INTO vet.pets (name, species, breed, age, owner_name, owner_phone) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name, species, breed, age, owner_name, owner_phone]
    );

    console.log("New pet added successfully:", result.rows[0]);
    response.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error adding new pet:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Update pet information
router.put("/petInformation/:id", async (request , response) => {
    const petId = Number(request.params.id);
    console.log("Updating pet with ID:", petId, "with data:", JSON.stringify(request.body));

    try {
        const { name, species, breed, age, owner_name, owner_phone } = request.body;

        if (Number.isNaN(petId) || petId <= 0) {
            return response.status(400).json({ error: 'Invalid pet ID' });
        }

        const result = await pool.query(
            `UPDATE vet.pets
            SET name = $1, species = $2, breed =$3, age = $4, owner_name = $5, owner_phone = $6
            WHERE id = $7
            RETURNING *`,
            [name, species, breed, age, owner_name, owner_phone, petId]
        );

        if (result.rows.length === 0) {
            console.log("No pet found with ID:", petId);
            return response.status(404).json({ error: 'Pet not found' });
        }
        console.log("Pet updated successfully:", result.rows[0]);
        response.json(result.rows[0]);
    } catch (error) {
        console.error("Error updating pet:", error);
        response.status(500).json({ error: "Internal Server Error" });
    }
});

//Delete a pet
router.delete('/byePet/:id', async (request, response) => {
    const petId = Number(request.params.id);
    console.log('Deleting pet with ID: ', petId);

    try {
        if (Number.isNaN(petId) || petId <= 0) {
            return response.status(400).json({ error: 'Invalid pet ID'});
        }

        const result = await pool.query(
            `DELETE FROM vet.pets
            WHERE id = $1
            RETURNING *`,
            [petId]
        );

        if (result.rows.length === 0) {
            console.log('No pet found with ID: ', petId);
            return response.status(404).json({ error: 'Pet not found'});
        }

        console.log('Pet deleted successfully: ', result.rows[0]);
        response.json({ message: 'Pet deleted successfully'});
    } catch (error) {
        console.error('Error deleting pet: ', error);
        response.status(500).json({ error: 'Internal Server Error' });
    }
})

module.exports = router;
