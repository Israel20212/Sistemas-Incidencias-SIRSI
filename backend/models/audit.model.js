const db = require('../config/db'); // Assuming this exports a pool wrapper with .query(sql, params, cb)

const Audit = {
    // Log an action
    logAction: (action, userId, details, ipAddress) => {
        return new Promise((resolve, reject) => {
            const query = 'INSERT INTO audit_logs (action, user_id, details, ip_address) VALUES (?, ?, ?, ?)';
            db.query(query, [action, userId || null, details || '', ipAddress || null], (err, result) => {
                if (err) {
                    console.error("Error logging action:", err);
                    // Resolve independently to avoid breaking the main flow
                    resolve(null);
                } else {
                    resolve(result);
                }
            });
        });
    },

    // Get logs
    getAll: (limit = 100) => {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT a.*, u.name as user_name, u.email as user_email 
                FROM audit_logs a 
                LEFT JOIN users u ON a.user_id = u.id 
                ORDER BY a.created_at DESC 
                LIMIT ?
            `;
            db.query(query, [limit], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
    }
};

module.exports = Audit;
