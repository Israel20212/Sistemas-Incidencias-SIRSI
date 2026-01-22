module.exports = app => {
    const observations = require("../controllers/observation.controller.js");
    var router = require("express").Router({ mergeParams: true });

    const authJwt = require("../middleware/authJwt.js");
    const { check } = require('express-validator');
    const validate = require('../middleware/validate');

    // Create a new Observation (Protected)
    router.post("/", [
        authJwt.verifyToken,
        check('comment', 'El comentario no puede estar vacío').notEmpty(),
        validate
    ], observations.create);

    // Retrieve all Observations
    router.get("/", observations.findAllByIncident);

    app.use('/api/incidents/:incidentId/observations', router);
};
