const sql = require("../config/db.js");
const bcrypt = require("bcryptjs");

// Listar todos los usuarios
exports.findAll = (req, res) => {
    // JOIN con departments para obtener el nombre del área
    const query = `
        SELECT u.id, u.name, u.email, u.role, u.department_id, d.name as department_name, u.created_at 
        FROM users u 
        LEFT JOIN departments d ON u.department_id = d.id
    `;

    sql.query(query, (err, users) => {
        if (err) {
            return res.status(500).send({
                message: err.message || "Ocurrió un error al obtener los usuarios."
            });
        }
        res.send(users);
    });
};

// Crear usuario (Solo SuperUser)
exports.create = (req, res) => {
    if (!req.body.name || !req.body.email || !req.body.password || !req.body.role) {
        return res.status(400).send({ message: "El contenido no puede estar vacío." });
    }

    const newUser = {
        name: req.body.name,
        email: req.body.email,
        password: bcrypt.hashSync(req.body.password, 8),
        role: req.body.role,
        department_id: req.body.department_id || null // Puede ser null
    };

    sql.query("INSERT INTO users SET ?", newUser, (err, resDB) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).send({ message: "El correo electrónico ya está registrado." });
            }
            return res.status(500).send({
                message: err.message || "Ocurrió un error al crear el usuario."
            });
        }
        // Devolvemos el usuario creado, incluyendo el department_id (pero frontend recargará la lista o necesitará el nombre)
        res.send({ id: resDB.insertId, ...newUser, password: null });
    });
};

// Actualizar usuario
exports.update = (req, res) => {
    if (!req.body) {
        return res.status(400).send({ message: "El contenido no puede estar vacío." });
    }

    const userId = req.params.id;
    let query = "UPDATE users SET name = ?, email = ?, role = ?, department_id = ? WHERE id = ?";
    let params = [req.body.name, req.body.email, req.body.role, req.body.department_id || null, userId];

    // Si también se envía contraseña, la actualizamos
    if (req.body.password && req.body.password.trim() !== "") {
        query = "UPDATE users SET name = ?, email = ?, role = ?, department_id = ?, password = ? WHERE id = ?";
        params = [req.body.name, req.body.email, req.body.role, req.body.department_id || null, bcrypt.hashSync(req.body.password, 8), userId];
    }

    sql.query(query, params, (err, resDB) => {
        if (err) {
            return res.status(500).send({
                message: "Error actualizando usuario con id " + userId
            });
        }
        if (resDB.affectedRows == 0) {
            return res.status(404).send({ message: `No se encontró usuario con id ${userId}.` });
        }
        res.send({ message: "Usuario actualizado correctamente." });
    });
};

// Eliminar usuario
exports.delete = (req, res) => {
    const userId = req.params.id;

    if (userId == req.userId) {
        return res.status(400).send({ message: "No puedes eliminar tu propia cuenta." });
    }

    sql.query("DELETE FROM users WHERE id = ?", [userId], (err, resDB) => {
        if (err) {
            return res.status(500).send({
                message: "No se pudo eliminar el usuario con id " + userId
            });
        }
        if (resDB.affectedRows == 0) {
            return res.status(404).send({ message: `No se encontró usuario con id ${userId}.` });
        }
        res.send({ message: "Usuario eliminado correctamente!" });
    });
};
