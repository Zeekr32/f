const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Car = require('./models/Car');
const Comment = require('./models/Comment');
require('dotenv').config();

const DB_FILE = path.join(__dirname, 'data', 'db.json');

async function migrate() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB for migration...');

        if (!fs.existsSync(DB_FILE)) {
            console.log('No db.json found. Nothing to migrate.');
            process.exit(0);
        }

        const data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
        console.log(`Found ${data.cars.length} cars to migrate...`);

        for (const oldCar of data.cars) {
            // Check if already exists by name (simple check)
            const exists = await Car.findOne({ name: oldCar.name });
            if (exists) {
                console.log(`Car "${oldCar.name}" already exists, skipping.`);
                continue;
            }

            const newCar = new Car({
                name: oldCar.name,
                status: oldCar.status,
                specs: oldCar.specs,
                mods: oldCar.mods,
                contacts: oldCar.contacts,
                image: oldCar.image,
                gallery: oldCar.gallery,
                settings: oldCar.settings,
                stats: oldCar.stats,
                createdAt: oldCar.createdAt
            });

            await newCar.save();
            console.log(`Migrated car: ${oldCar.name}`);
        }

        console.log('Migration completed successfully! ✅');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed ❌:', err);
        process.exit(1);
    }
}

migrate();
