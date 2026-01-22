<template>
  <div class="min-h-screen flex flex-col bg-light-gray">
    <!-- Navbar -->
    <header class="bg-primary text-white shadow-md">
      <div class="container mx-auto px-4 py-3 flex justify-between items-center">
        
        <!-- Brand -->
        <div class="flex items-center space-x-3">
            <!-- Icono opcional (placeholder) -->
            <div class="font-bold text-2xl tracking-tight">SIRSI</div>
            <div class="hidden md:block w-px h-6 bg-white opacity-20"></div>
            <span class="hidden md:block text-xs uppercase tracking-wider opacity-90">Sistema de<br>Incidencias</span>
        </div>

        <!-- Navigation Links (Desktop) -->
        <nav v-if="isAuthenticated" class="hidden md:flex space-x-2 px-2 py-1 mx-2">
            <router-link to="/dashboard" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase">Inicio</router-link>
            <router-link to="/incidents" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase">Incidencias</router-link>
            <router-link v-if="['admin', 'superuser'].includes(userRole)" to="/departments" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase">Áreas</router-link>
            <router-link v-if="['admin', 'superuser'].includes(userRole)" to="/categories" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase">Categorías</router-link>
            <router-link v-if="userRole === 'superuser'" to="/users" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase bg-purple-600/30">Usuarios</router-link>
            <router-link v-if="userRole === 'superuser'" to="/maintenance" class="nav-link px-3 py-2 rounded-md hover:bg-white/10 transition text-sm uppercase text-red-300 hover:text-red-100" title="Mantenimiento">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </router-link>
        </nav>

        <!-- Right Section: Desktop User Profile & Actions -->
        <div v-if="isAuthenticated" class="hidden md:flex items-center space-x-6">
            
            <!-- Notification Bell -->
            <router-link to="/dashboard" class="relative group text-white hover:text-secondary transition-colors" title="Notificaciones">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                <!-- Badge -->
                <span v-if="notificationCount > 0" class="notification-badge">
                    {{ notificationCount > 9 ? '9+' : notificationCount }}
                </span>
            </router-link>

            <div class="w-px h-6 bg-white opacity-20 mx-2"></div>

            <div class="text-right">
                <p class="text-sm font-medium" :class="{'text-yellow-300': userRole === 'admin', 'text-purple-300': userRole === 'superuser', 'text-green-300': userRole === 'user'}">
                    {{ displayIdentity }}
                </p>
                <p class="text-xs text-white opacity-60">En línea</p>
            </div>
            
            <button @click="logout" class="group flex items-center space-x-2 bg-red-700 hover:bg-red-600 text-white px-4 py-1.5 rounded transition shadow-sm border border-red-800">
                <span class="text-sm font-bold">Salir</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </button>
        </div>

        <!-- Mobile Menu Button (Ultra Premium Design - Institutional Palette) -->
        <div v-if="isAuthenticated" class="md:hidden flex items-center">
            <button 
                @click="toggleMobileMenu" 
                class="group relative flex items-center space-x-3 pl-4 pr-3 py-2 rounded-full border border-white/10 bg-primary-dark hover:bg-black/20 hover:border-secondary transition-all duration-300 focus:outline-none shadow-lg hover:shadow-gold-glow overflow-hidden"
                aria-label="Menú Principal"
            >
                <!-- Shine Effect Overlay -->
                <div class="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

                <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-white/90 group-hover:text-secondary transition-colors z-10">Menú</span>
                <div class="relative w-6 h-6 flex justify-center items-center z-10">
                     <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white group-hover:text-secondary transition-colors transform duration-500" :class="{'rotate-90': isMobileMenuOpen, 'scale-110': isMobileMenuOpen}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" v-if="!isMobileMenuOpen" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" v-else />
                    </svg>
                </div>
            </button>
        </div>
      </div>

      <!-- Mobile Dropdown Menu -->
      <div v-if="isAuthenticated && isMobileMenuOpen" class="md:hidden bg-primary-dark border-t border-white/10">
          <div class="p-4 space-y-2">
              <div class="mb-4 pb-2 border-b border-white/10">
                  <p class="text-sm font-bold" :class="{'text-yellow-300': userRole === 'admin', 'text-purple-300': userRole === 'superuser', 'text-green-300': userRole === 'user'}">
                      {{ displayIdentity }}
                  </p>
                  <p class="text-xs text-white opacity-70">En línea</p>
              </div>
              <router-link to="/dashboard" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-white hover:bg-white/10 rounded">Inicio</router-link>
              <router-link to="/incidents" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-white hover:bg-white/10 rounded">Incidencias</router-link>
              <router-link v-if="['admin', 'superuser'].includes(userRole)" to="/departments" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-white hover:bg-white/10 rounded">Áreas</router-link>
              <router-link v-if="['admin', 'superuser'].includes(userRole)" to="/categories" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-white hover:bg-white/10 rounded">Categorías</router-link>
              <router-link v-if="userRole === 'superuser'" to="/users" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-white hover:bg-white/10 rounded">Usuarios</router-link>
              <router-link v-if="userRole === 'superuser'" to="/maintenance" @click="isMobileMenuOpen = false" class="block py-2 px-4 text-red-300 hover:bg-white/10 rounded">Mantenimiento</router-link>
              <button @click="logout" class="w-full text-left py-2 px-4 text-red-300 hover:bg-white/10 rounded font-bold">Cerrar Sesión</button>
          </div>
      </div>
    </header>

    <!-- Content -->
    <main class="flex-grow container mx-auto px-4 py-8">
      <Breadcrumbs />
      <router-view></router-view>
    </main>

    <!-- Footer -->
    <footer class="bg-primary-dark text-white py-4 mt-auto">
      <div class="container mx-auto px-4 text-center text-sm">
        <p>&copy; 2026 H. Ayuntamiento de Tehuacán - SIRSI</p>
        <p class="text-xs opacity-75 mt-1">Desarrollado por la Dirección de Informática y Sistemas</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue' // Hooks básicos de Vue
