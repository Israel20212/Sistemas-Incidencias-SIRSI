module.exports = app => {
    const departments = require("../controllers/department.controller.js"); // Controlador
    var router = require("express").Router(); // Router
    const authJwt = require("../middleware/authJwt.js"); // Seguridad JWT
    const { check } = require('express-validator'); // Validador
    const validate = require('../middleware/validate'); // Middleware de errores de validación

    // Crear una nueva área (Solo Admin) + Validación
    router.post("/", [
        authJwt.verifyToken,
        authJwt.isAdmin,
        check('name', 'El nombre del área es requerido').notEmpty(),
        validate
    ], departments.create);

    // Eliminar un área por ID (Solo Admin)
    router.delete("/:id", [authJwt.verifyToken, authJwt.isAdmin], departments.delete);

    // Obtener todas las áreas (Usuarios autenticados)
    router.get("/", [authJwt.verifyToken], departments.findAll);

    // Prefijo base
    app.use('/api/departments', router);
};
