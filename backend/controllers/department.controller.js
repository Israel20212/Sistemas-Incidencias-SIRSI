const Department = require("../models/department.model.js");

// Crear y Guardar un nuevo Departamento
exports.create = (req, res) => {
    // Validar que el cuerpo de la petición no esté vacío
    if (!req.body) {
        res.status(400).send({
            message: "¡El contenido no puede estar vacío!"
        });
        return;
    }

    // Crear un objeto Departamento con los datos recibidos
    const department = new Department({
        name: req.body.name
    });

    // Guardar el Departamento en la base de datos
    Department.create(department, (err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al crear el Departamento."
            });
        else res.send(data); // Responder con los datos creados (importante para el frontend)
    });
};

// Eliminar un Departamento por ID
exports.delete = (req, res) => {
    Department.remove(req.params.id, (err, data) => {
        if (err) {
            if (err.kind === "not_found") {
                // Si no se encuentra el ID
                res.status(404).send({
                    message: `No se encontró el Departamento con id ${req.params.id}.`
                });
            } else {
                // Error de servidor o base de datos
                res.status(500).send({
                    message: "No se pudo eliminar el Departamento con id " + req.params.id
                });
            }
        } else res.send({ message: `¡El Departamento fue eliminado exitosamente!` });
    });
};

// Obtener todos los Departamentos de la base de datos
exports.findAll = (req, res) => {
    Department.getAll((err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al recuperar los departamentos."
            });
        else res.send(data);
    });
};
