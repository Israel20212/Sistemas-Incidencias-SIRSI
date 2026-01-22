const { verifyToken, isSuperUser } = require("../middleware/authJwt");
const controller = require("../controllers/maintenance.controller");

module.exports = function (app) {
    app.use(function (req, res, next) {
        res.header(
            "Access-Control-Allow-Headers",
            "x-access-token, Origin, Content-Type, Accept"
        );
        next();
    });

    app.post(
        "/api/maintenance/reset",
        [verifyToken, isSuperUser],
        controller.resetSystem
    );

    app.get(
        "/api/maintenance/backup",
        [verifyToken, isSuperUser],
        controller.downloadBackup
    );

    app.delete(
        "/api/maintenance/sessions",
        [verifyToken, isSuperUser],
        controller.cleanSessions
    );

    app.delete(
        "/api/maintenance/users/purge",
        [verifyToken, isSuperUser],
        controller.purgeUsers
    );
};
