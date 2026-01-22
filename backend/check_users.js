const sql = require("./config/db.js");

console.log("Consultando usuarios...");

const query = "SELECT id, name, email, role FROM users";

sql.query(query, (err, rows) => {
    if (err) {
        console.error("Error consultando BD:", err);
    } else {
        if (rows.length === 0) {
            console.log("¡LA TABLA DE USUARIOS ESTÁ VACÍA!");
        } else {
            console.log("--- USUARIOS ENCONTRADOS ---");
            rows.forEach(u => {
                console.log(`Email: ${u.email} | Rol: ${u.role} | Nombre: ${u.name}`);
            });
            console.log("----------------------------");
        }
    }
    process.exit();
});
