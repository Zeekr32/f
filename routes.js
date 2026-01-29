const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Car = require('./models/Car');
const Comment = require('./models/Comment');

// --- STORAGE CONFIG (For Images) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './uploads'),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({ storage });

// --- AUTH ---
router.post('/login', (req, res) => {
    const { username, password } = req.body;
    // Thjeshtësi për këtë rast: admin / autoscan2026
    if (username === 'admin' && password === 'autoscan2026') {
        res.json({ success: true, token: 'fake-jwt-token-for-now' });
    } else {
        res.status(401).json({ error: 'Kredencialet e gabuara!' });
    }
});

// --- CAR ROUTES ---

// Get all cars
router.get('/cars', async (req, res) => {
    try {
        const cars = await Car.find().sort({ createdAt: -1 });
        res.json(cars);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get single car
router.get('/cars/:id', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ error: "Car not found" });

        // Increment scan count
        car.stats.scans += 1;
        await car.save();

        res.json(car);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create car (Admin)
router.post('/cars', upload.single('image'), async (req, res) => {
    try {
        const { name, status, specs, mods, contacts } = req.body;

        const newCar = new Car({
            name,
            status,
            specs: specs ? JSON.parse(specs) : {},
            mods: mods ? JSON.parse(mods) : {},
            contacts: contacts ? JSON.parse(contacts) : {},
            image: req.file ? `/uploads/${req.file.filename}` : ''
        });

        await newCar.save();
        res.status(201).json(newCar);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Like a Car (Public)
router.post('/cars/:id/like', async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return res.status(404).json({ error: "Car not found" });

        car.stats.likes += 1;
        await car.save();
        res.json({ likes: car.stats.likes });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Car (Admin)
router.put('/cars/:id', upload.single('image'), async (req, res) => {
    try {
        const carId = req.params.id;
        const updateData = {
            name: req.body.name,
            status: req.body.status,
            specs: req.body.specs ? JSON.parse(req.body.specs) : undefined,
            mods: req.body.mods ? JSON.parse(req.body.mods) : undefined,
            contacts: req.body.contacts ? JSON.parse(req.body.contacts) : undefined,
        };

        if (req.file) {
            updateData.image = `/uploads/${req.file.filename}`;
        }

        // Remove undefined fields
        Object.keys(updateData).forEach(key => updateData[key] === undefined && delete updateData[key]);

        const updatedCar = await Car.findByIdAndUpdate(carId, updateData, { new: true });
        if (!updatedCar) return res.status(404).json({ error: "Car not found" });

        res.json(updatedCar);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete Car (Admin)
router.delete('/cars/:id', async (req, res) => {
    try {
        await Car.findByIdAndDelete(req.params.id);
        await Comment.deleteMany({ car_id: req.params.id });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- COMMENTS ---

// Get approved comments for a car
router.get('/cars/:id/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ car_id: req.params.id, is_approved: true });
        res.json(comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Post a comment (Public)
router.post('/cars/:id/comments', async (req, res) => {
    try {
        const { nickname, text } = req.body;
        const newComment = new Comment({
            car_id: req.params.id,
            nickname: nickname || "Anonim",
            text
        });
        await newComment.save();
        res.json({ message: "Comment pending approval" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- ADMIN MODERATION ---

// Get all comments (including pending)
router.get('/admin/comments', async (req, res) => {
    try {
        const comments = await Comment.find().populate('car_id', 'name');
        res.json(comments);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Approve/Delete Comment
router.post('/admin/comments/:id/action', async (req, res) => {
    try {
        const { action } = req.body; // 'approve' or 'delete'

        if (action === 'delete') {
            await Comment.findByIdAndDelete(req.params.id);
        } else if (action === 'approve') {
            await Comment.findByIdAndUpdate(req.params.id, { is_approved: true });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
