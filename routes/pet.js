const express = require("express");
const router = express.Router();
const pool = require("../DB/database");

// ==================== PETS ENDPOINTS ====================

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

// Get pet by ID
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
router.put("/petInformation/:id", async (request, response) => {
  const petId = Number(request.params.id);
  console.log("Updating pet with ID:", petId, "with data:", JSON.stringify(request.body));

  try {
    const { name, species, breed, age, owner_name, owner_phone } = request.body;

    if (Number.isNaN(petId) || petId <= 0) {
      return response.status(400).json({ error: "Invalid pet ID" });
    }

    const result = await pool.query(
      `UPDATE vet.pets
            SET name = $1, species = $2, breed = $3, age = $4, owner_name = $5, owner_phone = $6
            WHERE id = $7
            RETURNING *`,
      [name, species, breed, age, owner_name, owner_phone, petId]
    );

    if (result.rows.length === 0) {
      console.log("No pet found with ID:", petId);
      return response.status(404).json({ error: "Pet not found" });
    }
    console.log("Pet updated successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating pet:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete a pet
router.delete("/byePet/:id", async (request, response) => {
  const petId = Number(request.params.id);
  console.log("Deleting pet with ID: ", petId);

  try {
    if (Number.isNaN(petId) || petId <= 0) {
      return response.status(400).json({ error: "Invalid pet ID" });
    }

    const result = await pool.query(
      `DELETE FROM vet.pets
            WHERE id = $1
            RETURNING *`,
      [petId]
    );

    if (result.rows.length === 0) {
      console.log("No pet found with ID: ", petId);
      return response.status(404).json({ error: "Pet not found" });
    }

    console.log("Pet deleted successfully: ", result.rows[0]);
    response.json({ message: "Pet deleted successfully" });
  } catch (error) {
    console.error("Error deleting pet: ", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// ==================== APPOINTMENTS ENDPOINTS ====================

// Get all appointments
router.get("/allAppointments", async (request, response) => {
  console.log("Fetching all appointments");

  try {
    const result = await pool.query(
      `SELECT a.*, p.name as pet_name, p.species, p.owner_name 
       FROM vet.appointments a 
       JOIN vet.pets p ON a.pet_id = p.id 
       ORDER BY a.appointment_date DESC`
    );
    console.log("Appointments fetched successfully:", result.rows);
    response.json(result.rows);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Get appointment by ID
router.get("/appointment/:id", async (request, response) => {
  const appointmentId = Number(request.params.id);
  console.log("Fetching appointment for ID:", appointmentId);

  try {
    if (Number.isNaN(appointmentId) || appointmentId <= 0) {
      return response.status(400).json({ error: "Invalid appointment ID" });
    }

    const result = await pool.query(
      `SELECT a.*, p.name as pet_name, p.species, p.owner_name 
       FROM vet.appointments a 
       JOIN vet.pets p ON a.pet_id = p.id 
       WHERE a.id = $1`,
      [appointmentId]
    );

    if (result.rows.length === 0) {
      console.log("No appointment found with ID:", appointmentId);
      return response.status(404).json({ error: "Appointment not found" });
    }

    console.log("Appointment fetched successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching appointment:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Get appointments by pet ID
router.get("/appointments/pet/:petId", async (request, response) => {
  const petId = Number(request.params.petId);
  console.log("Fetching appointments for pet ID:", petId);

  try {
    if (Number.isNaN(petId) || petId <= 0) {
      return response.status(400).json({ error: "Invalid pet ID" });
    }

    const result = await pool.query(
      `SELECT * FROM vet.appointments WHERE pet_id = $1 ORDER BY appointment_date DESC`,
      [petId]
    );

    console.log("Appointments fetched for pet:", result.rows);
    response.json(result.rows);
  } catch (error) {
    console.error("Error fetching appointments for pet:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Create a new appointment
router.post("/newAppointment", async (request, response) => {
  console.log("Creating new appointment with data:", JSON.stringify(request.body));

  const { pet_id, appointment_date, reason } = request.body;

  try {
    if (!pet_id || !appointment_date) {
      return response
        .status(400)
        .json({ error: "Pet ID and appointment date are required" });
    }

    // Verify pet exists
    const petCheck = await pool.query(`SELECT id FROM vet.pets WHERE id = $1`, [pet_id]);
    if (petCheck.rows.length === 0) {
      return response.status(404).json({ error: "Pet not found" });
    }

    const result = await pool.query(
      `INSERT INTO vet.appointments (pet_id, appointment_date, reason) 
       VALUES ($1, $2, $3) RETURNING *`,
      [pet_id, appointment_date, reason]
    );

    console.log("New appointment created successfully:", result.rows[0]);
    response.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating appointment:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Update appointment
router.put("/appointment/:id", async (request, response) => {
  const appointmentId = Number(request.params.id);
  console.log("Updating appointment with ID:", appointmentId, "with data:", JSON.stringify(request.body));

  try {
    const { pet_id, appointment_date, reason } = request.body;

    if (Number.isNaN(appointmentId) || appointmentId <= 0) {
      return response.status(400).json({ error: "Invalid appointment ID" });
    }

    if (pet_id) {
      const petCheck = await pool.query(`SELECT id FROM vet.pets WHERE id = $1`, [pet_id]);
      if (petCheck.rows.length === 0) {
        return response.status(404).json({ error: "Pet not found" });
      }
    }

    const result = await pool.query(
      `UPDATE vet.appointments
       SET pet_id = $1, appointment_date = $2, reason = $3
       WHERE id = $4
       RETURNING *`,
      [pet_id, appointment_date, reason, appointmentId]
    );

    if (result.rows.length === 0) {
      console.log("No appointment found with ID:", appointmentId);
      return response.status(404).json({ error: "Appointment not found" });
    }

    console.log("Appointment updated successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating appointment:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete appointment
router.delete("/appointment/:id", async (request, response) => {
  const appointmentId = Number(request.params.id);
  console.log("Deleting appointment with ID:", appointmentId);

  try {
    if (Number.isNaN(appointmentId) || appointmentId <= 0) {
      return response.status(400).json({ error: "Invalid appointment ID" });
    }

    const result = await pool.query(
      `DELETE FROM vet.appointments WHERE id = $1 RETURNING *`,
      [appointmentId]
    );

    if (result.rows.length === 0) {
      console.log("No appointment found with ID:", appointmentId);
      return response.status(404).json({ error: "Appointment not found" });
    }

    console.log("Appointment deleted successfully:", result.rows[0]);
    response.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// ==================== PET OWNERS ENDPOINTS ====================

// Get all pet owners
router.get("/allOwners", async (request, response) => {
  console.log("Fetching all pet owners");

  try {
    const result = await pool.query(
      `SELECT po.*, p.name as pet_name, p.species 
       FROM vet.pet_owner po 
       JOIN vet.pets p ON po.pet_id = p.id 
       ORDER BY po.id`
    );
    console.log("Pet owners fetched successfully:", result.rows);
    response.json(result.rows);
  } catch (error) {
    console.error("Error fetching pet owners:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Get owner by ID
router.get("/owner/:id", async (request, response) => {
  const ownerId = Number(request.params.id);
  console.log("Fetching owner for ID:", ownerId);

  try {
    if (Number.isNaN(ownerId) || ownerId <= 0) {
      return response.status(400).json({ error: "Invalid owner ID" });
    }

    const result = await pool.query(
      `SELECT po.*, p.name as pet_name, p.species 
       FROM vet.pet_owner po 
       JOIN vet.pets p ON po.pet_id = p.id 
       WHERE po.id = $1`,
      [ownerId]
    );

    if (result.rows.length === 0) {
      console.log("No owner found with ID:", ownerId);
      return response.status(404).json({ error: "Owner not found" });
    }

    console.log("Owner fetched successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching owner:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Get owner by pet ID
router.get("/owner/pet/:petId", async (request, response) => {
  const petId = Number(request.params.petId);
  console.log("Fetching owner for pet ID:", petId);

  try {
    if (Number.isNaN(petId) || petId <= 0) {
      return response.status(400).json({ error: "Invalid pet ID" });
    }

    const result = await pool.query(
      `SELECT * FROM vet.pet_owner WHERE pet_id = $1`,
      [petId]
    );

    if (result.rows.length === 0) {
      console.log("No owner found for pet ID:", petId);
      return response.status(404).json({ error: "Owner not found for this pet" });
    }

    console.log("Owner fetched successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error fetching owner for pet:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Create a new pet owner
router.post("/newOwner", async (request, response) => {
  console.log("Creating new pet owner with data:", JSON.stringify(request.body));

  const { pet_id, name, phone, email, address } = request.body;

  try {
    if (!pet_id || !name) {
      return response
        .status(400)
        .json({ error: "Pet ID and owner name are required" });
    }

    // Verify pet exists
    const petCheck = await pool.query(`SELECT id FROM vet.pets WHERE id = $1`, [pet_id]);
    if (petCheck.rows.length === 0) {
      return response.status(404).json({ error: "Pet not found" });
    }

    const result = await pool.query(
      `INSERT INTO vet.pet_owner (pet_id, name, phone, email, address) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [pet_id, name, phone, email, address]
    );

    console.log("New pet owner created successfully:", result.rows[0]);
    response.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error creating pet owner:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Update pet owner
router.put("/owner/:id", async (request, response) => {
  const ownerId = Number(request.params.id);
  console.log("Updating owner with ID:", ownerId, "with data:", JSON.stringify(request.body));

  try {
    const { pet_id, name, phone, email, address } = request.body;

    if (Number.isNaN(ownerId) || ownerId <= 0) {
      return response.status(400).json({ error: "Invalid owner ID" });
    }

    if (pet_id) {
      const petCheck = await pool.query(`SELECT id FROM vet.pets WHERE id = $1`, [pet_id]);
      if (petCheck.rows.length === 0) {
        return response.status(404).json({ error: "Pet not found" });
      }
    }

    const result = await pool.query(
      `UPDATE vet.pet_owner
       SET pet_id = $1, name = $2, phone = $3, email = $4, address = $5
       WHERE id = $6
       RETURNING *`,
      [pet_id, name, phone, email, address, ownerId]
    );

    if (result.rows.length === 0) {
      console.log("No owner found with ID:", ownerId);
      return response.status(404).json({ error: "Owner not found" });
    }

    console.log("Owner updated successfully:", result.rows[0]);
    response.json(result.rows[0]);
  } catch (error) {
    console.error("Error updating owner:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete pet owner
router.delete("/owner/:id", async (request, response) => {
  const ownerId = Number(request.params.id);
  console.log("Deleting owner with ID:", ownerId);

  try {
    if (Number.isNaN(ownerId) || ownerId <= 0) {
      return response.status(400).json({ error: "Invalid owner ID" });
    }

    const result = await pool.query(
      `DELETE FROM vet.pet_owner WHERE id = $1 RETURNING *`,
      [ownerId]
    );

    if (result.rows.length === 0) {
      console.log("No owner found with ID:", ownerId);
      return response.status(404).json({ error: "Owner not found" });
    }

    console.log("Owner deleted successfully:", result.rows[0]);
    response.json({ message: "Pet owner deleted successfully" });
  } catch (error) {
    console.error("Error deleting owner:", error);
    response.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;
