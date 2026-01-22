<template>
  <div class="overflow-x-auto">
    <table class="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
      <thead class="bg-gray-100 text-gray-600 border-b border-gray-200">
        <tr>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">ID</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Título</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Usuario</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Área</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Categoría</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Fecha</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Estado</th>
          <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">Acciones</th>
        </tr>
      </thead>
      <tbody class="text-gray-700">
        <tr v-for="incident in incidents" :key="incident.id" class="border-b hover:bg-gray-50 transition">
          <td class="py-3 px-4">{{ incident.id }}</td>
          <td class="py-3 px-4 font-medium">{{ incident.title }}</td>
          <td class="py-3 px-4">{{ incident.author_name || 'Desconocido' }}</td>
          <td class="py-3 px-4 text-sm">{{ incident.department_name || '-' }}</td>
          <td class="py-3 px-4 text-sm">{{ incident.category_name || '-' }}</td>
          <td class="py-3 px-4">{{ incident.date }}</td>
          <td class="py-3 px-4">
            <span :class="getStatusClass(incident.status)" class="px-2 py-1 rounded-full text-xs font-bold uppercase">
              {{ incident.status }}
            </span>
          </td>
            <!-- Actions Column with Icons -->
            <td class="py-3 px-4 flex space-x-2">
                <!-- View/Manage Action -->
                <router-link 
                    :to="'/incidents/' + incident.id" 
                    :title="userRole === 'admin' ? 'Gestionar Incidencia' : 'Ver Detalle'"
                    class="p-2 rounded hover:bg-gray-200 transition-colors duration-200"
                    :class="userRole === 'admin' ? 'text-secondary' : 'text-blue-600'"
                >
                    <!-- Eye Icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                </router-link>

                <!-- Delete Action (Admin Only) -->
                <button 
                    v-if="userRole === 'admin'" 
                    @click="deleteIncident(incident.id)" 
                    class="p-2 rounded text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors duration-200"
                    title="Eliminar Incidencia"
                >
                    <!-- Trash Icon -->
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            </td>
        </tr>
        <tr v-if="!incidents || incidents.length === 0">
          <td colspan="8" class="py-4 text-center text-gray-400 italic">No existen registros visibles.</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getStatusClass } from '../utils/statusStyles'
import api from '../services/api'
import Swal from 'sweetalert2'

const props = defineProps({
  incidents: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['incident-deleted'])

const userRole = ref('')

const deleteIncident = async (id) => {
    const result = await Swal.fire({
        title: '¿Está seguro?',
        text: "¡No podrá revertir esta acción!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9D2449', // Primary Color
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    })

    if (result.isConfirmed) {
        try {
            await api.delete(`/incidents/${id}`)
            
            await Swal.fire({
                title: '¡Eliminado!',
                text: 'La incidencia ha sido eliminada.',
                icon: 'success',
                confirmButtonColor: '#9D2449'
            })
            
            // Force reload for now as simple solution or emit
            window.location.reload(); 
        } catch (error) {
            console.error(error);
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar la incidencia.',
                icon: 'error',
                confirmButtonColor: '#9D2449'
            })
        }
    }
}

onMounted(() => {
    const user = JSON.parse(localStorage.getItem('user'))
    userRole.value = user?.role || 'user'
})
</script>

<style scoped>
.bg-primary { background-color: var(--primary-color); }
/* Custom Table Utilities */
.min-w-full { min-width: 100%; }
.overflow-x-auto { overflow-x: auto; }
.shadow-md { box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
.rounded-lg { border-radius: 0.5rem; }
.overflow-hidden { overflow: hidden; }

.bg-gray-100 { background-color: #f3f4f6; }
.text-gray-600 { color: #4b5563; }

.text-left { text-align: left; }
.uppercase { text-transform: uppercase; }
.font-semibold { font-weight: 600; }
.text-sm { font-size: 0.875rem; }
.text-gray-700 { color: #374151; }
.border-b { border-bottom-width: 1px; }
.hover\:bg-gray-50:hover { background-color: #f9fafb; }
.transition { transition-duration: 150ms; }
.font-medium { font-weight: 500; }
.rounded-full { border-radius: 9999px; }
.text-xs { font-size: 0.75rem; }
.font-bold { font-weight: 700; }
.flex { display: flex; }
.space-x-2 > * + * { margin-left: 0.5rem; }
.text-blue-600 { color: #2563eb; }
.text-blue-800 { color: #1e40af; }
.text-blue-800 { color: #1e40af; }
.text-secondary { color: #B38E5D; }
.ml-2 { margin-left: 0.5rem; }
.text-red-600 { color: #dc2626; }
.text-red-800 { color: #991b1b; }
/* Note: Removed unused badge colors as they are now global */
.text-gray-800 { color: #1f2937; }

/* Icon Button Styles */
.h-5 { height: 1.25rem; width: 1.25rem; }
.w-5 { width: 1.25rem; }
.p-2 { padding: 0.5rem; }
.rounded { border-radius: 0.25rem; }
.hover\:bg-gray-200:hover { background-color: #e5e7eb; }
.hover\:bg-red-50:hover { background-color: #fef2f2; }
.transition-colors { transition-property: background-color, border-color, color, fill, stroke; }
.duration-200 { transition-duration: 200ms; }
.text-red-500 { color: #ef4444; }
.mr-2 { margin-right: 0.5rem; }
</style>
