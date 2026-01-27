const Response = require("../utils/response.js");

const errorHandler = (err, req, res, next) => {
    console.error("🔥 Error Global:", err);

    let statusCode = err.statusCode || 500;
    let message = err.message || "Error Interno del Servidor";

    // Si estamos en producción, ocultar detalles técnicos de errores 500
    if (process.env.NODE_ENV === 'production' && statusCode === 500) {
        message = "Ocurrió un error inesperado en el servidor. Por favor contacte a soporte.";
    }

    // Usar nuestro helper de respuesta estándar
    // En desarrollo, enviamos el stack trace para debug
    const errorDetails = process.env.NODE_ENV === 'production' ? null : err.stack;

    Response.error(res, message, statusCode, errorDetails);
};

module.exports = errorHandler;
