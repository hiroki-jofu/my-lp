const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// データベースのセットアップ
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the SQLite database.');
    // reservations テーブルが存在しない場合は作成
    db.run(`CREATE TABLE IF NOT EXISTS reservations (
        id TEXT PRIMARY KEY,
        teacher TEXT NOT NULL,
        consultationType TEXT NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        datetime TEXT NOT NULL
    )`);
});

// APIエンドポイント

// GET: すべての予約を取得
app.get('/api/reservations', (req, res) => {
    db.all('SELECT * FROM reservations', [], (err, rows) => {
        if (err) {
            res.status(500).json({ 'error': err.message });
            return;
        }
        res.json(rows);
    });
});

// POST: 新しい予約を作成
app.post('/api/reservations', (req, res) => {
    const { id, teacher, consultationType, name, email, datetime } = req.body;
    const sql = 'INSERT INTO reservations (id, teacher, consultationType, name, email, datetime) VALUES (?, ?, ?, ?, ?, ?)';
    db.run(sql, [id, teacher, consultationType, name, email, datetime], function(err) {
        if (err) {
            res.status(400).json({ 'error': err.message });
            return;
        }
        res.json({ 'id': id });
    });
});

// PUT: 予約を更新
app.put('/api/reservations/:id', (req, res) => {
    const { teacher, consultationType, name, email, datetime } = req.body;
    const sql = `UPDATE reservations SET 
                    teacher = ?,
                    consultationType = ?,
                    name = ?,
                    email = ?,
                    datetime = ?
                 WHERE id = ?`;
    db.run(sql, [teacher, consultationType, name, email, datetime, req.params.id], function(err) {
        if (err) {
            res.status(400).json({ 'error': err.message });
            return;
        }
        res.json({ 'updated': this.changes });
    });
});

// DELETE: 予約を削除
app.delete('/api/reservations/:id', (req, res) => {
    const sql = 'DELETE FROM reservations WHERE id = ?';
    db.run(sql, req.params.id, function(err) {
        if (err) {
            res.status(400).json({ 'error': err.message });
            return;
        }
        res.json({ 'deleted': this.changes });
    });
});

// 静的ファイルを提供 (index.html)
app.use(express.static('.'));

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}/`);
});
