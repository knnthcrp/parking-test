const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'parking.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            password TEXT,
            role TEXT
        )`, (err) => {
            if (!err) {
                // Insert default users
                db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES ('superadmin', 'password', 'SUPER ADMIN')`);
                db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES ('admin', 'password', 'ADMIN')`);
                db.run(`INSERT OR IGNORE INTO users (username, password, role) VALUES ('staff1', 'password', 'STAFF')`);
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS staff_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            time_in TEXT,
            time_out TEXT,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )`);

        db.run(`CREATE TABLE IF NOT EXISTS parking_slots (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slot_number TEXT UNIQUE,
            location TEXT,
            status TEXT DEFAULT 'AVAILABLE'
        )`, (err) => {
            if (!err) {
                // Seed parking slots
                for (let i = 1; i <= 20; i++) {
                    const location = i <= 10 ? 'Level 1' : 'Level 2';
                    const slotNumber = `A${i.toString().padStart(2, '0')}`;
                    db.run(`INSERT OR IGNORE INTO parking_slots (slot_number, location, status) VALUES (?, ?, 'AVAILABLE')`, [slotNumber, location]);
                }
            }
        });

        db.run(`CREATE TABLE IF NOT EXISTS parking_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            slot_id INTEGER,
            plate_number TEXT,
            vehicle_wheels INTEGER,
            vehicle_brand TEXT,
            vehicle_color TEXT,
            time_in TEXT,
            time_out TEXT,
            duration_minutes INTEGER,
            is_overnight BOOLEAN,
            payment_amount REAL,
            FOREIGN KEY (slot_id) REFERENCES parking_slots (id)
        )`);
    }
});

module.exports = db;
