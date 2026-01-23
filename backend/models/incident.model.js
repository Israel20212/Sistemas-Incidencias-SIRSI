const sql = require("../config/db.js");

// Constructor de la Incidencia
const Incident = function (incident) {
    this.title = incident.title;
    this.description = incident.description;
    this.status = incident.status;
    this.priority = incident.priority;
    this.user_id = incident.user_id;
    this.department_id = incident.department_id;
    this.category_id = incident.category_id;
};

// Crear nueva Incidencia en BD
// Crear nueva Incidencia en BD
Incident.create = (newIncident, result) => {
    // Usamos queries parametrizados (?) para evitar inyección SQL
    const query = `INSERT INTO incidents (title, description, status, priority, user_id, department_id, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const params = [
        newIncident.title,
        newIncident.description,
        newIncident.status,
        newIncident.priority,
        newIncident.user_id,
        newIncident.department_id,
        newIncident.category_id
    ];

    sql.query(query, params, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log("incidencia creada: ", { id: res.insertId, ...newIncident });
        result(null, { id: res.insertId, ...newIncident });
    });
};

// Obtener todas las Incidencias (Vista Admin)
Incident.getAll = (result) => {
    // JOINs necesarios para traer los nombres (Autor, Departamento, Categoría) en lugar de solo IDs
    const query = `
        SELECT i.*, u.name as author_name, d.name as department_name, c.name as category_name
        FROM incidents i 
        LEFT JOIN users u ON i.user_id = u.id 
        LEFT JOIN departments d ON i.department_id = d.id
        LEFT JOIN categories c ON i.category_id = c.id
        ORDER BY i.created_at DESC
    `;
    sql.query(query, [], (err, rows) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, rows);
    });
};

// Obtener Incidencias de un Usuario específico
Incident.getAllByUser = (userId, result) => {
    // Misma query con JOINs pero filtrada por WHERE i.user_id = ?
    const query = `
        SELECT i.*, u.name as author_name, d.name as department_name, c.name as category_name
        FROM incidents i 
        LEFT JOIN users u ON i.user_id = u.id 
        LEFT JOIN departments d ON i.department_id = d.id
        LEFT JOIN categories c ON i.category_id = c.id
        WHERE i.user_id = ?
        ORDER BY i.created_at DESC
    `;
    sql.query(query, [userId], (err, rows) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, rows);
    });
};

// Buscar Incidencia por ID
Incident.findById = (id, result) => {
    const query = `
        SELECT i.*, u.name as author_name, d.name as department_name, c.name as category_name
        FROM incidents i 
        LEFT JOIN users u ON i.user_id = u.id 
        LEFT JOIN departments d ON i.department_id = d.id
        LEFT JOIN categories c ON i.category_id = c.id
        WHERE i.id = ?
    `;
    sql.query(query, [id], (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }

        if (res.length) {
            result(null, res[0]);
            return;
        }

        // no encontrado
        result({ kind: "not_found" }, null);
    });
};

// Actualizar Incidencia por ID
Incident.updateById = (id, incident, result) => {
    let fields = [];
    let params = [];

    // Construir query dinámica basada en los campos que NO sean undefined
    if (incident.title !== undefined) { 
        fields.push("title = ?"); 
        params.push(incident.title); 
    }
    if (incident.description !== undefined) { 
        fields.push("description = ?"); 
        params.push(incident.description); 
    }
    if (incident.status !== undefined) { 
        fields.push("status = ?"); 
        params.push(incident.status); 
    }
    if (incident.priority !== undefined) { 
        fields.push("priority = ?"); 
        params.push(incident.priority); 
    }
    if (incident.category_id !== undefined) { 
        fields.push("category_id = ?"); 
        params.push(incident.category_id); 
    }
    if (incident.department_id !== undefined) { 
        fields.push("department_id = ?"); 
        params.push(incident.department_id); 
    }

    // Si no hay campos para actualizar, retornar error o éxito vacío
    if (fields.length === 0) {
        console.log("No fields to update");
        result(null, { id: id, message: "No data to update" });
        return;
    }

    // Agregar fecha de actualización automática
    fields.push("updated_at = CURRENT_TIMESTAMP");

    const query = `UPDATE incidents SET ${fields.join(', ')} WHERE id = ?`;
    params.push(id);

    sql.query(query, params, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }

        if (res.affectedRows == 0) {
            // no encontrado
            result({ kind: "not_found" }, null);
            return;
        }

        console.log("incidencia actualizada: ", { id: id, ...incident });
        result(null, { id: id, ...incident });
    });
};

// Eliminar Incidencia
Incident.remove = (id, result) => {
    // Primero eliminamos las observaciones asociadas para evitar huérfanos (Borrado en Cascada manual)
    const sqlObs = "DELETE FROM observations WHERE incident_id = ?";
    sql.query(sqlObs, id, (err) => {
        if (err) {
            console.log("error borrando observaciones asociadas: ", err);
            // Podríamos retornar error, pero proseguimos a borrar la incidencia principal
        }

        sql.query("DELETE FROM incidents WHERE id = ?", id, (err, res) => {
            if (err) {
                console.log("error: ", err);
                result(err, null);
                return;
            }

            if (res.affectedRows == 0) {
                // no encontrado
                result({ kind: "not_found" }, null);
                return;
            }

            console.log("incidencia eliminada con id: ", id);
            result(null, { id: id });
        });
    });

};

// Obtener estadísticas de estatus
Incident.getStats = (userId, isAdmin, result) => {
    let query = "SELECT status, COUNT(*) as count FROM incidents";
    let params = [];

    if (!isAdmin) {
        query += " WHERE user_id = ?";
        params.push(userId);
    }

    query += " GROUP BY status";

    sql.query(query, params, (err, rows) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, rows);
    });
};

module.exports = Incident;
