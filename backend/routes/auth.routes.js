module.exports = app => {
    const auth = require("../controllers/auth.controller.js");

    var router = require("express").Router();

    const { check } = require('express-validator');
    const validate = require('../middleware/validate');

    router.post("/login", [
        check('email', 'El correo electrónico debe ser válido').isEmail(),
        check('password', 'La contraseña es requerida').notEmpty(),
        validate
    ], auth.login);

    // Import authJwt middleware (needed for secure logout)
    const authJwt = require("../middleware/authJwt");

    // Secure Logout Endpoint
    router.post("/logout", [authJwt.verifyToken], auth.logout);

    app.use('/api/auth', router);
};
