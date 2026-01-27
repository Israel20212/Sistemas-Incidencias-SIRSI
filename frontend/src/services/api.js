import axios from 'axios';

// Detectar automáticamente el entorno
const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const api = axios.create({
    // Si estamos en localhost, usa el backend local. Si no, usa el de Render.
    baseURL: isLocal
        ? 'https://localhost:3000/api'
        : 'https://sistemas-incidencias-sirsi.onrender.com/api',
    headers: {
        'Content-Type': 'application/json' // Formato de datos estándar
    }
});

// Interceptor de Solicitudes (Request Interceptor)
// Se ejecuta antes de que cualquier petición salga hacia el servidor
api.interceptors.request.use(
    (config) => {
        // Recuperar usuario del almacenamiento local
        const user = JSON.parse(localStorage.getItem('user'));

        // Si el usuario existe y tiene token, agregarlo al encabezado Authorization
        if (user && user.accessToken) {
            config.headers['Authorization'] = 'Bearer ' + user.accessToken;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor de Respuestas (Response Interceptor)
// Se ejecuta cuando el servidor responde
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        // DETECCIÓN OFFLINE 📶
        // Si es error de red (sin respuesta) y estamos guardando datos (POST/PUT/DELETE)
        if (!error.response && error.code !== 'ERR_CANCELLED') {
            const safeMethods = ['get', 'head', 'options'];
            const method = error.config.method ? error.config.method.toLowerCase() : 'get';

            if (!safeMethods.includes(method)) {
                // Es una escritura fallida por red -> Guardar en Cola
                import('./SyncService').then(module => {
                    module.default.addToQueue(error.config);
                });

                // Retornamos una "Promesa Falsa" para que la UI crea que funcionó (UI Optimista)
                // O al menos para que no muestre error rojo feo.
                return Promise.resolve({
                    data: { success: true, offline: true, message: 'Guardado localmente' },
                    status: 200,
                    statusText: 'Offline OK'
                });
            }
        }

        // Si el error es 401 (No autorizado) o 403 (Prohibido)
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            // Verificar si el mensaje indica token inválido o expirado
            // O simplemente forzar logout por seguridad

            // Evitar bucle infinito si ya estamos en login
            if (!window.location.pathname.includes('/login')) {
                // Limpiar almacenamiento local
                localStorage.removeItem('user');
                // Redirigir al login
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
