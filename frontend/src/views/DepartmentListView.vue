<template>
  <div class="departments-view">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-primary">Catálogo de Áreas</h1>
      <button @click="createDepartment" class="btn-primary flex items-center shadow rounded px-4 py-2 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        Nueva Área
      </button>
    </div>

    <!-- Table Container -->
    <div class="overflow-x-auto">
        <div class="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
            <table class="min-w-full leading-normal">
                <thead class="bg-gray-100 text-gray-600 border-b border-gray-200">
                <tr>
                    <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">
                    ID
                    </th>
                    <th class="py-3 px-4 text-left uppercase font-semibold text-xs tracking-wider">
                    Nombre del Área
                    </th>
                    <th class="py-3 px-4 text-right uppercase font-semibold text-xs tracking-wider">
                    Acciones
                    </th>
                </tr>
                </thead>
                <tbody class="text-gray-700">
                <tr v-for="dept in departments" :key="dept.id" class="border-b hover:bg-gray-50 transition">
                    <td class="py-3 px-4 text-sm">{{ dept.id }}</td>
                    <td class="py-3 px-4 text-sm font-medium">{{ dept.name }}</td>
                    <td class="py-3 px-4 text-sm text-right">
                        <button 
                            @click="deleteDepartment(dept.id)" 
                            class="p-2 rounded text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors duration-200 inline-block"
                            title="Eliminar Área"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </td>
                </tr>
                <tr v-if="departments.length === 0">
                    <td colspan="3" class="py-4 text-center text-gray-400 italic">
                        No hay áreas registradas.
                    </td>
                </tr>
                </tbody>
            </table>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue' // Hooks básicos de Vue
import api from '../services/api' // Conector a la API
import Swal from 'sweetalert2' // Alertas Modales

// Estado local: Lista de departamentos
const departments = ref([])

// Función para cargar los departamentos desde el Backend
const fetchDepartments = async () => {
    try {
        const response = await api.get('/departments') // GET /api/departments
        departments.value = response.data // Actualizar la tabla
    } catch (error) {
        console.error('Error al recuperar áreas:', error)
    }
}

// Función para eliminar un área
const deleteDepartment = async (id) => {
    // 1. Confirmación de seguridad
    const result = await Swal.fire({
        title: '¿Está seguro?',
        text: "¡No podrá revertir esta acción!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9D2449',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    })

    // 2. Si el usuario confirma
    if (result.isConfirmed) {
        try {
            // Petición DELETE al servidor
            await api.delete(`/departments/${id}`)
            
            // Mensaje de éxito
            await Swal.fire({
                title: '¡Eliminado!',
                text: 'El área ha sido eliminada.',
                icon: 'success',
                confirmButtonColor: '#9D2449',
                timer: 2000,
                showConfirmButton: false
            })
            
            // Recargar la lista
            fetchDepartments()
        } catch (error) {
            // Manejo de error (ej. tiene incidencias ligadas)
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar el área. Puede que tenga incidencias asociadas.',
                icon: 'error',
                confirmButtonColor: '#9D2449'
            })
        }
    }
}

// Función para crear una nueva área
const createDepartment = async () => {
    // Modal con Input de Texto
    await Swal.fire({
        title: 'Nueva Área',
        input: 'text',
        inputLabel: 'Nombre del Departamento o Área',
        inputPlaceholder: 'Ej: Recursos Humanos',
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#9D2449',
        showLoaderOnConfirm: true, // Mostrar spinner de carga
        // Lógica que se ejecuta al dar click en Confirmar
        preConfirm: async (name) => {
            if (!name) {
                Swal.showValidationMessage('¡Necesitas escribir algo!')
                return false
            }
            try {
                // Enviar datos al servidor
                await api.post('/departments', { name })
                return name
            } catch (error) {
                Swal.showValidationMessage(
                    `Error: ${error.response?.data?.message || 'No se pudo guardar'}`
                )
            }
        },
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        // Si todo salió bien
        if (result.isConfirmed) {
            Swal.fire({
                icon: 'success',
                title: '¡Guardado!',
                text: 'El área ha sido registrada correctamente.',
                confirmButtonColor: '#9D2449',
                timer: 2000,
                showConfirmButton: false
            })
            // Actualizar tabla
            fetchDepartments()
        }
    })
}

// Al montar el componente, cargar los datos iniciales
onMounted(() => {
    fetchDepartments()
})
</script>

<style scoped>
.text-primary { color: var(--primary-color); }
/* Layout Utils */
.flex { display: flex; }
.justify-between { justify-content: space-between; }
.items-center { align-items: center; }
.mb-6 { margin-bottom: 1.5rem; }
.mr-2 { margin-right: 0.5rem; }

/* Table Container & Base */
.overflow-x-auto { overflow-x: auto; }
.min-w-full { min-width: 100%; }
.bg-white { background-color: white; }
.shadow-md { box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
.rounded-lg { border-radius: 0.5rem; }
.overflow-hidden { overflow: hidden; }
.border-b { border-bottom-width: 1px; }

/* Headers */
.bg-gray-100 { background-color: #f3f4f6; }
.text-gray-600 { color: #4b5563; }
.border-gray-200 { border-color: #e5e7eb; }
.py-3 { padding-top: 0.75rem; padding-bottom: 0.75rem; }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.text-left { text-align: left; }
.uppercase { text-transform: uppercase; }
.font-semibold { font-weight: 600; }
.text-xs { font-size: 0.75rem; }
.tracking-wider { letter-spacing: 0.05em; }

/* Rows */
.text-gray-700 { color: #374151; }
.hover\:bg-gray-50:hover { background-color: #f9fafb; }
.transition { transition-duration: 150ms; }
.text-sm { font-size: 0.875rem; }
.font-medium { font-weight: 500; }
.text-right { text-align: right; }
.text-center { text-align: center; }
.text-gray-400 { color: #9ca3af; }
.italic { font-style: italic; }
.py-4 { padding-top: 1rem; padding-bottom: 1rem; }

/* Buttons */
.btn-primary {
    background-color: var(--primary-color);
    color: white;
    border: none;
    cursor: pointer;
}
.btn-primary:hover {
    background-color: var(--primary-dark);
}
.rounded { border-radius: 0.25rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.transition-colors { transition-property: background-color, border-color, color; transition-duration: 200ms; }

/* Delete Button */
.text-red-500 { color: #ef4444; }
.hover\:bg-red-50:hover { background-color: #fef2f2; }
.hover\:text-red-700:hover { color: #b91c1c; }
.p-2 { padding: 0.5rem; }
.inline-block { display: inline-block; }
.block { display: block; }
.duration-200 { transition-duration: 200ms; }

/* Headings */
.text-3xl { font-size: 1.875rem; }
.font-bold { font-weight: 700; }

/* Icons */
.h-5 { height: 1.25rem; width: 1.25rem; }
.w-5 { width: 1.25rem; }
</style>
