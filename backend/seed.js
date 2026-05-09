require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Tile = require('./models/Tile');

const seedTiles = [
    {
        name: "Classic White Ceramic",
        material: "Ceramic",
        length: 2, // feet
        width: 2, // feet
        price: 1500,
        imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=500&q=60"
    },
    {
        name: "Matte Charcoal Porcelain",
        material: "Porcelain",
        length: 2,
        width: 2,
        price: 3200,
        imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=60"
    },
    {
        name: "Wood-Look Plank Tile",
        material: "Porcelain",
        length: 3,
        width: 0.5,
        price: 2500,
        imageUrl: "https://images.unsplash.com/photo-1543327663-8cc26be3905b?auto=format&fit=crop&w=500&q=60"
    },
    {
        name: "Blue Patterned Mosaic",
        material: "Ceramic",
        length: 1,
        width: 1,
        price: 1800,
        imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=500&q=60"
    },
    {
        name: "Carrara Marble Look",
        material: "Porcelain",
        length: 2,
        width: 4,
        price: 4500,
        imageUrl: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=500&q=60"
    },
    {
        name: "Rustic Terracotta",
        material: "Clay",
        length: 1,
        width: 1,
        price: 1200,
        imageUrl: "https://images.unsplash.com/photo-1601628828688-632f38a5a7d0?auto=format&fit=crop&w=500&q=60"
    }
];

const seedDB = async () => {
    try {
        await connectDB();

        // Delete existing items
        await Tile.deleteMany();
        console.log("Deleted existing tiles.");

        // Insert new seeded data
        await Tile.insertMany(seedTiles);
        console.log("Tiles properly seeded!");

        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedDB();
