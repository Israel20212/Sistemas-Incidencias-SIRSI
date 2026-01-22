const sql = require("./config/db.js");
const bcrypt = require("bcryptjs");

console.log("Creando Super Usuario...");

// Hash de la contraseña '123456'
const passwordHash = bcrypt.hashSync("123456", 8);

// Insertar o Actualizar SuperUsuario
const query = `
    INSERT INTO users (id, name, email, password, role, department_id) 
    VALUES (999, 'Super Admin', 'admin@sirsi.com', ?, 'superuser', 1)
    ON DUPLICATE KEY UPDATE password = ?, role = 'superuser';
`;

sql.query(query, [passwordHash, passwordHash], (err, res) => {
    if (err) {
        console.error("Error creando admin:", err);
    } else {
        console.log("¡ÉXITO! Super Usuario creado/actualizado.");
        console.log("Email: admin@sirsi.com");
        console.log("Password: 123456");
    }
    process.exit();
});
