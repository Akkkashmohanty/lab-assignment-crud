const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'tiger',
    database: 'grocery_db'
});

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Routes

// Serve HTML page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// CREATE - Add new grocery item
app.post('/api/groceries', (req, res) => {
    const { name, category, quantity, price, expiry_date } = req.body;
    
    const query = 'INSERT INTO groceries (name, category, quantity, price, expiry_date) VALUES (?, ?, ?, ?, ?)';
    
    db.query(query, [name, category, quantity, price, expiry_date], (err, result) => {
        if (err) {
            console.error('Error inserting grocery:', err);
            res.status(500).json({ error: 'Failed to add grocery item' });
            return;
        }
        res.status(201).json({ 
            message: 'Grocery item added successfully', 
            id: result.insertId 
        });
    });
});

// READ - Get all grocery items
app.get('/api/groceries', (req, res) => {
    const query = 'SELECT * FROM groceries ORDER BY created_at DESC';
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching groceries:', err);
            res.status(500).json({ error: 'Failed to fetch grocery items' });
            return;
        }
        res.json(results);
    });
});

// READ - Get single grocery item by ID
app.get('/api/groceries/:id', (req, res) => {
    const { id } = req.params;
    const query = 'SELECT * FROM groceries WHERE id = ?';
    
    db.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error fetching grocery:', err);
            res.status(500).json({ error: 'Failed to fetch grocery item' });
            return;
        }
        
        if (results.length === 0) {
            res.status(404).json({ error: 'Grocery item not found' });
            return;
        }
        
        res.json(results[0]);
    });
});

// UPDATE - Update grocery item
app.put('/api/groceries/:id', (req, res) => {
    const { id } = req.params;
    const { name, category, quantity, price, expiry_date } = req.body;
    
    const query = 'UPDATE groceries SET name = ?, category = ?, quantity = ?, price = ?, expiry_date = ? WHERE id = ?';
    
    db.query(query, [name, category, quantity, price, expiry_date, id], (err, result) => {
        if (err) {
            console.error('Error updating grocery:', err);
            res.status(500).json({ error: 'Failed to update grocery item' });
            return;
        }
        
        if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Grocery item not found' });
            return;
        }
        
        res.json({ message: 'Grocery item updated successfully' });
    });
});

// DELETE - Delete grocery item
app.delete('/api/groceries/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM groceries WHERE id = ?';
    
    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Error deleting grocery:', err);
            res.status(500).json({ error: 'Failed to delete grocery item' });
            return;
        }
        
        if (result.affectedRows === 0) {
            res.status(404).json({ error: 'Grocery item not found' });
            return;
        }
        
        res.json({ message: 'Grocery item deleted successfully' });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    db.end();
    process.exit();
});