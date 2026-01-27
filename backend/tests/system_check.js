const https = require('https');
const http = require('http');

// Configuración
const BASE_URL = 'https://127.0.0.1:3000'; // HTTPS Local
const COLORS = {
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    reset: '\x1b[0m'
};

let authToken = '';

function log(type, message) {
    if (type === 'INFO') console.log(`[INFO] ${message}`);
    if (type === 'PASS') console.log(`${COLORS.green}[PASS] ${message}${COLORS.reset}`);
    if (type === 'FAIL') console.log(`${COLORS.red}[FAIL] ${message}${COLORS.reset}`);
}

// Helper para hacer peticiones
function request(endpoint, method = 'GET', data = null, token = null) {
    return new Promise((resolve, reject) => {
        const url = new URL(BASE_URL + endpoint);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            rejectUnauthorized: false // Ignorar SSL autofirmado
        };

        if (token) {
            options.headers['x-access-token'] = token;
        }

        // Usar HTTPS
        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(body);
                    resolve({ status: res.statusCode, data: json });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', (e) => reject(e));

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function runTests() {
    console.log("🚀 Iniciando Suite de Pruebas SIRSI...\n");

    // 1. Health Check
    try {
        const res = await request('/');
        if (res.status === 200) log('PASS', 'Servidor Online');
        else log('FAIL', `Servidor respondió con estado ${res.status}`);
    } catch (e) {
        log('FAIL', 'No se pudo conectar al servidor');
        process.exit(1);
    }

    // 2. Intento de Login Fallido
    console.log("\n🧪 Probando Seguridad de Login...");
    const failLogin = await request('/api/auth/login', 'POST', {
        email: 'admin@sirsi.com',
        password: 'password_falso'
    });
    if (failLogin.status === 401 || failLogin.status === 404) log('PASS', 'Login con contraseña incorrecta bloqueado correctamente');
    else log('FAIL', `Login inseguro: Se permitió acceso o error inesperado (${failLogin.status})`);

    // 3. Login Exitoso (Admin)
    console.log("\n🧪 Login Administrativo...");
    const successLogin = await request('/api/auth/login', 'POST', {
        email: 'admin@sirsi.com',
        password: 'password_secreto' // Asegúrate que esta sea la pass real o cámbiala en el script
    });

    // NOTA: Para este script probaremos con '123456' que es el seed
    const realLogin = await request('/api/auth/login', 'POST', {
        email: 'admin@sirsi.com',
        password: '123456'
    });

    if (realLogin.status === 200 && realLogin.data.data.accessToken) {
        log('PASS', 'Login Exitoso como Administrador');
        authToken = realLogin.data.data.accessToken;
    } else {
        log('FAIL', 'No se pudo loguear como Admin (Verificar contraseña seed)');
        // Si falla el login, no podemos seguir probando rutas protegidas
        return;
    }

    // 4. Ruta Protegida (Sin Token)
    console.log("\n🧪 Probando Protección de Rutas (Sin Token)...");
    const protectedFail = await request('/api/incidents', 'GET');
    if (protectedFail.status === 403 || protectedFail.status === 401) log('PASS', 'Acceso denegado correctamente sin token');
    else log('FAIL', `Ruta desprotegida! Status: ${protectedFail.status}`);

    // 5. Ruta Protegida (Con Token)
    console.log("\n🧪 Probando Acceso Autorizado (Con Token)...");
    const protectedSuccess = await request('/api/incidents', 'GET', null, authToken);
    if (protectedSuccess.status === 200) log('PASS', 'Acceso permitido a Incidencias con token');
    else log('FAIL', `Fallo al acceder con token válido. Status: ${protectedSuccess.status}`);

    // 6. Prueba de Seguridad (Error Handling)
    console.log("\n🧪 Probando Manejo de Errores 404...");
    const notFound = await request('/api/ruta-inexistente-xyz');
    if (notFound.status === 404 && notFound.data.success === false) log('PASS', 'Manejo de 404 correcto (JSON Limpio)');
    else log('FAIL', 'Error 404 no manejado correctamente');

    console.log("\n🏁 Pruebas Finalizadas.");
}

runTests();
