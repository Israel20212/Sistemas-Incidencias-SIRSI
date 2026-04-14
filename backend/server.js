const express = require('express');
const cors = require('cors'); // Permite peticiones desde otros dominios (Frontend)
const bodyParser = require('body-parser'); // Procesa el cuerpo de las peticiones (JSON)
const dotenv = require('dotenv'); // Manejo de variables de entorno

const helmet = require('helmet'); // Protección de cabeceras HTTP
const rateLimit = require('express-rate-limit'); // Protección contra fuerza bruta
const https = require('https');
const fs = require('fs');
const path = require('path');

dotenv.config();

const app = express();
app.set('trust proxy', 1); // Necesario para que express-rate-limit funcione detrás del proxy de Render
const port = process.env.PORT || 3000;

// 0. CORS (Lo primero es permitir la entrada)
app.use(cors());

// 1. Cabeceras de Seguridad
app.use(helmet());

// 2. Límite de Peticiones (Rate Limiting)
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Límite de 100 peticiones por IP cada 15 minutos
    message: "Demasiadas peticiones desde esta IP, por favor intente nuevamente en 15 minutos."
});
app.use(limiter);

// 3. CORS (Movido al inicio)

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Ruta simple de prueba para verificar estado del servidor
app.get('/', (req, res) => {
    res.json({
        status: 'online',
        message: 'Bienvenido a la API de SIRSI (Producción).',
        timestamp: new Date()
    });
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

// 4. Manejo de Errores Global (Debe ir al final)
const errorHandler = require('./middleware/errorHandler');

// Middleware para rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "Ruta no encontrada. Verifique la URL.",
        data: null
    });
});

// Middleware Global de Errores
app.use(errorHandler);

// Iniciar el Servidor
// En Render (Producción), usamos HTTP normal porque Render se encarga del HTTPS por fuera.
// En Local, intentamos usar nuestros certificados si existen.
const isProduction = process.env.NODE_ENV === 'production' || process.env.RENDER;

if (isProduction) {
    app.listen(port, () => {
        console.log(`🚀 Servidor en NUBE corriendo en puerto ${port} (HTTP).`);
    });
} else {
    // Modo Local (Intento de HTTPS)
    try {
        const httpsOptions = {
            key: fs.readFileSync(path.join(__dirname, 'certs/server.key')),
            cert: fs.readFileSync(path.join(__dirname, 'certs/server.crt'))
        };
        https.createServer(httpsOptions, app).listen(port, () => {
            console.log(`🔒 El servidor Seguro (HTTPS) está corriendo en el puerto ${port}.`);
        });
    } catch (error) {
        console.log("⚠️ No se encontraron certificados, cayendo a HTTP simple.");
        app.listen(port, () => {
            console.log(`El servidor (HTTP) está corriendo en el puerto ${port}.`);
        });
    }
}
