const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

// Connect to MariaDB
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // replace with your MariaDB username
    password: 'isaaa07',  // replace with your MariaDB password
    database: 'user_auth'
});

db.connect(err => {
    if (err) {
        console.log('Database connection failed:', err);
    } else {
        console.log('MariaDB Connected!');
    }
});

// Register route
app.post('/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.json({ success: false, message: 'All fields are required!' });
    }

    // Check if user exists
    db.query('SELECT * FROM users WHERE username = ? OR email = ?', [username, email], async (err, results) => {
        if (err) return res.json({ success: false, message: 'Database error' });
        if (results.length > 0) return res.json({ success: false, message: 'User already exists' });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        db.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword], (err) => {
            if (err) return res.json({ success: false, message: 'Database error' });
            return res.json({ success: true, message: 'Registration successful!' });
        });
    });
});

// Login route
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({ success: false, message: 'All fields are required!' });
    }

    db.query('SELECT * FROM users WHERE username = ?', [username], async (err, results) => {
        if (err) return res.json({ success: false, message: 'Database error' });
        if (results.length === 0) return res.json({ success: false, message: 'Invalid username or password' });

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if (match) {
            return res.json({ success: true, message: 'Login successful!' });
        } else {
            return res.json({ success: false, message: 'Invalid username or password' });
        }
    });
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
