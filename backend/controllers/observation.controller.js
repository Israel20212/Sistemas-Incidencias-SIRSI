const Observation = require("../models/observation.model.js");

// Create and Save a new Observation
exports.create = (req, res) => {
    if (!req.body) {
        res.status(400).send({
            message: "Content can not be empty!"
        });
    }

    const observation = new Observation({
        incident_id: req.params.incidentId, // Get from URL param
        user_id: req.userId, // Extracted from JWT
        comment: req.body.comment
    });

    Observation.create(observation, (err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al crear la Observación."
            });
        else res.send(data);
    });
};

// Retrieve all Observations for an Incident
exports.findAllByIncident = (req, res) => {
    Observation.getAllByIncidentId(req.params.incidentId, (err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al recuperar las observaciones."
            });
        else res.send(data);
    });
};
