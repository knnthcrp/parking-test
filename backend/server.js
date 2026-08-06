const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

// Login mock (just finding user by username and password)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT id, username, role FROM users WHERE username = ? AND password = ?`, [username, password], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(401).json({ error: 'Invalid credentials' });
        
        // Log time in if staff
        if (row.role === 'STAFF') {
            const timeIn = new Date().toISOString();
            db.run(`INSERT INTO staff_logs (user_id, time_in) VALUES (?, ?)`, [row.id, timeIn], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ ...row, log_id: this.lastID });
            });
        } else {
            res.json(row);
        }
    });
});

app.post('/api/logout', (req, res) => {
    const { log_id } = req.body;
    if (log_id) {
        const timeOut = new Date().toISOString();
        db.run(`UPDATE staff_logs SET time_out = ? WHERE id = ?`, [timeOut, log_id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Logged out successfully' });
        });
    } else {
        res.json({ message: 'Logged out successfully' });
    }
});

// Parking Slots
app.get('/api/slots', (req, res) => {
    db.all(`
        SELECT p.*, l.plate_number, l.id as log_id
        FROM parking_slots p
        LEFT JOIN parking_logs l ON p.id = l.slot_id AND l.time_out IS NULL
        ORDER BY p.slot_number ASC
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Park Vehicle
app.post('/api/park', (req, res) => {
    const { slot_id, plate_number, vehicle_wheels, vehicle_brand, vehicle_color } = req.body;
    const timeIn = new Date().toISOString();
    
    db.run(`
        INSERT INTO parking_logs (slot_id, plate_number, vehicle_wheels, vehicle_brand, vehicle_color, time_in)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [slot_id, plate_number, vehicle_wheels, vehicle_brand, vehicle_color, timeIn], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        
        db.run(`UPDATE parking_slots SET status = 'OCCUPIED' WHERE id = ?`, [slot_id], (updateErr) => {
            if (updateErr) return res.status(500).json({ error: updateErr.message });
            res.json({ message: 'Vehicle parked successfully', log_id: this.lastID });
        });
    });
});

// Checkout Vehicle
app.post('/api/checkout', (req, res) => {
    const { log_id } = req.body;
    
    db.get(`SELECT * FROM parking_logs WHERE id = ?`, [log_id], (err, log) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!log) return res.status(404).json({ error: 'Log not found' });
        
        const timeOut = new Date();
        const timeIn = new Date(log.time_in);
        const durationMinutes = Math.ceil((timeOut - timeIn) / (1000 * 60));
        
        // Check for overnight (past 12 AM)
        let isOvernight = false;
        if (timeOut.getDate() !== timeIn.getDate() || timeOut.getMonth() !== timeIn.getMonth() || timeOut.getFullYear() !== timeIn.getFullYear()) {
             isOvernight = true;
        }

        // Sample logic for payment amount
        let ratePerHour = log.vehicle_wheels === 2 ? 20 : 50; // 20 for bikes, 50 for cars
        let hours = Math.ceil(durationMinutes / 60) || 1;
        let amount = hours * ratePerHour;
        if (isOvernight) {
            amount += 200; // Overnight fee
        }

        db.run(`
            UPDATE parking_logs 
            SET time_out = ?, duration_minutes = ?, is_overnight = ?, payment_amount = ? 
            WHERE id = ?
        `, [timeOut.toISOString(), durationMinutes, isOvernight, amount, log_id], (updateErr) => {
            if (updateErr) return res.status(500).json({ error: updateErr.message });
            
            db.run(`UPDATE parking_slots SET status = 'AVAILABLE' WHERE id = ?`, [log.slot_id], (slotErr) => {
                if (slotErr) return res.status(500).json({ error: slotErr.message });
                
                res.json({
                    message: 'Checkout successful',
                    receipt: {
                        plate_number: log.plate_number,
                        time_in: log.time_in,
                        time_out: timeOut.toISOString(),
                        duration_minutes: durationMinutes,
                        is_overnight: isOvernight,
                        amount: amount
                    }
                });
            });
        });
    });
});

// Dashboard Data
app.get('/api/dashboard', (req, res) => {
    db.all(`SELECT * FROM parking_logs WHERE time_out IS NOT NULL`, [], (err, logs) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const totalRevenue = logs.reduce((sum, log) => sum + (log.payment_amount || 0), 0);
        const totalVehicles = logs.length;

        res.json({
            revenue: totalRevenue,
            vehicles: totalVehicles,
            recent_logs: logs.slice(-20).reverse() // Last 20 logs
        });
    });
});

// All Logs
app.get('/api/logs', (req, res) => {
    db.all(`
        SELECT l.*, s.slot_number 
        FROM parking_logs l
        JOIN parking_slots s ON l.slot_id = s.id
        ORDER BY l.time_in DESC
    `, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

const PORT = process.env.PORT || 3001;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, () => {
        console.log(`Backend server running on port ${PORT}`);
    });
}

module.exports = app;
