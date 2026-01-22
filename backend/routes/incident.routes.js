module.exports = app => {
    const incidents = require("../controllers/incident.controller.js");
    var router = require("express").Router();
    const authJwt = require("../middleware/authJwt.js");
    const { check } = require('express-validator');
    const validate = require('../middleware/validate');

    // Reglas de validación para Creación (Estricto)
    const createValidation = [
        check('title', 'El título es requerido y debe tener al menos 5 caracteres').isLength({ min: 5 }),
        check('description', 'La descripción es requerida').notEmpty(),
        validate
    ];

    // Reglas de validación para Actualización (Flexible)
    const updateValidation = [
        check('title', 'El título debe tener al menos 5 caracteres').optional().isLength({ min: 5 }),
        check('description', 'La descripción no puede estar vacía').optional().notEmpty(),
        validate
    ];

    // Crear Incidencia (Validada Estrictamente)
    router.post("/", [authJwt.verifyToken, ...createValidation], incidents.create);

    // Obtener todas (Protegido)
    router.get("/", [authJwt.verifyToken], incidents.findAll);

    // Obtener Estadísticas (Protegido) - Debe ir ANTES de /:id para evitar conflicto
    router.get("/stats", [authJwt.verifyToken], incidents.getStats);

    // Obtener una (Protegido - Agregando seguridad consistente)
    router.get("/:id", [authJwt.verifyToken], incidents.findOne);

    // Actualizar Incidencia (Validada Flexiblemente)
    router.put("/:id", [authJwt.verifyToken, ...updateValidation], incidents.update);

    // Eliminar Incidencia
    router.delete("/:id", [authJwt.verifyToken], incidents.delete);

    app.use('/api/incidents', router);
};
