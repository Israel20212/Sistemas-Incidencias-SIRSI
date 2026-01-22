/**
 * Helper para estandarizar respuestas de API.
 * Estructura: { success: boolean, message: string, data: any }
 */

exports.success = (res, data, message = "Operación exitosa", statusCode = 200) => {
    return res.status(statusCode).send({
        success: true,
        message: message,
        data: data || {}
    });
};

exports.error = (res, message = "Ocurrió un error", statusCode = 500, errorDetails = null) => {
    // En producción, podrías querer ocultar errorDetails
    const response = {
        success: false,
        message: message,
        data: null
    };

    if (errorDetails) {
        response.error_debug = errorDetails.message || errorDetails;
    }

    return res.status(statusCode).send(response);
};
