<template>
  <div>
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Mantenimiento del Sistema</h1>

    <div class="bg-white rounded-lg shadow-lg p-6 border-l-4 border-red-600">
      <h2 class="text-xl font-bold text-red-700 mb-2">Zona de Peligro</h2>
      <p class="text-gray-600 mb-6">
        Las siguientes acciones son irreversibles. Por favor, asegúrese de tener una copia de seguridad o de estar completamente seguro antes de proceder.
      </p>

      <div class="bg-red-50 p-4 rounded border border-red-100 flex items-start space-x-4">
        <div class="p-2 bg-red-100 rounded-full text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
        </div>
        <div>
            <h3 class="text-lg font-bold text-red-800">Restablecer Sistema (Reset Total)</h3>
            <p class="text-sm text-red-700 mt-1 mb-4">
                Esta acción eliminará <strong>TODAS</strong> las incidencias, observaciones, categorías y áreas creadas. 
                Los usuarios registrados se mantendrán, pero perderán su asignación de área.
                <br><br>
                <strong>Efecto:</strong> Los contadores de ID (autoincrementables) se reiniciarán a 1.
            </p>
            <button @click="confirmReset" class="bg-red-600 hover:bg-red-800 text-white font-bold py-2 px-4 rounded shadow transition-colors w-full sm:w-auto">
                {{ isLoading ? 'Procesando...' : 'Borrar Datos y Reiniciar IDs' }}
            </button>
        </div>
      </div>

      <!-- User Purge (New Item in Danger Zone) -->
      <div class="mt-4 bg-red-50 p-4 rounded border border-red-100 flex items-start space-x-4">
        <div class="p-2 bg-red-100 rounded-full text-red-600">
             <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
            </svg>
        </div>
        <div>
            <h3 class="text-lg font-bold text-red-800">Depuración Masiva de Usuarios</h3>
            <p class="text-sm text-red-700 mt-1 mb-4">
                Esta acción eliminará a <strong>TODOS</strong> los usuarios con rol estándar (Usuarios normales).
                <br>
                <strong>Excepción:</strong> Se conservarán únicamente las cuentas de <strong>Administrador</strong> y <strong>SuperUsuario</strong>.
            </p>
            <button @click="confirmPurgeUsers" class="bg-red-600 hover:bg-red-800 text-white font-bold py-2 px-4 rounded shadow transition-colors w-full sm:w-auto">
                Eliminar Usuarios (Conservar Admin/Super)
            </button>
        </div>
      </div>

    </div>

    <!-- Backup Section -->
    <div class="mt-8 bg-white rounded-lg shadow-lg p-6 border-l-4 border-green-600">
        <h2 class="text-xl font-bold text-gray-800 mb-2 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Respaldo y Seguridad
        </h2>
        <p class="text-gray-600 mb-4">
            Descargue una copia completa de la base de datos en formato JSON para guardar en lugar seguro.
        </p>
        <button @click="downloadBackup" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded shadow transition-colors flex items-center">
             <svg v-if="!isDownloading" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <svg v-else class="animate-spin h-5 w-5 mr-3 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ isDownloading ? 'Generando...' : 'Descargar Respaldo (.JSON)' }}
        </button>
    </div>



    <!-- Optimization Section -->
    <div class="mt-8 bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-600">
        <h2 class="text-xl font-bold text-gray-800 mb-2 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Optimización del Sistema
        </h2>
        <p class="text-gray-600 mb-4">
            Elimine tokens de sesión antiguos y libere espacio en la base de datos para mantener el sistema rápido.
        </p>
        <button @click="cleanSessions" class="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded shadow transition-colors flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Limpiar Sesiones Expiradas
        </button>
    </div>

    <!-- Audit Logs Section -->
    <div class="mt-8 bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-600">
        <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Bitácora de Auditoría (Últimas Acciones)
        </h2>
        
        <div class="overflow-x-auto">
            <table class="w-full border-collapse border border-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acción</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usuario</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Detalles</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    <tr v-for="log in logs" :key="log.id" class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-800">{{ log.action }}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {{ log.user_name || 'Sistema' }} <br>
                            <span class="text-xs text-gray-400">{{ log.user_email }}</span>
                        </td>
                        <td class="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" :title="log.details">{{ log.details }}</td>
                        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {{ new Date(log.created_at).toLocaleString() }}
                        </td>
                    </tr>
                    <tr v-if="logs.length === 0">
                        <td colspan="4" class="px-6 py-4 text-center text-gray-500 text-sm">
                            No hay registros de auditoría recientes.
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import api from '../services/api';
import Swal from 'sweetalert2';

