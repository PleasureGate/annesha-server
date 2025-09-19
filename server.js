const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); // Allows the server to accept JSON data

// Connect to MongoDB (we'll set up the database in the next step)
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/annesha', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch(err => console.log(err));

// Define a simple schema for device data
const DataSchema = new mongoose.Schema({
    deviceId: String,
    type: String,
    data: mongoose.Schema.Types.Mixed, // Can be any type of data (string, object)
    timestamp: { type: Date, default: Date.now }
});
const DataModel = mongoose.model('Data', DataSchema);

// API Endpoint to receive data from the Child App
app.post('/api/data', async (req, res) => {
    try {
        console.log('Data received:', req.body); // This will log to your server console

        const { deviceId, type, data } = req.body;

        const newData = new DataModel({
            deviceId,
            type, // will be 'location'
            data  // will be e.g., { "latitude": 23.8103, "longitude": 90.4125 }
        });

        await newData.save();
        res.json({ status: 'success', message: 'Data saved' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ status: 'error', message: 'Server error' });
    }
});

// A simple test endpoint to check if the server is working
app.get('/api/test', (req, res) => {
    res.json({ message: 'Annesha Server is running!' });
});

// Start the server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});