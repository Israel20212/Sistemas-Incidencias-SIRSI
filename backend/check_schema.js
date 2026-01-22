const sql = require("./config/db.js");

console.log("Revisando esquema de tablas...");

const tables = ['users', 'departments'];
let completed = 0;

tables.forEach(table => {
    sql.query(`DESCRIBE ${table}`, (err, rows) => {
        if (err) {
            console.error(`Error describiendo ${table}:`, err.message);
        } else {
            console.log(`\n--- COLUMNAS DE ${table.toUpperCase()} ---`);
            rows.forEach(col => {
                console.log(`${col.Field} (${col.Type})`);
            });
        }
        completed++;
        if (completed === tables.length) process.exit();
    });
});
