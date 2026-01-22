const sql = require("./config/db.js");

console.log("Iniciando sembrado rápido...");

const seeds = [
    `INSERT IGNORE INTO categories (id, name) VALUES (1, 'Hardware')`,
    `INSERT IGNORE INTO departments (id, name) VALUES (1, 'Sistemas')`
];

let completed = 0;

seeds.forEach(query => {
    sql.query(query, (err, res) => {
        if (err) {
            console.error("Error ejecutando:", query, err);
        } else {
            console.log("Éxito:", query);
        }
        completed++;
        if (completed === seeds.length) {
            console.log("Sembrado terminado. Presiona Ctrl+C para salir.");
            process.exit();
        }
    });
});
