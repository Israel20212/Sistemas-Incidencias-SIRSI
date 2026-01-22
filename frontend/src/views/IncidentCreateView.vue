<template>
  <div class="incident-create max-w-2xl mx-auto">
    <div class="bg-white shadow rounded-lg p-8 border-t-4 border-primary">
      <h1 class="text-2xl font-bold text-gray-800 mb-6">Registrar Nueva Incidencia</h1>
      
      <form @submit.prevent="handleSubmit">
        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Título de la incidencia</label>
          <input 
            v-model="form.title"
            type="text" 
            class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:border-primary"
            required
            placeholder="Ej. Error al abrir sistema de nómina"
          >
        </div>

        <div class="grid grid-cols-2 gap-4 mb-4">
            <div>
                <label class="block text-gray-700 text-sm font-bold mb-2">Departamento / Área</label>
                <select v-model="form.department_id" class="shadow border rounded w-full py-2 px-3 text-gray-700 bg-white focus:outline-none focus:border-primary" required>
                    <option value="" disabled>Seleccione un área</option>
                    <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                        {{ dept.name }}
                    </option>
                </select>
            </div>
            <div>
                <label class="block text-gray-700 text-sm font-bold mb-2">Categoría</label>
                <select v-model="form.category_id" class="shadow border rounded w-full py-2 px-3 text-gray-700 bg-white focus:outline-none focus:border-primary" required>
                    <option value="" disabled>Seleccione una categoría</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                        {{ cat.name }}
                    </option>
                </select>
            </div>
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 text-sm font-bold mb-2">Descripción Detallada</label>
          <textarea 
            v-model="form.description"
            class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:border-primary h-32"
            required
            placeholder="Describa el problema..."
          ></textarea>
        </div>

        <div class="mb-6">
          <label class="block text-gray-700 text-sm font-bold mb-2">Prioridad</label>
          <select v-model="form.priority" class="shadow border rounded w-full py-2 px-3 text-gray-700 bg-white focus:outline-none focus:border-primary">
            <option>Baja</option>
            <option>Media</option>
            <option>Alta</option>
          </select>
        </div>

        <div class="flex items-center justify-end space-x-4">
          <router-link to="/incidents" class="text-gray-600 hover:text-gray-800 font-bold px-4 py-2">
            Cancelar
          </router-link>
          <button 
            type="submit" 
            class="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-6 rounded shadow transition"
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import api from '../services/api'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const router = useRouter()
const form = ref({
  title: '',
  description: '',
  priority: 'Media',
  department_id: '',
  category_id: ''
})

const departments = ref([])
const categories = ref([])

onMounted(async () => {
    try {
        const [deptRes, catRes] = await Promise.all([
            api.get('/departments'),
            api.get('/categories')
        ])
        departments.value = deptRes.data
        categories.value = catRes.data
    } catch (e) {
        console.error("Error loading catalogs", e)
    }
})

const handleSubmit = async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'))
    const payload = {
      ...form.value,
      user_id: user ? user.id : 1 // Use logged user ID or default
    }
    
    await api.post('/incidents', payload)
    
    await Swal.fire({
        icon: 'success',
        title: '¡Registrado!',
        text: 'Incidencia registrada correctamente',
        confirmButtonColor: '#9D2449',
        timer: 2000,
        showConfirmButton: false
    })
    
    router.push('/incidents')
  } catch (error) {
    console.error('Error creating incident:', error)
    
    // Extract specific error message if available
    let errorMsg = 'Hubo un error al registrar la incidencia. Intente nuevamente.'
    if (error.response && error.response.data) {
        if (error.response.data.message) {
            errorMsg = error.response.data.message
        }
        // If there are detailed validation errors, append them
        if (error.response.data.errors && Array.isArray(error.response.data.errors)) {
             const details = error.response.data.errors.map(e => e.msg).join('. ')
             errorMsg += ': ' + details
        }
    }

    Swal.fire({
        icon: 'error',
        title: 'Error de Validación',
        text: errorMsg,
        confirmButtonColor: '#9D2449'
    })
  }
}
</script>

<style scoped>
.bg-primary { background-color: var(--primary-color); }
.bg-primary-dark { background-color: var(--primary-dark); }
.text-primary { color: var(--primary-color); }
.border-primary { border-color: var(--primary-color); }
/* Utilities */
.max-w-2xl { max-width: 42rem; }
.mx-auto { margin-left: auto; margin-right: auto; }
.bg-white { background-color: white; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.rounded-lg { border-radius: 0.5rem; }
.p-8 { padding: 2rem; }
.border-t-4 { border-top-width: 4px; }
.text-2xl { font-size: 1.5rem; }
.font-bold { font-weight: 700; }
.text-gray-800 { color: #1f2937; }
.mb-6 { margin-bottom: 1.5rem; }
.mb-4 { margin-bottom: 1rem; }
.block { display: block; }
.text-sm { font-size: 0.875rem; }
.text-gray-700 { color: #374151; }
.mb-2 { margin-bottom: 0.5rem; }
.appearance-none { -webkit-appearance: none; appearance: none; }
.border { border-width: 1px; }
.rounded { border-radius: 0.25rem; }
.w-full { width: 100%; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
.leading-tight { line-height: 1.25; }
.px-6 { padding-left: 1.5rem; padding-right: 1.5rem; }
.h-32 { height: 8rem; }
.h-32 { height: 8rem; }
.grid { display: grid; }
.grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.gap-4 { gap: 1rem; }
.flex { display: flex; }
.items-center { align-items: center; }
.justify-end { justify-content: flex-end; }
.space-x-4 > * + * { margin-left: 1rem; }
.text-white { color: white; }
.transition { transition: background-color 0.2s; }
.text-gray-600 { color: #4b5563; }
.focus\:border-primary:focus { border-color: var(--primary-color); }
.focus\:outline-none:focus { outline: 2px solid transparent; outline-offset: 2px; }
</style>
