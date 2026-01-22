<template>
  <div class="login-container flex justify-center items-center h-full">
    <div class="bg-white p-8 rounded-lg shadow-lg w-full max-w-md border-t-4 border-primary">
      <div class="text-center mb-6">
        <h2 class="text-2xl font-bold text-primary mb-2">Iniciar Sesión</h2>
        <p class="text-gray-600">SIRSI - Sistema Interno</p>
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2" for="email">
            Correo Electrónico
          </label>
          <input 
            v-model="email"
            class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary"
            id="email" 
            type="email" 
            placeholder="usuario@ejemplo.com"
            required
          >
        </div>
        
        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2" for="password">
            Contraseña
          </label>
          <input 
            v-model="password"
            class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline focus:border-primary"
            id="password" 
            type="password" 
            placeholder="******************"
            required
          >
        </div>
        
        <div class="flex items-center justify-between">
          <button 
            class="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline flex-grow transition" 
            type="submit"
          >
            Entrar
          </button>
        </div>
      </form>
      
      <div class="mt-6 text-center text-xs text-gray-500">
        <p>Contacte al administrador si no tiene cuenta.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import api from '../services/api' // Servicio de conexión al Backend
import { ref } from 'vue' // Reactividad de Vue
import { useRouter } from 'vue-router' // Navegación
import Swal from 'sweetalert2' // Alertas bonitas

// Variables reactivas para el formulario
const email = ref('')
const password = ref('')
const router = useRouter()
const error = ref('')

// Función para manejar el envío del formulario
const handleLogin = async () => {
  try {
    // Petición POST al endpoint de login
    const response = await api.post('/auth/login', {
      email: email.value,
      password: password.value
    })
    
    console.log('Login exitoso (Raw):', response.data)
    
    // ADAPTADOR: Manejar respuesta estandarizada { success: true, data: ... }
    // A veces el interceptor ya lo desempaqueta, a veces no. Esto asegura que funcione siempre.
    let userData = response.data;
    if (userData.success === true && userData.data) {
        userData = userData.data;
    }
    
    console.log('User Data procesado:', userData);

    // Si el servidor devuelve un token de acceso
    if (userData.accessToken) {
        // Guardamos la sesión en el navegador (LocalStorage)
        localStorage.setItem('user', JSON.stringify(userData))
        // Redirigimos al Tablero Principal
        router.push('/dashboard')
    } else {
        throw new Error('La respuesta del servidor no contiene un Token válido.');
    }
  } catch (err) {
    console.error('Fallo al iniciar sesión', err)
    error.value = 'Error al iniciar sesión. Verifique sus credenciales.'
    
    // Mostramos alerta de error visual
    let errorMsg = 'Usuario o contraseña incorrectos';
    
    // Check for Network Error (often due to SSL cert block)
    if (!err.response) {
        errorMsg = 'Error de conexión con el Servidor. \n\nPosible causa: Certificado de seguridad del Backend bloqueado. \n\nSolución: Abra https://localhost:3000 en otra pestaña y acepte el riesgo.';
    } else if (err.response.data && err.response.data.message) {
        // Server returned a specific error
        errorMsg = err.response.data.message;
    }

    // Mostramos alerta de error visual
    Swal.fire({
        icon: 'error',
        title: 'Error de Acceso',
        text: errorMsg,
        confirmButtonColor: '#9D2449'
    })
  }
}
</script>

<style scoped>
.login-container { min-height: 500px; } /* Adjust as needed */
.text-primary { color: var(--primary-color); }
.bg-primary { background-color: var(--primary-color); }
.bg-primary:hover { background-color: var(--primary-dark); }
.bg-primary-dark { background-color: var(--primary-dark); }
.border-primary { border-color: var(--primary-color); }

/* Utility classes (replicated for scoped isolation, ideally moves to global later) */
.flex { display: flex; }
.justify-center { justify-content: center; }
.items-center { align-items: center; }
.h-full { height: 100%; }
.w-full { width: 100%; }
.max-w-md { max-width: 28rem; }
.bg-white { background-color: white; }
.p-8 { padding: 2rem; }
.rounded-lg { border-radius: 0.5rem; }
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
.border-t-4 { border-top-width: 4px; }
.text-center { text-align: center; }
.mb-2 { margin-bottom: 0.5rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-6 { margin-bottom: 1.5rem; }
.text-2xl { font-size: 1.5rem; }
.font-bold { font-weight: 700; }
.text-gray-600 { color: #4b5563; }
.text-gray-700 { color: #374151; }
.text-gray-500 { color: #6b7280; }
.block { display: block; }
.text-sm { font-size: 0.875rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.appearance-none { -webkit-appearance: none; appearance: none; }
.border { border-width: 1px; }
.rounded { border-radius: 0.25rem; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
.leading-tight { line-height: 1.25; }
.focus\:outline-none:focus { outline: 2px solid transparent; outline-offset: 2px; }
.focus\:shadow-outline:focus { box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.5); }
.flex-grow { flex-grow: 1; }
.transition { transition: all 0.2s; }
.mt-6 { margin-top: 1.5rem; }
.text-xs { font-size: 0.75rem; }
</style>
