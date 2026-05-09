const mongoose = require('mongoose');

const estimateSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        // Optional for now if guest users can calculate
    },
    tileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tile',
    },
    roomLength: {
        type: Number,
        required: true,
    },
    roomWidth: {
        type: Number,
        required: true,
    },
    wastagePercentage: {
        type: Number,
        default: 10,
    },
    totalTilesNeeded: {
        type: Number,
        required: true,
    },
    estimatedCost: {
        type: Number,
        required: true,
    },
}, { timestamps: true });

module.exports = mongoose.model('Estimate', estimateSchema);
