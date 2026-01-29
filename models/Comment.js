const mongoose = require('mongoose');

const CommentSchema = new mongoose.Schema({
    car_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    nickname: { type: String, default: 'Anonim' },
    text: { type: String, required: true },
    is_approved: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Comment', CommentSchema);
