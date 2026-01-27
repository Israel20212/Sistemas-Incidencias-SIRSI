module.exports = app => {
    const users = require("../controllers/user.controller.js");
    const authJwt = require("../middleware/authJwt.js");

    var router = require("express").Router();

    // Todas las rutas requieren token y ser Admin o SuperUser
    router.use([authJwt.verifyToken, authJwt.isAdmin]);

    // Crear un nuevo usuario
    router.post("/", users.create);

    // Obtener todos los usuarios
    router.get("/", users.findAll);

    // Actualizar un usuario por id
    router.put("/:id", users.update);

    // Eliminar un usuario por id
    router.delete("/:id", users.delete);

    app.use('/api/users', router);
};
