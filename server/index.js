const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { setupDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        cb(null, uuidv4() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

let db;

setupDb().then(database => {
    db = database;
    console.log('Database connected');
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
    const { email, publicKey, encryptedPrivateKey } = req.body;
    try {
        await db.run(
            'INSERT INTO users (email, publicKey, encryptedPrivateKey) VALUES (?, ?, ?)',
            [email, publicKey, encryptedPrivateKey]
        );
        res.json({ success: true });
    } catch (error) {
        res.status(400).json({ error: 'User already exists' });
    }
});

app.post('/api/auth/login', async (req, res) => {
    const { email } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (user) {
        res.json({
            email: user.email,
            publicKey: user.publicKey,
            encryptedPrivateKey: user.encryptedPrivateKey
        });
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// File Routes
app.post('/api/files/upload', upload.single('file'), async (req, res) => {
    const { fileName, size, ownerEmail, encryptedKey } = req.body;
    const user = await db.get('SELECT id FROM users WHERE email = ?', [ownerEmail]);
    
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.run(
        'INSERT INTO files (fileName, storagePath, fileSize, ownerId, encryptedKey) VALUES (?, ?, ?, ?, ?)',
        [fileName, req.file.filename, size, user.id, encryptedKey]
    );

    res.json({ success: true });
});

app.get('/api/files', async (req, res) => {
    const { email } = req.query;
    const user = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (!user) return res.json([]);

    const files = await db.all('SELECT * FROM files WHERE ownerId = ?', [user.id]);
    res.json(files);
});

app.get('/api/files/download/:id', async (req, res) => {
    const file = await db.get('SELECT * FROM files WHERE id = ?', [req.params.id]);
    if (!file) return res.status(404).send('File not found');

    const filePath = path.join(uploadsDir, file.storagePath);
    res.download(filePath, file.fileName);
});

app.post('/api/files/delete/:id', async (req, res) => {
    const file = await db.get('SELECT * FROM files WHERE id = ?', [req.params.id]);
    if (!file) return res.status(404).json({ error: 'File not found' });

    const filePath = path.join(uploadsDir, file.storagePath);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    await db.run('DELETE FROM files WHERE id = ?', [req.params.id]);
    res.json({ success: true });
});

// Group Routes
app.post('/api/groups', async (req, res) => {
    const { name, ownerEmail, encryptedPrivateKey } = req.body;
    const user = await db.get('SELECT id FROM users WHERE email = ?', [ownerEmail]);
    if (!user) return res.status(404).json({ error: 'User not found' });

    await db.run(
        'INSERT INTO groups (name, ownerId, encryptedPrivateKey) VALUES (?, ?, ?)',
        [name, user.id, encryptedPrivateKey]
    );
    res.json({ success: true });
});

app.get('/api/groups', async (req, res) => {
    const { email } = req.query;
    const user = await db.get('SELECT id FROM users WHERE email = ?', [email]);
    if (!user) return res.json([]);

    const groups = await db.all('SELECT * FROM groups WHERE ownerId = ?', [user.id]);
    res.json(groups);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
