const mongoose = require('mongoose');

const CarSchema = new mongoose.Schema({
    name: { type: String, required: true },
    status: { type: String, default: 'CHILL MODE' },
    specs: {
        hp: String,
        stage: String,
        engine: String,
        year: String,
        transmission: String,
        km: String
    },
    mods: {
        type: Map,
        of: String,
        default: {}
    },
    contacts: {
        instagram: String,
        whatsapp: String
    },
    image: String,
    gallery: [String],
    settings: {
        show_investment: { type: Boolean, default: true },
        comments_enabled: { type: Boolean, default: true }
    },
    stats: {
        scans: { type: Number, default: 0 },
        likes: { type: Number, default: 0 }
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Car', CarSchema);
