const { verifyToken } = require("../middleware/authJwt");
const controller = require("../controllers/report.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header(
            "Access-Control-Allow-Headers",
            "x-access-token, Origin, Content-Type, Accept"
        );
        next();
    });

    // Custom Middleware to check Admin or SuperUser directly inline for simplicity
    const isAdminOrSuperUser = (req, res, next) => {
        const sql = require("../config/db.js");
        sql.get("SELECT role FROM users WHERE id = ?", [req.userId], (err, user) => {
            if (err) return res.status(500).send({ message: "Error verificando rol." });
            if (user && (user.role === 'admin' || user.role === 'superuser')) {
                next();
            } else {
                res.status(403).send({ message: "Se requiere rol de Administrador o SuperUsuario." });
            }
        });
    };

    app.get("/api/reports/excel", [verifyToken, isAdminOrSuperUser], controller.exportExcel);
    app.get("/api/reports/csv", [verifyToken, isAdminOrSuperUser], controller.exportExcel); // Legacy/Fallback Support
    app.get("/api/reports/pdf", [verifyToken, isAdminOrSuperUser], controller.exportPDF);
};
