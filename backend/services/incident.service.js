const Incident = require("../models/incident.model.js");
const Audit = require("../models/audit.model");

class IncidentService {

    async create(data, userId) {
        return new Promise((resolve, reject) => {
            const incident = new Incident({
                title: data.title,
                description: data.description,
                status: data.status || 'Reportada',
                priority: data.priority || 'Media',
                user_id: userId,
                department_id: data.department_id,
                category_id: data.category_id
            });

            Incident.create(incident, (err, res) => {
                if (err) reject(err);
                else resolve(res);
            });
        });
    }

    async findAll(userId, userRole) {
        return new Promise((resolve, reject) => {
            if (userRole === 'admin' || userRole === 'superuser') {
                Incident.getAll((err, data) => {
                    if (err) reject(err);
                    else resolve(data);
                });
            } else {
                Incident.getAllByUser(userId, (err, data) => {
                    if (err) reject(err);
                    else resolve(data);
                });
            }
        });
    }

    async findById(id) {
        return new Promise((resolve, reject) => {
            Incident.findById(id, (err, data) => {
                if (err) {
                    if (err.kind === "not_found") reject({ code: 404, message: "No encontrado" });
                    else reject({ code: 500, message: "Error en DB" });
                } else resolve(data);
            });
        });
    }

    async update(id, data, userId, userRole, ip) {
        // 1. Verificar Propietario/Permisos primero
        const incident = await this.findById(id); // Reusa logica

        const isOwner = incident.user_id === userId;
        const isAdmin = userRole === 'admin' || userRole === 'superuser';

        if (!isAdmin && !isOwner) {
            throw { code: 403, message: "Acceso Denegado" };
        }

        return new Promise((resolve, reject) => {
            Incident.updateById(id, new Incident(data), (err, res) => {
                if (err) return reject(err);

                // AUDIT LOG
                const actionType = (incident.status !== data.status) ? 'CHANGE_STATUS' : 'UPDATE_INCIDENT';
                const details = `ID: ${id}. Status: ${incident.status} -> ${data.status}. Title: ${data.title}`;
                Audit.logAction(actionType, userId, details, ip);

                resolve(res);
            });
        });
    }

    async delete(id, userId, userRole, ip) {
        const incident = await this.findById(id);

        const isOwner = incident.user_id === userId;
        const isAdmin = userRole === 'admin' || userRole === 'superuser';

        if (!isAdmin && !isOwner) {
            throw { code: 403, message: "Acceso Denegado" };
        }

        return new Promise((resolve, reject) => {
            Incident.remove(id, (err, res) => {
                if (err) return reject(err);

                Audit.logAction('DELETE_INCIDENT', userId, `Deleted ID: ${id}`, ip);
                resolve(res);
            });
        });
    }

    async getStats(userId, userRole) {
        const isAdmin = (userRole === 'admin' || userRole === 'superuser');
        return new Promise((resolve, reject) => {
            Incident.getStats(userId, isAdmin, (err, data) => {
                if (err) reject(err);
                else resolve(data);
            });
        });
    }
}

module.exports = new IncidentService();
