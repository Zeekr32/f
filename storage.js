const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory and file exist
if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR);
}
if (!fs.existsSync(DB_FILE)) {
    const initialData = {
        cars: [],
        comments: [],
        settings: {
            show_investment: true,
            comments_enabled: true
        }
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
}

function readData() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading DB:", err);
        return { cars: [], comments: [], settings: {} };
    }
}

function writeData(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error("Error writing DB:", err);
        return false;
    }
}

module.exports = { readData, writeData };
