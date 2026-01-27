const mysql = require("mysql2");
const path = require('path');
const dotenv = require("dotenv");

// Load .env from backend directory explicitly
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Create a connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "sirsi_db",
    // SSL configuration: Only enable if explicitly set (Cloud DBs) or default to false for local.
    ssl: process.env.DB_SSL === 'true' ? {
        rejectUnauthorized: false
    } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
});

console.log(`Intentando conectar a DB en: ${process.env.DB_HOST || "localhost"}`);

console.log("Connecting to MySQL Database...");

// Export the pool wrapper to match the previous API (roughly)
// We wrap .query to ensure it has a similar signature (query, params, callback)
const db = {};

db.query = (sql, params, callback) => {
    pool.query(sql, params, callback);
};

// Aliases for compatibility with the existing code structure (sqlite3 used .run, .all, .get)
// In MySQL, .query handles all of these.

db.run = (sql, params, callback) => {
    pool.query(sql, params, function (err, results, fields) {
        // SQLite's .run has 'this.lastID' and 'this.changes' in the callback context.
        // We need to mimic this for 'mysql2' if we want to minimize refactoring,
        // BUT 'mysql2' passes results as the second argument.
        // We will call the callback with (err, results).
        // The calling code expects 'this.lastID' inside the callback if it used function() {}.
        // However, converting arrow functions to regular functions in controllers/models is cleaner.
        // For now, let's just use pool.query directly in all models during refactoring.
        // So this alias might not be fully sufficient if we don't refactor the models.
        // PLAN: We are refactoring models anyway, so we will use db.query everywhere.
        if (callback) callback.call(this, err, results);
    });
};

db.all = (sql, params, callback) => {
    pool.query(sql, params, callback);
};

db.get = (sql, params, callback) => {
    pool.query(sql, params, (err, results) => {
        if (err) return callback(err, null);
        // SQLite .get returns a single row object, MySQL returns an array.
        const row = results && results.length > 0 ? results[0] : null;
        callback(null, row);
    });
};

// Direct access to pool if needed
db.pool = pool;

module.exports = db;
