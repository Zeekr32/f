const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
require('dotenv').config();
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5000;

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://hal_db_user:kushjeti123@cluster0.it5ytfo.mongodb.net/autoscan?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 5000
})
    .then(() => console.log('Connected to MongoDB Atlas ✅'))
    .catch(err => {
        console.error('MongoDB Connection Error ❌:', err.message);
    });

// Middleware
app.use(cors({
    origin: '*', // In production, replace with your netlify URL for better security
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}
// Serve uploaded files statically
app.use('/uploads', express.static(UPLOADS_DIR));

// API Routes
app.use('/api', routes);

// Base route
app.get('/', (req, res) => {
    res.send('AUTO SCAN API is Running...');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
