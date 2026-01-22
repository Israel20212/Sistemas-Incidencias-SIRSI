const Response = require("../utils/response.js");
const AuthService = require("../services/auth.service.js");

exports.login = async (req, res) => {
    const { email, password } = req.body;

    console.log("Login attempt for:", email);

    if (!email || !password) {
        return Response.error(res, "Email and Password are required!", 400);
    }

    try {
        const userData = await AuthService.authenticate(email, password);
        return Response.success(res, userData, "Login exitoso.");
    } catch (error) {
        console.error("Login Error:", error);
        return Response.error(res, error.message || "Error en login", error.code || 500);
    }
};

exports.logout = async (req, res) => {
    const token = req.token;

    if (!token) {
        return Response.error(res, "No token found in request.", 400);
    }

    try {
        await AuthService.logout(token, req.userId);
        return Response.success(res, null, "Logout successful. Token invalidated.");
    } catch (error) {
        return Response.error(res, error.message, error.code || 500);
    }
};
