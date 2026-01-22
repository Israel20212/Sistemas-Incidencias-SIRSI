<template>
  <div class="categories-view">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-primary">Catálogo de Categorías</h1>
      <button @click="createCategory" class="btn-primary flex items-center shadow rounded px-4 py-2 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        Nueva Categoría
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
                    Nombre de la Categoría
                    </th>
                    <th class="py-3 px-4 text-right uppercase font-semibold text-xs tracking-wider">
                    Acciones
                    </th>
                </tr>
                </thead>
                <tbody class="text-gray-700">
                <tr v-for="cat in categories" :key="cat.id" class="border-b hover:bg-gray-50 transition">
                    <td class="py-3 px-4 text-sm">{{ cat.id }}</td>
                    <td class="py-3 px-4 text-sm font-medium">{{ cat.name }}</td>
                    <td class="py-3 px-4 text-sm text-right space-x-2">
                        <!-- Edit Button -->
                        <button 
                            @click="editCategory(cat)" 
                            class="p-2 rounded text-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-200 inline-block"
                            title="Editar Categoría"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                        </button>
                        <!-- Delete Button -->
                        <button 
                            @click="deleteCategory(cat.id)" 
                            class="p-2 rounded text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors duration-200 inline-block"
                            title="Eliminar Categoría"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </td>
                </tr>
                <tr v-if="categories.length === 0">
                    <td colspan="3" class="py-4 text-center text-gray-400 italic">
                        No hay categorías registradas.
                    </td>
                </tr>
                </tbody>
            </table>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../services/api'
import Swal from 'sweetalert2'

const categories = ref([])

const fetchCategories = async () => {
    try {
        const response = await api.get('/categories')
        categories.value = response.data
    } catch (error) {
        console.error('Error al recuperar categorías:', error)
    }
}

const deleteCategory = async (id) => {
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

    if (result.isConfirmed) {
        try {
            await api.delete(`/categories/${id}`)
            
            await Swal.fire({
                title: '¡Eliminado!',
                text: 'La categoría ha sido eliminada.',
                icon: 'success',
                confirmButtonColor: '#9D2449',
                timer: 2000,
                showConfirmButton: false
            })
            
            fetchCategories()
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'No se pudo eliminar la categoría. Puede que tenga incidencias asociadas.',
                icon: 'error',
                confirmButtonColor: '#9D2449'
            })
        }
    }
}

const createCategory = async () => {
    await Swal.fire({
        title: 'Nueva Categoría',
        input: 'text',
        inputLabel: 'Nombre de la Categoría',
        inputPlaceholder: 'Ej: Hardware',
        showCancelButton: true,
        confirmButtonText: 'Guardar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#9D2449',
        showLoaderOnConfirm: true,
        preConfirm: async (name) => {
            if (!name) {
                Swal.showValidationMessage('¡Necesitas escribir algo!')
                return false
            }
            try {
                await api.post('/categories', { name })
                return name
            } catch (error) {
                Swal.showValidationMessage(
                    `Error: ${error.response?.data?.message || 'No se pudo guardar'}`
                )
            }
        },
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                icon: 'success',
                title: '¡Guardado!',
                text: 'La categoría ha sido registrada correctamente.',
                confirmButtonColor: '#9D2449',
                timer: 2000,
                showConfirmButton: false
            })
            fetchCategories()
        }
    })
}

const editCategory = async (category) => {
    await Swal.fire({
        title: 'Editar Categoría',
        input: 'text',
        inputLabel: 'Nombre de la Categoría',
        inputValue: category.name,
        showCancelButton: true,
        confirmButtonText: 'Actualizar',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#9D2449',
        showLoaderOnConfirm: true,
        preConfirm: async (name) => {
            if (!name) {
                Swal.showValidationMessage('¡Necesitas escribir algo!')
                return false
            }
            try {
                await api.put(`/categories/${category.id}`, { name })
                return name
            } catch (error) {
                Swal.showValidationMessage(
                    `Error: ${error.response?.data?.message || 'No se pudo actualizar'}`
                )
            }
        },
        allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
        if (result.isConfirmed) {
            Swal.fire({
                icon: 'success',
                title: '¡Actualizado!',
                text: 'La categoría ha sido actualizada correctamente.',
                confirmButtonColor: '#9D2449',
                timer: 2000,
                showConfirmButton: false
            })
            fetchCategories()
        }
    })
}

onMounted(() => {
    fetchCategories()
})
</script>

<style scoped>
.text-primary { color: var(--primary-color); }
/* Shared Styles mirroring DepartmentListView */
.flex { display: flex; }
.justify-between { justify-content: space-between; }
.items-center { align-items: center; }
.mb-6 { margin-bottom: 1.5rem; }
.mr-2 { margin-right: 0.5rem; }
.overflow-x-auto { overflow-x: auto; }
.min-w-full { min-width: 100%; }
.bg-white { background-color: white; }
.shadow-md { box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
.rounded-lg { border-radius: 0.5rem; }
.overflow-hidden { overflow: hidden; }
.border-b { border-bottom-width: 1px; }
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
.btn-primary { background-color: var(--primary-color); color: white; border: none; cursor: pointer; }
.btn-primary:hover { background-color: var(--primary-dark); }
.rounded { border-radius: 0.25rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.text-red-500 { color: #ef4444; }
.hover\:bg-red-50:hover { background-color: #fef2f2; }
.hover\:text-red-700:hover { color: #b91c1c; }
.text-blue-500 { color: #3b82f6; }
.hover\:bg-blue-50:hover { background-color: #eff6ff; }
.hover\:text-blue-700:hover { color: #1d4ed8; }
.space-x-2 > * + * { margin-left: 0.5rem; }
.p-2 { padding: 0.5rem; }
.inline-block { display: inline-block; }
.block { display: block; }
.text-3xl { font-size: 1.875rem; }
.font-bold { font-weight: 700; }
.h-5 { height: 1.25rem; width: 1.25rem; }
.w-5 { width: 1.25rem; }
</style>
