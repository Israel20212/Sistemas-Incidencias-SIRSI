module.exports = app => {
    const categories = require("../controllers/category.controller.js");
    var router = require("express").Router();
    const authJwt = require("../middleware/authJwt.js");
    const { check } = require('express-validator');
    const validate = require('../middleware/validate');

    const categoryValidation = [
        check('name', 'El nombre es obligatorio').not().isEmpty(),
        validate
    ];

    // Public: List all categories
    router.get("/", categories.findAll);

    // Protected (Admin only): Create, Update, Delete
    router.post("/", [authJwt.verifyToken, authJwt.isAdmin, ...categoryValidation], categories.create);
    router.put("/:id", [authJwt.verifyToken, authJwt.isAdmin, ...categoryValidation], categories.update);
    router.delete("/:id", [authJwt.verifyToken, authJwt.isAdmin], categories.delete);

    app.use('/api/categories', router);
};
