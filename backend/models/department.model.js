const sql = require("../config/db.js");

// Constructor de objeto Departamento
const Department = function (department) {
    this.name = department.name;
};

// Función para insertar nuevo departamento en SQL
// Función para insertar nuevo departamento en SQL
Department.create = (newDepartment, result) => {
    sql.query("INSERT INTO departments (name) VALUES (?)", [newDepartment.name], (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        console.log("departamento creado: ", { id: res.insertId, ...newDepartment });
        result(null, { id: res.insertId, ...newDepartment });
    });
};

// Función para obtener todos los departamentos
Department.getAll = result => {
    sql.query("SELECT * FROM departments", [], (err, rows) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }
        result(null, rows);
    });
};

// Función para eliminar departamento por ID
Department.remove = (id, result) => {
    sql.query("DELETE FROM departments WHERE id = ?", id, (err, res) => {
        if (err) {
            console.log("error: ", err);
            result(err, null);
            return;
        }

        if (res.affectedRows == 0) {
            // No se encontró el Departamento con el id
            result({ kind: "not_found" }, null);
            return;
        }

        console.log("departamento eliminado con id: ", id);
        result(null, null);
    });
};

module.exports = Department;
