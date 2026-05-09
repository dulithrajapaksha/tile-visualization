const mongoose = require('mongoose');

const tileSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    material: {
        type: String,
        required: true,
        default: 'Ceramic',
    },
    length: {
        type: Number,
        required: true,
        // in mm or feet, based on catalog it says 600x600 mm or feet in calculator
        // keeping it generic
    },
    width: {
        type: Number,
        required: true,
    },
    price: {
        type: Number,
        required: true,
        // in LKR
    },
    imageUrl: {
        type: String,
        // URL to an image for catalog preview
    },
}, { timestamps: true });

module.exports = mongoose.model('Tile', tileSchema);
