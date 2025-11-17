const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
const petRouter = require('./routes/pet');
app.use('/api/pets', petRouter);

app.get('/', (req, res) => {
    res.json({
        message: 'Vet API is running uwu',
        endpoints: {
            pets: '/api/pets',
            appointments: '/api/appointments'
        }
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})