const Incident = require("../models/incident.model.js");

// Crear y Guardar una nueva Incidencia
exports.create = (req, res) => {
    // Validar solicitud
    if (!req.body) {
        res.status(400).send({
            message: "¡El contenido no puede estar vacío!"
        });
    }

    // Crear un objeto Incidencia con los datos recibidos
    const incident = new Incident({
        title: req.body.title,         // Título del reporte
        description: req.body.description, // Descripción detallada
        status: req.body.status || 'Reportada', // Estado inicial por defecto
        priority: req.body.priority || 'Media', // Prioridad por defecto
        user_id: req.userId,           // ID del usuario obtenido del token (Auth Middleware)
        department_id: req.body.department_id, // Área relacionada
        category_id: req.body.category_id      // Categoría del problema
    });

    // Guardar Incidencia en la base de datos
    Incident.create(incident, (err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al crear la Incidencia."
            });
        else res.send(data);
    });
};

// Obtener todas las Incidencias de la base de datos.
// La lógica varía según si el usuario es Admin o Usuario Normal.
exports.findAll = (req, res) => {
    const userId = req.userId;
    // req.userRole is now available from middleware (if token is new)
    // Fallback behavior handles logic if role is missing/old token, but we assume re-login for optimization
    const userRole = req.userRole;

    console.log(`[findAll] Request from UserID: ${userId}, Role: ${userRole}`);

    if (userRole === 'admin' || userRole === 'superuser') {
        // Admin/SuperUser sees ALL
        console.log("[findAll] Fetching ALL incidents (Admin/Superview)");
        Incident.getAll((err, data) => {
            if (err) {
                console.error("[findAll] Error in Incident.getAll:", err);
                return res.status(500).send({ message: "Ocurrió un error al recuperar las incidencias." });
            }
            res.send(data);
        });
    } else {
        // Standard User sees OWN
        console.log(`[findAll] Fetching incidents for UserID ${userId}`);
        Incident.getAllByUser(userId, (err, data) => {
            if (err) {
                console.error("[findAll] Error in Incident.getAllByUser:", err);
                return res.status(500).send({ message: "Ocurrió un error al recuperar las incidencias." });
            }
            res.send(data);
        });
    }
};

// Buscar una sola Incidencia por ID
exports.findOne = (req, res) => {
    Incident.findById(req.params.id, (err, data) => {
        if (err) {
            if (err.kind === "not_found") {
                res.status(404).send({
                    message: `No se encontró Incidencia con id ${req.params.id}.`
                });
            } else {
                res.status(500).send({
                    message: "Error recuperando Incidencia con id " + req.params.id
                });
            }
        } else res.send(data);
    });
};

// Actualizar una Incidencia identificada por ID
// Actualizar una Incidencia identificada por ID
exports.update = (req, res) => {
    if (!req.body) {
        return res.status(400).send({ message: "¡El contenido no puede estar vacío!" });
    }

    const userId = req.userId;
    const userRole = req.userRole;
    const incidentId = req.params.id;

    // 1. Buscar la Incidencia para ver quién es el dueño
    Incident.findById(incidentId, (err, incident) => {
        if (err) {
            if (err.kind === "not_found") {
                return res.status(404).send({ message: `No se encontró Incidencia con id ${incidentId}.` });
            }
            return res.status(500).send({ message: "Error recuperando la incidencia." });
        }

        // 2. Verificar Permisos: ¿Es Admin, SuperUser O es el Dueño?
        const isOwner = incident.user_id === userId;
        const isAdmin = userRole === 'admin' || userRole === 'superuser';

        if (!isAdmin && !isOwner) {
            return res.status(403).send({
                message: "Acceso Denegado: No tienes permiso para editar esta incidencia."
            });
        }

        // 3. Proceder a Actualizar
        Incident.updateById(
            incidentId,
            new Incident(req.body),
            (err, data) => {
                if (err) {
                    return res.status(500).send({
                        message: "Error actualizando la Incidencia."
                    });
                } else res.send(data);
            }
        );
    });
};

// Eliminar una Incidencia con el ID especificado
exports.delete = (req, res) => {
    const userId = req.userId;
    const userRole = req.userRole;
    const incidentId = req.params.id;

    // 1. Buscar la Incidencia para ver quién es el dueño
    Incident.findById(incidentId, (err, incident) => {
        if (err) {
            if (err.kind === "not_found") {
                return res.status(404).send({ message: `No se encontró Incidencia con id ${incidentId}.` });
            }
            return res.status(500).send({ message: "Error recuperando la incidencia." });
        }

        // 2. Verificar Permisos: ¿Es Admin, SuperUser O es el Dueño?
        const isOwner = incident.user_id === userId;
        const isAdmin = userRole === 'admin' || userRole === 'superuser';

        if (!isAdmin && !isOwner) {
            return res.status(403).send({
                message: "Acceso Denegado: No tienes permiso para eliminar esta incidencia."
            });
        }

        // 3. Proceder a Eliminar
        Incident.remove(incidentId, (err, data) => {
            if (err) {
                return res.status(500).send({
                    message: "No se pudo eliminar la Incidencia."
                });
            } else res.send({ message: `¡La Incidencia fue eliminada exitosamente!` });
        });
    });
};

// Obtener Estadísticas (Conteo por estado)
exports.getStats = (req, res) => {
    const userId = req.userId;
    const userRole = req.userRole;

    const isAdmin = (userRole === 'admin' || userRole === 'superuser');

    Incident.getStats(userId, isAdmin, (err, data) => {
        if (err)
            res.status(500).send({
                message: "Ocurrió un error al recuperar estadísticas."
            });
        else res.send(data);
    });
};
