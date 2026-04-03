const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const Parser = require('rss-parser');

const app = express();
const PORT = process.env.PORT || 4001;
const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'intel.db');
const parser = new Parser();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Ensure Database exists
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR);
const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) console.error('DB Error:', err.message);
    else console.log('Connected to Cyber-Brief SQLite DB.');
});

// Database Schema
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS articles (
        guid TEXT PRIMARY KEY,
        title TEXT,
        link TEXT,
        snippet TEXT,
        source TEXT,
        pubDate INTEGER,
        status TEXT DEFAULT 'unread' -- 'unread', 'read', 'saved'
    )`);
});

// Pre-configured Intel Feeds
const FEEDS = [
    { name: 'CISA Alerts', url: 'https://www.cisa.gov/cybersecurity-advisories/all.xml' },
    { name: 'BleepingComputer', url: 'https://www.bleepingcomputer.com/feed/' },
    { name: 'The Hacker News', url: 'https://feeds.feedburner.com/TheHackersNews' }
];

// Aggregation Engine
async function fetchIntel() {
    console.log("Initiating tactical RSS sweep...");
    for (const feed of FEEDS) {
        try {
            const parsed = await parser.parseURL(feed.url);
            for (const item of parsed.items) {
                // Ensure unique ID (guid or link as fallback)
                const guid = item.guid || item.id || item.link;
                const timestamp = item.pubDate ? new Date(item.pubDate).getTime() : Date.now();
                const snippet = item.contentSnippet || item.summary || item.content || "No intel snippet available.";
                
                // Insert only if not exists (using INSERT OR IGNORE)
                const stmt = db.prepare(`INSERT OR IGNORE INTO articles 
                    (guid, title, link, snippet, source, pubDate, status) 
                    VALUES (?, ?, ?, ?, ?, ?, 'unread')`);
                
                stmt.run(guid, item.title, item.link, snippet, feed.name, timestamp);
                stmt.finalize();
            }
            console.log("Sweep complete for [" + feed.name + "].");
        } catch (err) {
            console.error("Failed to parse feed [" + feed.name + "]: " + err.message);
        }
    }
    console.log("Tactical sweep finished.");
}

// Initial sweep on boot
setTimeout(fetchIntel, 2000);
// Recurring sweep every 60 minutes
setInterval(fetchIntel, 60 * 60 * 1000);

// API Routes
app.get('/api/articles', (req, res) => {
    // Only return unread or saved articles, ordered by newest first
    db.all(`SELECT * FROM articles WHERE status IN ('unread', 'saved') ORDER BY pubDate DESC LIMIT 100`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.put('/api/articles/:guid/status', (req, res) => {
    const { status } = req.body; // 'read' or 'saved' or 'unread'
    db.run(`UPDATE articles SET status = ? WHERE guid = ?`, [status, req.params.guid], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.post('/api/force-update', async (req, res) => {
    await fetchIntel();
    res.json({ success: true });
});

// Start Target
app.listen(PORT, '0.0.0.0', () => {
    console.log("Cyber-Brief API running on port " + PORT);
});
