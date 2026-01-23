const express = require('express');
const cors = require('cors'); // Permite peticiones desde otros dominios (Frontend)
const bodyParser = require('body-parser'); // Procesa el cuerpo de las peticiones (JSON)
const dotenv = require('dotenv'); // Manejo de variables de entorno

const helmet = require('helmet'); // Protección de cabeceras HTTP
const rateLimit = require('express-rate-limit'); // Protección contra fuerza bruta

dotenv.config();

const app = express();
const port = process.env.PORT || 3000; // Render asigna un puerto dinámico

// ...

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
