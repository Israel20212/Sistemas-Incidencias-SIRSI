import axios from 'axios';

// Crear instancia de Axios con configuración base
const api = axios.create({
    baseURL: 'https://sistemas-incidencias-sirsi.onrender.com/api', // Servidor en Producción (Render)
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
