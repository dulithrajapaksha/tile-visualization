const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/db');
const Tile = require('./models/Tile');
const Estimate = require('./models/Estimate');
const User = require('./models/User');
const protect = require('./middleware/auth');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Configure Multer for File Uploads
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`);
    }
});
const upload = multer({ storage });

app.use(cors());
app.use(express.json());

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
    res.send('Backend Server is running');
});

// Basic Route for Catalog Testing
app.get('/api/tiles', async (req, res) => {
    try {
        const tiles = await Tile.find({});
        res.json(tiles);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// Route to Add a New Custom Tile
app.post('/api/tiles', protect, upload.single('image'), async (req, res) => {
    try {
        const { name, material, length, width, price } = req.body;
        
        let imageUrl = '';
        if (req.file) {
            // Construct full URL for the image
            const protocol = req.protocol;
            const host = req.get('host');
            imageUrl = `${protocol}://${host}/uploads/${req.file.filename}`;
        } else {
            return res.status(400).json({ message: 'No image file uploaded' });
        }

        const tile = new Tile({
            name,
            material: material || 'Custom',
            length: parseFloat(length),
            width: parseFloat(width),
            price: parseFloat(price),
            imageUrl
        });

        const savedTile = await tile.save();
        res.status(201).json(savedTile);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Route to Delete a Custom Tile
app.delete('/api/tiles/:id', protect, async (req, res) => {
    try {
        const tile = await Tile.findById(req.params.id);
        if (!tile) {
            return res.status(404).json({ message: 'Tile not found' });
        }

        // Delete the image file from the server
        if (tile.imageUrl) {
            // Extract the filename from the URL
            const filename = tile.imageUrl.split('/uploads/')[1];
            if (filename) {
                const filePath = path.join(__dirname, 'uploads', filename);
                fs.unlink(filePath, (err) => {
                    if (err && err.code !== 'ENOENT') {
                        console.error('Failed to delete image file:', err);
                    }
                });
            }
        }

        // Delete the tile record from DB
        await Tile.findByIdAndDelete(req.params.id);
        res.json({ message: 'Tile removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Auth Routes
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';

app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword });
        await user.save();

        const payload = { user: { id: user.id } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
        });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

        const payload = { user: { id: user.id } };
        jwt.sign(payload, JWT_SECRET, { expiresIn: '5h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
        });
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Route to save an Estimate
app.post('/api/estimates', protect, async (req, res) => {
    try {
        const estimateData = {
            ...req.body,
            userId: req.user.id
        };
        const estimate = new Estimate(estimateData);
        const savedEstimate = await estimate.save();
        res.status(201).json(savedEstimate);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// Route to fetch saved Estimates (Protected)
app.get('/api/estimates', protect, async (req, res) => {
    try {
        const estimates = await Estimate.find({ userId: req.user.id }).populate('tileId');
        res.json(estimates);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
