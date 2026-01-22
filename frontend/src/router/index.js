import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import IncidentListView from '../views/IncidentListView.vue'
import IncidentCreateView from '../views/IncidentCreateView.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            redirect: '/login' // Redirigir raíz a login por defecto
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView // Vista de Inicio de Sesión
        },
        {
            // Ruta Padre con Layout Principal (Navbar + Contenido)
            path: '/dashboard',
            component: () => import('../layouts/MainLayout.vue'),
            meta: { requiresAuth: true }, // Metadato: Esta ruta y sus hijas requieren autenticación
            children: [
                {
                    path: '', // /dashboard
                    name: 'dashboard',
                    component: DashboardView // Tablero Principal
                },
                {
                    path: '/incidents', // /incidents
                    name: 'incidents',
                    component: IncidentListView // Lista de Incidencias
                },
                {
                    path: '/incidents/create', // /incidents/create
                    name: 'create-incident',
                    component: IncidentCreateView // Formulario de Nueva Incidencia
                },
                {
                    path: '/incidents/:id', // /incidents/123 (Ruta dinámica)
                    name: 'incident-detail',
                    component: () => import('../views/IncidentDetailView.vue') // Carga perezosa (Lazy loading)
                },
                {
                    path: '/departments', // /departments
                    name: 'departments',
                    component: () => import('../views/DepartmentListView.vue') // Catálogo de Áreas (Admin)
                },
                {
                    path: '/categories',
                    name: 'categories',
                    component: () => import('../views/CategoryListView.vue') // Catálogo de Categorías (Admin)
                },
                {
                    path: '/users',
                    name: 'users',
                    component: () => import('../views/UserListView.vue'),
                    meta: { superUser: true }
                },
                {
                    path: '/maintenance',
                    name: 'maintenance',
                    component: () => import('../views/SystemMaintenanceView.vue'),
                    meta: { superUser: true }
                }
            ]
        }
    ]
})

// Guardia de Navegación Global (Middleware del Frontend)
router.beforeEach((to, from, next) => {
    // Verificar si la ruta a la que vamos requiere autenticación
    if (to.matched.some(record => record.meta.requiresAuth)) {
        // Verificar si tenemos un token en el almacenamiento local
        const token = localStorage.getItem('user'); // En LoginView guardamos 'user' con accessToken dentro

        // Pero espera, LoginView guarda: localStorage.setItem('user', JSON.stringify(response.data));
        // Necesitamos validar que ese objeto exista.

        if (!token) {
            // Si no hay sesión, mandar al login
            next({ name: 'login' });
        } else {
            // Si hay sesión, dejamos pasar... PERO validamos roles especiales
            const user = JSON.parse(token); // Parseamos el string JSON a objeto

            if (to.matched.some(record => record.meta.superUser)) {
                if (user.role !== 'superuser') {
                    return next({ name: 'dashboard' }); // No es SuperUser -> Dashboard
                }
            }

            next();
        }
    } else {
        // Si la ruta es pública (ej. login), dejar pasar
        next();
    }
});

export default router