const isLoading = ref(false);
const isDownloading = ref(false);

const downloadBackup = async () => {
    isDownloading.value = true;
    try {
        const response = await api.get('/maintenance/backup', { responseType: 'blob' });
        
        // Create download link
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        const date = new Date().toISOString().split('T')[0];
        link.setAttribute('download', `backup-sirsi-${date}.json`);
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        window.URL.revokeObjectURL(url);
        document.body.removeChild(link);
        
        // Refresh logs to show the backup action
        fetchLogs();

        Swal.fire({
            title: 'Respaldo Descargado',
            text: 'El archivo JSON se ha guardado en tu equipo.',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false
        });

    } catch (error) {
        console.error("Error downloading backup:", error);
        Swal.fire('Error', 'No se pudo descargar el respaldo.', 'error');
    } finally {
        isDownloading.value = false;
    }
};



const cleanSessions = async () => {
    try {
        const result = await Swal.fire({
            title: '¿Limpiar Sesiones?',
            text: "Se eliminarán los registros de tokens expirados. Esto no cerrará la sesión de usuarios activos.",
            icon: 'info',
            showCancelButton: true,
            confirmButtonText: 'Sí, limpiar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#9333ea'
        });

        if (result.isConfirmed) {
            const response = await api.delete('/maintenance/sessions');
            const deletedCount = response.data.deletedCount;

            fetchLogs(); // Refresh Audit Logs

            Swal.fire({
                title: '¡Limpieza Completada!',
                text: `Se eliminaron ${deletedCount} tokens expirados.`,
                icon: 'success',
                timer: 3000
            });
        }
    } catch (error) {
        console.error("Error cleaning sessions:", error);
        Swal.fire('Error', 'No se pudo completar la limpieza.', 'error');
    }
};



