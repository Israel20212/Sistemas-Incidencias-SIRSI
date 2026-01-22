const sql = require("../config/db.js");

const Observation = function (observation) {
    this.incident_id = observation.incident_id;
    this.user_id = observation.user_id;
    this.comment = observation.comment;
};

Observation.create = (newObservation, result) => {
    const query = "INSERT INTO observations (incident_id, user_id, comment) VALUES (?, ?, ?)";
    const params = [newObservation.incident_id, newObservation.user_id, newObservation.comment];

    sql.query(query, params, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, { id: res.insertId, ...newObservation });
    });
};

Observation.getAllByIncidentId = (incidentId, result) => {
    const query = `
        SELECT o.*, u.name as author_name, u.role as author_role
        FROM observations o
        LEFT JOIN users u ON o.user_id = u.id
        WHERE o.incident_id = ?
        ORDER BY o.created_at DESC
    `;
    sql.query(query, [incidentId], (err, rows) => {
        if (err) {
            console.log("error: ", err);
            result(null, err);
            return;
        }
        result(null, rows);
    });
};

module.exports = Observation;
