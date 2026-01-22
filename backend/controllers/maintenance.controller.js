const sql = require("../config/db.js");
const Audit = require('../controllers/audit.controller'); // Helper to log

exports.resetSystem = (req, res) => {
    // Definimos las consultas en orden de dependencia (Foreign Keys)
    const queries = [
        "DELETE FROM observations",
        "DELETE FROM incidents",
        "DELETE FROM categories",
        "DELETE FROM departments",
        "ALTER TABLE observations AUTO_INCREMENT = 1",
        "ALTER TABLE incidents AUTO_INCREMENT = 1",
        "ALTER TABLE categories AUTO_INCREMENT = 1",
        "ALTER TABLE departments AUTO_INCREMENT = 1"
    ];

    // Ejecutar de forma secuencial
    const executeQuery = (index) => {
        if (index >= queries.length) {
            // Log action before sending response
            Audit.logAction(
                'SYSTEM_RESET',
                req.userId || null,
                'Restablecimiento completo del sistema (Datos e IDs purgados).',
                req.ip
            );

            return res.send({ message: "¡Sistema restablecido y contadores reiniciados exitosamente!" });
        }

        sql.query(queries[index], (err, result) => {
            if (err) {
                console.error("Error en mantenimiento paso " + index + ":", err);
                // Log failure too if desired, but let's stick to success for now
                return res.status(500).send({
                    message: "Error crítico durante el restablecimiento. Es posible que los datos estén parcialmente borrados.",
                    error: err.message
                });
            }
            executeQuery(index + 1);
        });
    };

    // Iniciar secuencia
    executeQuery(0);
};

exports.downloadBackup = async (req, res) => {
    try {
        const tables = ['users', 'departments', 'categories', 'incidents', 'observations', 'audit_logs'];
        const backupData = {
            timestamp: new Date().toISOString(),
            version: '1.0',
            tables: {}
        };

        const fetchTable = (tableName) => {
            return new Promise((resolve, reject) => {
                // Ensure we pass params array if db.query expects 3 arguments
                sql.query(`SELECT * FROM ${tableName}`, [], (err, rows) => {
                    if (err) reject(err);
                    else resolve({ name: tableName, data: rows });
                });
            });
        };

        const results = await Promise.all(tables.map(fetchTable));

        results.forEach(result => {
            backupData.tables[result.name] = result.data;
        });

        const fileName = `backup-sirsi-${new Date().toISOString().split('T')[0]}.json`;

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename=${fileName}`);
        res.send(JSON.stringify(backupData, null, 4));

        // Log action (using imported Audit helper)
        Audit.logAction('BACKUP_DOWNLOAD', req.userId, 'Descarga de respaldo completo de base de datos.', req.ip);

    } catch (error) {
        console.error("Error creating backup:", error);
        res.status(500).send({ message: "Error al generar el respaldo.", error: error.message });
    }
};

exports.cleanSessions = async (req, res) => {
    try {
        const query = "DELETE FROM token_blacklist WHERE expires_at < NOW()";

        sql.query(query, [], (err, result) => {
            if (err) {
                console.error("Error cleaning sessions:", err);
                return res.status(500).send({ message: "Error al limpiar sesiones.", error: err.message });
            }

            // Log action
            if (result.affectedRows > 0) {
                Audit.logAction(
                    'SESSION_CLEANUP',
                    req.userId,
                    `Limpieza de tokens expirados. ${result.affectedRows} registros eliminados.`,
                    req.ip
                );
            }

            res.send({
                message: "Limpieza de sesiones completada.",
                deletedCount: result.affectedRows
            });
        });
    } catch (error) {
        console.error("Error in cleanSessions:", error);
        res.status(500).send({ message: "Error interno del servidor." });
    }
};

exports.purgeUsers = async (req, res) => {
    try {
        // Delete all users who are NOT admin or superuser
        const query = "DELETE FROM users WHERE role NOT IN ('admin', 'superuser')";

        sql.query(query, [], (err, result) => {
            if (err) {
                console.error("Error purging users:", err);
                return res.status(500).send({ message: "Error al depurar usuarios.", error: err.message });
            }

            // Log action
            if (result.affectedRows > 0) {
                Audit.logAction(
                    'USER_PURGE',
                    req.userId,
                    `Depuración masiva de usuarios. ${result.affectedRows} usuarios eliminados (Admin/Superuser conservados).`,
                    req.ip
                );
            }

            res.send({
                message: "Depuración de usuarios completada.",
                deletedCount: result.affectedRows
            });
        });
    } catch (error) {
        console.error("Error in purgeUsers:", error);
        res.status(500).send({ message: "Error interno del servidor." });
    }
};
