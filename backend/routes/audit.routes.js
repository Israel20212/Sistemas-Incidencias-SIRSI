const express = require('express');
const router = express.Router();
const controller = require('../controllers/audit.controller');
const { verifyToken, isSuperUser } = require('../middleware/authJwt');

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header(
            "Access-Control-Allow-Headers",
            "x-access-token, Origin, Content-Type, Accept"
        );
        next();
    });

    // Only SuperUser can view logs
    app.get(
        "/api/maintenance/logs",
        [verifyToken, isSuperUser],
        controller.getLogs
    );
};