const confirmPurgeUsers = async () => {
    const result = await Swal.fire({
        title: '¿Depurar Usuarios?',
        text: "Se eliminarán TODOS los usuarios normales. Solo quedarán Admin y SuperUsuario. ¡Esta acción no se puede deshacer!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, depurar usuarios',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        isLoading.value = true;
        try {
            const response = await api.delete('/maintenance/users/purge');
            
            fetchLogs(); // Refresh logs

            Swal.fire({
                title: '¡Usuarios Eliminados!',
                text: response.data.message + ` (${response.data.deletedCount} registros)`,
                icon: 'success',
                confirmButtonColor: '#10b981'
            });
        } catch (error) {
            console.error("Error purging users:", error);
            Swal.fire('Error', 'No se pudo completar la depuración.', 'error');
        } finally {
            isLoading.value = false;
        }
    }
};

const confirmReset = async () => {
    // Primer Confirmación
    const result = await Swal.fire({
        title: '¿Estás ABSOLUTAMENTE seguro?',
        text: "Se borrarán permanentemente todas las incidencias, áreas y categorías. Esta acción NO se puede deshacer.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, borrar todo',
        cancelButtonText: 'Cancelar'
    });

    if (result.isConfirmed) {
        // Segunda Confirmación (Seguridad Extra)
        const secondResult = await Swal.fire({
            title: '¡Última advertencia!',
            text: "Se perderán todos los datos operativos. ¿Confirmar reseteo del sistema?",
            icon: 'error', // Icono más agresivo
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6b7280',
            confirmButtonText: '¡SÍ, PROCEDER!',
            cancelButtonText: 'No, detenerme'
        });

        if (secondResult.isConfirmed) {
            executeReset();
        }
    }
};

const executeReset = async () => {
    isLoading.value = true;
    try {
        await api.post('/maintenance/reset');
        
        Swal.fire({
            title: '¡Sistema Restablecido!',
            text: 'Todos los datos han sido eliminados y los contadores reiniciados.',
            icon: 'success',
            confirmButtonColor: '#10b981'
        });

    } catch (error) {
        console.error("Error resetting system:", error);
        Swal.fire({
            title: 'Error',
            text: error.response?.data?.message || 'No se pudo completar el reseteo.',
            icon: 'error',
            confirmButtonColor: '#d33'
        });
    } finally {
        isLoading.value = false;
    }
};

const logs = ref([]);
const fetchLogs = async () => {
    try {
        const response = await api.get('/maintenance/logs');
        logs.value = response.data;
    } catch (error) {
        console.error("Error loading logs:", error);
    }
};

// Cargar logs al montar (si se tiene acceso)
import { onMounted } from 'vue';
onMounted(() => {
    fetchLogs();
});
</script>

<style scoped>
/* Existing Styles ... */
.text-gray-800 { color: #1f2937; }
.text-gray-600 { color: #4b5563; }
.bg-white { background-color: white; }
.rounded-lg { border-radius: 0.5rem; }
.shadow-lg { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
.p-6 { padding: 1.5rem; }
.border-l-4 { border-left-width: 4px; }
.border-red-600 { border-color: #dc2626; }
.text-red-700 { color: #b91c1c; }
.mb-2 { margin-bottom: 0.5rem; }
.mb-6 { margin-bottom: 1.5rem; }
.bg-red-50 { background-color: #fef2f2; }
.p-4 { padding: 1rem; }
.border-red-100 { border-color: #fee2e2; }
.flex { display: flex; }
.items-start { align-items: flex-start; }
.space-x-4 > * + * { margin-left: 1rem; }
.bg-red-100 { background-color: #fee2e2; }
.rounded-full { border-radius: 9999px; }
.text-red-600 { color: #dc2626; }
.h-8 { height: 2rem; width: 2rem; }
.w-8 { width: 2rem; }
.text-lg { font-size: 1.125rem; }
.text-red-800 { color: #991b1b; }
.mt-1 { margin-top: 0.25rem; }
.mb-4 { margin-bottom: 1rem; }
.bg-red-600 { background-color: #dc2626; }
.hover\:bg-red-800:hover { background-color: #991b1b; }
.text-white { color: white; }
.font-bold { font-weight: 700; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.rounded { border-radius: 0.25rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.transition-colors { transition-property: color, background-color, border-color, text-decoration-color, fill, stroke; transition-duration: 200ms; }

/* Table Utils */
.w-full { width: 100%; }
.mt-8 { margin-top: 2rem; }
.overflow-x-auto { overflow-x: auto; }
.border { border-width: 1px; }
.border-gray-200 { border-color: #e5e7eb; }
.bg-gray-50 { background-color: #f9fafb; }
.text-left { text-align: left; }
.text-xs { font-size: 0.75rem; }
.uppercase { text-transform: uppercase; }
.tracking-wider { letter-spacing: 0.05em; }
.text-gray-500 { color: #6b7280; }
.px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
.py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
.whitespace-nowrap { white-space: nowrap; }
.text-gray-900 { color: #111827; }

.border-blue-600 { border-color: #2563eb; }
.text-blue-600 { color: #2563eb; }
.mr-2 { margin-right: 0.5rem; }
.border-collapse { border-collapse: collapse; }
.font-medium { font-weight: 500; }
.divide-y > * + * { border-top-width: 1px; border-color: #e5e7eb; }
.hover\:bg-gray-50:hover { background-color: #f9fafb; }
.underline { text-decoration: underline; }
.max-w-xs { max-width: 20rem; }
.truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.divide-gray-200 { border-color: #e5e7eb; }
.text-gray-400 { color: #9ca3af; }


/* Missing Size Utils */
.h-6 { height: 1.5rem; width: 1.5rem; }
.w-6 { width: 1.5rem; }

.border-purple-600 { border-color: #9333ea; }
.text-purple-600 { color: #9333ea; }
.bg-purple-600 { background-color: #9333ea; }
.hover\:bg-purple-700:hover { background-color: #7e22ce; }
</style>
