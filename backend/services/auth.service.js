const sql = require("../config/db.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config/auth.config.js");

class AuthService {

    // Buscar usuario por email y validar pass
    async authenticate(email, password) {
        return new Promise((resolve, reject) => {
            const query = `
                SELECT u.*, d.name as department_name 
                FROM users u 
                LEFT JOIN departments d ON u.department_id = d.id 
                WHERE u.email = ?
            `;

            sql.query(query, [email], (err, results) => {
                if (err) return reject({ code: 500, message: "Error de servidor en DB" });

                const user = results[0];
                if (!user) return reject({ code: 404, message: "Usuario no encontrado" });

                const passwordIsValid = bcrypt.compareSync(password, user.password);
                if (!passwordIsValid) return reject({ code: 401, message: "Contraseña inválida" });

                // Generar Token
                const token = jwt.sign({ id: user.id, role: user.role }, config.secret, {
                    expiresIn: 86400 // 24 hours
                });

                resolve({
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    department_name: user.department_name,
                    accessToken: token
                });
            });
        });
    }

    async logout(token, userId) {
        return new Promise((resolve, reject) => {
            const query = "INSERT INTO token_blacklist (token, user_id, expires_at) VALUES (?, ?, NOW() + INTERVAL 24 HOUR)";
            sql.query(query, [token, userId], (err, result) => {
                if (err) return reject({ code: 500, message: "Error al invalidar token" });
                resolve(true);
            });
        });
    }
}

module.exports = new AuthService();
