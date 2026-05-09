const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const Tile = require('./models/Tile');
const Estimate = require('./models/Estimate');
const User = require('./models/User');
const protect = require('./middleware/auth');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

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
app.post('/api/estimates', async (req, res) => {
    try {
        const estimate = new Estimate(req.body);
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
