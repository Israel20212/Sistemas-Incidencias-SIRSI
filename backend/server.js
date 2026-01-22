const express = require('express');
const cors = require('cors'); // Permite peticiones desde otros dominios (Frontend)
const bodyParser = require('body-parser'); // Procesa el cuerpo de las peticiones (JSON)
const dotenv = require('dotenv'); // Manejo de variables de entorno

const helmet = require('helmet'); // Protección de cabeceras HTTP
const rateLimit = require('express-rate-limit'); // Protección contra fuerza bruta

dotenv.config();

const app = express();
const port = 3000;

// 1. Cabeceras de Seguridad
app.use(helmet());

// 2. Límite de Peticiones (Rate Limiting)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Límite de 100 peticiones por IP cada 15 minutos
    message: "Demasiadas peticiones desde esta IP, por favor intente nuevamente en 15 minutos."
});
app.use(limiter);

// 3. CORS Estricto (Solo permitir Frontend)
const https = require('https');
const fs = require('fs');
const path = require('path');

// 3. CORS Estricto (Solo permitir Frontend)
// Permitir tanto HTTP (legacy) como HTTPS
const corsOptions = {
    origin: ["http://localhost:5173", "https://localhost:5173"],
    optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Ruta simple de prueba para verificar estado del servidor
app.get('/', (req, res) => {
    res.json({ message: 'Bienvenido a la API de SIRSI (Seguro).' });
});

// Registrar Rutas de la API
require('./routes/incident.routes')(app);     // Rutas de Incidencias
require('./routes/auth.routes')(app);         // Rutas de Autenticación (Login)
require('./routes/observation.routes')(app);  // Rutas de Observaciones/Seguimiento
require('./routes/department.routes')(app);   // Rutas de Departamentos/Áreas
require('./routes/category.routes')(app);     // Rutas de Categorías
require('./routes/user.routes')(app);         // Rutas de Gestión de Usuarios (SuperUser)
require('./routes/report.routes')(app);       // Rutas de Reportes (CSV/PDF)
require('./routes/maintenance.routes')(app);  // Rutas de Mantenimiento (Reset)
require('./routes/audit.routes')(app);        // Rutas de Auditoría (Logs)

// Iniciar el Servidor HTTPS
try {
    const httpsOptions = {
        key: fs.readFileSync(path.join(__dirname, 'certs/server.key')),
        cert: fs.readFileSync(path.join(__dirname, 'certs/server.crt'))
    };

    https.createServer(httpsOptions, app).listen(port, () => {
        console.log(`El servidor Seguro (HTTPS) está corriendo en el puerto ${port}.`);
    });
} catch (error) {
    console.error("Error iniciando HTTPS:", error.message);
    console.log("Cayendo a HTTP (Inseguro)...");
    app.listen(port, () => {
        console.log(`El servidor (HTTP) está corriendo en el puerto ${port}.`);
    });
}