import { useRouter, useRoute } from 'vue-router'
import Breadcrumbs from '../components/Breadcrumbs.vue'
import api from '../services/api' // Importar API

const router = useRouter()
const route = useRoute()
const isAuthenticated = ref(false)
const userName = ref('')
const userRole = ref('')
const departmentName = ref('') // Store department name
const isMobileMenuOpen = ref(false)
const notificationCount = ref(0) // Estado de notificaciones

// Computed property to determine what to show in Navbar
const displayIdentity = computed(() => {
    if (userRole.value === 'admin' || userRole.value === 'superuser') {
        return userName.value; // Show actual name for Admin/Super
    } else if (departmentName.value) {
        return departmentName.value; // Show Department for Users
    } else {
        return userName.value; // Fallback to Name if no department
    }
})

const toggleMobileMenu = () => {
    isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

// Fetch notification stats
const fetchNotifications = async () => {
    try {
        const response = await api.get('/incidents/stats');
        const stats = response.data; // Array of { status: '...', count: N }
        
        // Calcular notificaciones: Sumar todo lo que NO esté 'Resuelta' ni 'Cerrada'
        // Esto aplica tanto para Admin (tickets por atender) como Usuario (sus tickets activos)
        const pendingStatuses = ['Reportada', 'En Atencion', 'En Atención', 'open', 'in_progress'];
        
        const count = stats.reduce((acc, curr) => {
            if (pendingStatuses.includes(curr.status)) {
                return acc + curr.count;
            }
            return acc;
        }, 0);

        notificationCount.value = count;
    } catch (error) {
        console.error("Error fetching notifications", error);
    }
}

const checkAuth = () => {
  const user = JSON.parse(localStorage.getItem('user'))
  if (user && user.accessToken) {
    isAuthenticated.value = true
    userName.value = user.name || 'Usuario'
    userRole.value = user.role || 'user'
    departmentName.value = user.department_name || ''
    fetchNotifications(); // Cargar notificaciones al autenticar
  } else {
    isAuthenticated.value = false
    userName.value = ''
    userRole.value = ''
  }
}

const logout = async () => {
  try {
    // Attempt server-side logout (invalidate token)
    await api.post('/auth/logout');
  } catch (error) {
    console.error("Logout failed on server:", error);
    // Proceed anyway to clear client state
  } finally {
    localStorage.removeItem('user')
    isAuthenticated.value = false
    userName.value = ''
    userRole.value = ''
    departmentName.value = ''
    isMobileMenuOpen.value = false
    router.push('/login')
  }
}

onMounted(() => {
    checkAuth()
})

// Recargar notificaciones cada vez que cambiamos de página
// Esto asegura que si creamos una incidencia, el contador se actualice al volver
watch(
    () => route.fullPath,
    () => {
        if (isAuthenticated.value) {
            fetchNotifications()
        }
    }
)
</script>

<style scoped>
/* Responsive Layout Utilities (Manual implementation if Tailwind is missing) */
.hidden { display: none !important; }
.block { display: block !important; }
.flex { display: flex !important; }

@media (min-width: 768px) {
    .md\:block { display: block !important; }
    .md\:flex { display: flex !important; }
    .md\:hidden { display: none !important; }
}

/* Base styles */
.bg-primary { background-color: var(--primary-color); }
.bg-primary-dark { background-color: var(--primary-dark); }
.bg-light-gray { background-color: var(--bg-light-gray); }

/* ... existing utils ... */
.min-h-screen { min-height: 100vh; }
.flex-col { flex-direction: column; }
.flex-grow { flex-grow: 1; }
.justify-between { justify-content: space-between; }
.items-center { align-items: center; }

/* Spacing utils defined previously */
.space-x-1 > * + * { margin-left: 0.25rem; }
.space-x-2 > * + * { margin-left: 0.5rem; }
.space-x-3 > * + * { margin-left: 0.75rem; }
.space-x-4 > * + * { margin-left: 1rem; }
.space-x-6 > * + * { margin-left: 1.5rem; }
.space-x-8 > * + * { margin-left: 2rem; }

.mr-8 { margin-right: 2rem; }
.container { width: 100%; max-width: 1200px; margin-left: auto; margin-right: auto; }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
.py-4 { padding-top: 1rem; padding-bottom: 1rem; }
.py-8 { padding-top: 2rem; padding-bottom: 2rem; }
.shadow-md { box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
.text-white { color: white; }
.font-bold { font-weight: 700; }
.text-xl { font-size: 1.25rem; }
.text-2xl { font-size: 1.5rem; }
.text-sm { font-size: 0.875rem; }
.text-xs { font-size: 0.75rem; }
.opacity-80 { opacity: 0.8; }
.opacity-90 { opacity: 0.9; }
.opacity-60 { opacity: 0.6; }
.opacity-20 { opacity: 0.2; }
.tracking-tight { letter-spacing: -0.025em; }
.tracking-wider { letter-spacing: 0.05em; }
.uppercase { text-transform: uppercase; }
.w-px { width: 1px; }
.h-6 { height: 1.5rem; }
.h-4 { height: 1rem; }
.w-4 { width: 1rem; }
.bg-white { background-color: white; }
.mt-auto { margin-top: auto; }
.text-right { text-align: right; }
.text-center { text-align: center; }
.font-medium { font-weight: 500; }
.text-yellow-300 { color: #fde047; }
.text-purple-300 { color: #d8b4fe; }
.text-green-300 { color: #86efac; }
.bg-red-700 { background-color: #b91c1c; }
.border-red-800 { border-color: #991b1b; }
.rounded { border-radius: 0.25rem; }
.rounded-md { border-radius: 0.375rem; }
.border { border-width: 1px; }
.relative { position: relative; }
.absolute { position: absolute; }
.top-full { top: 100%; }
.left-0 { left: 0; }
.w-full { width: 100%; }
.z-50 { z-index: 50; }
.bg-primary { background-color: var(--primary-color); }
.border-t { border-top-width: 1px; border-color: rgba(255,255,255,0.1); }
.p-4 { padding: 1rem; }
.space-y-2 > * + * { margin-top: 0.5rem; } /* missing space-y utility */

/* Navigation Styles */
.nav-link {
  color: white;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s, background-color 0.2s;
  cursor: pointer;
  background: none;
  border: none;
  font-size: 1rem;
  display: block; /* Ensure it behaves well in mobile menu */
}

  /* Bg hover handled by utility in template for desktop usually, but adding color here fallback */
  /* Bg hover handled by utility in template for desktop usually, but adding color here fallback */

/* Utilities for Mobile Menu Button */
.border-white\/30 { border-color: rgba(255, 255, 255, 0.3); }
.hover\:border-secondary:hover { border-color: var(--secondary-color); }
.hover\:bg-white\/5:hover { background-color: rgba(255, 255, 255, 0.05); }
.hover\:bg-white\/10:hover { background-color: rgba(255, 255, 255, 0.1); }
.hover\:text-secondary:hover { color: var(--secondary-color); }
.group-hover\:text-secondary:hover { color: var(--secondary-color); } /* Only works if parent has group class, handled by :hover on parent usually in manual css but let's be specific */
.group:hover .group-hover\:text-secondary { color: var(--secondary-color); }

.transition-all { transition-property: all; }
.duration-300 { transition-duration: 300ms; }
.rounded-full { border-radius: 9999px; }
.tracking-wider { letter-spacing: 0.05em; }
.transform { transform: rotate(0); } /* Base for transition */
.rotate-90 { transform: rotate(90deg); }
.border-white\/20 { border-color: rgba(255,255,255,0.2); }
.bg-white\/5 { background-color: rgba(255,255,255,0.05); }
.py-1\.5 { padding-top: 0.375rem; padding-bottom: 0.375rem; }
/* Ultra Premium Mobile Menu Utilities */
.backdrop-blur-md { backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); }
.hover\:shadow-gold-glow:hover { box-shadow: 0 0 15px rgba(188, 149, 92, 0.4); } /* Glowing gold shadow */

.pl-4 { padding-left: 1rem; }
.pr-3 { padding-right: 0.75rem; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.space-x-3 > * + * { margin-left: 0.75rem; }
.text-\[10px\] { font-size: 10px; }
.tracking-\[0\.2em\] { letter-spacing: 0.2em; }
.text-white\/90 { color: rgba(255, 255, 255, 0.9); }
.hover\:border-secondary:hover { border-color: var(--secondary-color); }
.hover\:bg-black\/20:hover { background-color: rgba(0, 0, 0, 0.2); }
.border-white\/10 { border-color: rgba(255, 255, 255, 0.1); }
/* .bg-primary-dark is already defined globally or in base styles, but good to ensure scoped availability IF scoped styles override */
/* Checking upper scoped block... .bg-primary-dark is present at line 136. Good. */


/* Shine Effect */
.overflow-hidden { overflow: hidden; }
.inset-0 { top: 0; right: 0; bottom: 0; left: 0; }
.-translate-x-full { transform: translateX(-100%); }
.group-hover\:translate-x-full { transform: translateX(100%); }
.duration-700 { transition-duration: 700ms; }
.bg-gradient-to-r { background-image: linear-gradient(to right, var(--tw-gradient-stops)); }
.from-transparent { --tw-gradient-from: transparent; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to, rgba(0, 0, 0, 0)); }
.via-white\/10 { --tw-gradient-to: rgba(255, 255, 255, 0); --tw-gradient-stops: var(--tw-gradient-from), rgba(255, 255, 255, 0.1), var(--tw-gradient-to); }
.to-transparent { --tw-gradient-to: transparent; }

.z-10 { z-index: 10; }
.scale-110 { transform: scale(1.1) rotate(90deg); } /* Combine rotate and scale */
.duration-500 { transition-duration: 500ms; }

/* Notification Badge Styles */
.notification-badge {
    position: absolute;
    top: -6px;
    right: -6px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: #ef4444; /* Red 500 */
    color: white;
    font-size: 10px;
    font-weight: bold;
    line-height: 1; /* Ensure vertical centering */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    border: 2px solid var(--primary-color); /* Creates a 'cutout' effect against the header bg */
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
</style>
