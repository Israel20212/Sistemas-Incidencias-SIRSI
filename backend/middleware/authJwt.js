const jwt = require("jsonwebtoken");
const config = require("../config/auth.config.js");

verifyToken = (req, res, next) => {
    let token = req.headers["x-access-token"] || req.headers["authorization"];

    if (!token) {
        return res.status(403).send({
            message: "No token provided!"
        });
    }

    // Handle Bearer token format
    if (token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }

    // CHECK BLACKLIST FIRST
    const sql = require("../config/db.js");
    const query = "SELECT * FROM token_blacklist WHERE token = ?";

    // Note: We use the callback style here to match existing project patterns, 
    // though async/await would be cleaner in a full refactor.
    sql.get(query, [token], (err, row) => {
        if (err) {
            console.error("Blacklist check error:", err);
            // On DB error, we arguably shouldn't allow access, or fail safe? 
            // Failing closed (deny) is safer.
            return res.status(500).send({ message: "Error verifying token status." });
        }

        if (row) {
            // Token IS in blacklist
            return res.status(401).send({
                message: "Unauthorized! Token has been invalidated (Logout)."
            });
        }

        // If not blacklisted, verify signature
        jwt.verify(token, config.secret, (err, decoded) => {
            if (err) {
                return res.status(401).send({
                    message: "Unauthorized!"
                });
            }
            req.userId = decoded.id;
            req.userRole = decoded.role; // Extract role from token to avoid DB lookups
            req.token = token; // Make token available for logout controller
            next();
        });
    });
};

isAdmin = (req, res, next) => {
    if (req.userRole && (req.userRole === 'admin' || req.userRole === 'superuser')) {
        next();
        return;
    }
    // Fallback? No, if token is valid, role is there. If token is old (pre-update), role might be undefined.
    // For safety during migration, we could keep the DB check as fallback or just require re-login.
    // Given this is development/maintenance task: Force re-login logic by failing if undefined?
    // Let's implement safe fallback to DB if undefined (for old tokens)

    if (req.userRole) {
        res.status(403).send({ message: "¡Se requiere rol de Administrador!" });
        return;
    }

    // Legacy Support: If role not in token, check DB
    const sql = require("../config/db.js");
    sql.get("SELECT role FROM users WHERE id = ?", [req.userId], (err, user) => {
        if (err) {
            res.status(500).send({ message: "Error verificando rol de usuario." });
            return;
        }

        if (user && (user.role === 'admin' || user.role === 'superuser')) {
            next();
            return;
        }

        res.status(403).send({ message: "¡Se requiere rol de Administrador!" });
    });
};

isSuperUser = (req, res, next) => {
    if (req.userRole === 'superuser') {
        next();
        return;
    }

    if (req.userRole) { // If role is present but not superuser
        res.status(403).send({ message: "¡Se requiere rol de Super Usuario!" });
        return;
    }

    // Legacy DB Check
    const sql = require("../config/db.js");
    sql.get("SELECT role FROM users WHERE id = ?", [req.userId], (err, user) => {
        if (err) {
            res.status(500).send({ message: "Error verificando rol de usuario." });
            return;
        }

        if (user && user.role === 'superuser') {
            next();
            return;
        }

        res.status(403).send({ message: "¡Se requiere rol de Super Usuario!" });
    });
};

const authJwt = {
    verifyToken: verifyToken,
    isAdmin: isAdmin,
    isSuperUser: isSuperUser
};

module.exports = authJwt;
