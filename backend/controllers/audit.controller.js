const Audit = require('../models/audit.model');

exports.getLogs = async (req, res) => {
    try {
        const logs = await Audit.getAll(100); // Fetch last 100 logs
        res.status(200).send(logs);
    } catch (error) {
        console.error("Error fetching logs:", error);
        res.status(500).send({ message: "Error al obtener la bitácora." });
    }
};

// Helper middleware usage or direct call
exports.logAction = async (action, userId, details, ip) => {
    await Audit.logAction(action, userId, details, ip);
};
