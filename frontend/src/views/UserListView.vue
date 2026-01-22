<template>
  <div>
    <h1 class="text-3xl font-bold text-gray-800 mb-6">Gestión de Usuarios (SuperUser)</h1>

    <!-- Create Button -->
    <div class="mb-6 flex justify-end">
      <button @click="openModal()" class="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded flex items-center shadow-lg transition transform hover:-translate-y-1">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        Nuevo Usuario
      </button>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-lg shadow overflow-hidden">
      <table class="min-w-full leading-normal">
        <thead>
          <tr>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID</th>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Nombre</th>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Rol</th>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Departamento / Área</th>
            <th class="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-900">{{ user.id }}</td>
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-900 font-medium">{{ user.name }}</td>
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-600">{{ user.email }}</td>
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <span :class="roleBadgeClass(user.role)" class="px-2 py-1 rounded-full text-xs font-semibold uppercase">
                    {{ user.role }}
                </span>
            </td>
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm text-gray-600">
                <span v-if="user.department_name" class="bg-gray-100 text-gray-800 py-1 px-2 rounded text-xs font-medium">{{ user.department_name }}</span>
                <span v-else class="text-gray-400 italic text-xs">Sin asignar</span>
            </td>
            <td class="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                <div class="flex items-center space-x-3">
                    <button @click="openModal(user)" class="text-secondary hover:text-yellow-700 transition" title="Editar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                    <button @click="deleteUser(user.id)" class="text-primary hover:text-red-800 transition" title="Eliminar">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </td>
          </tr>
          <tr v-if="users.length === 0">
            <td colspan="6" class="px-5 py-5 bg-white text-sm text-center text-gray-500">No hay usuarios registrados.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal (Create/Edit) -->
    <div v-if="showModal" class="fixed z-10 inset-0 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" @click="closeModal"></div>

        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg w-full relative z-50">
          <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 class="text-lg leading-6 font-medium text-gray-900 mb-4" id="modal-title">
              {{ isEditing ? 'Editar Usuario' : 'Nuevo Usuario' }}
            </h3>
            
            <form @submit.prevent="saveUser">
              <div class="mb-4">
                <label class="block text-gray-700 text-sm font-bold mb-2">Nombre</label>
                <input v-model="form.name" type="text" class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary" required>
              </div>
              <div class="mb-4">
                <label class="block text-gray-700 text-sm font-bold mb-2">Email</label>
                <input v-model="form.email" type="email" class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary" required>
              </div>
              <div class="mb-4">
                <label class="block text-gray-700 text-sm font-bold mb-2">
                    Contraseña 
                    <span v-if="isEditing" class="text-xs font-normal text-gray-500">(Dejar en blanco para no cambiar)</span>
                </label>
                <input v-model="form.password" type="password" class="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary" :required="!isEditing">
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-bold mb-2">Rol</label>
                    <select v-model="form.role" class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary">
                      <option value="user">Usuario (Normal)</option>
                      <option value="admin">Administrador</option>
                      <option value="superuser">Super Usuario</option>
                    </select>
                  </div>

                  <div class="mb-4">
                    <label class="block text-gray-700 text-sm font-bold mb-2">Departamento / Área</label>
                    <select v-model="form.department_id" class="shadow border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-primary">
                      <option :value="null">-- Sin asignar --</option>
                      <option v-for="dept in departments" :key="dept.id" :value="dept.id">
                        {{ dept.name }}
                      </option>
                    </select>
                  </div>
              </div>

              <div class="flex justify-end pt-2">
                 <button type="button" @click="closeModal" class="mr-2 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded focus:outline-none">
                  Cancelar
                </button>
                <button type="submit" class="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded focus:outline-none shadow text-center min-w-[100px]">
                  <span v-if="isLoading">...</span>
                  <span v-else>Guardar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../services/api';
import Swal from 'sweetalert2';

const users = ref([]);
const departments = ref([]); // Lista de departamentos
const showModal = ref(false);
const isEditing = ref(false);
const isLoading = ref(false);

const form = ref({
  id: null,
  name: '',
  email: '',
  password: '',
  role: 'user',
  department_id: null // Nuevo campo
});

const roleBadgeClass = (role) => {
    switch(role) {
        case 'superuser': return 'bg-purple-100 text-purple-800';
        case 'admin': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-green-100 text-green-800';
    }
}

const fetchDepartments = async () => {
    try {
        const response = await api.get('/departments');
        departments.value = response.data;
    } catch (error) {
        console.error("Error fetching departments:", error);
    }
}

const fetchUsers = async () => {
  try {
    const response = await api.get('/users');
    users.value = response.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    Swal.fire('Error', 'No se pudieron cargar los usuarios.', 'error');
  }
};

const openModal = (user = null) => {
  if (user) {
    isEditing.value = true;
    form.value = { 
        ...user, 
        password: '',
        department_id: user.department_id || null 
    }; 
  } else {
    isEditing.value = false;
    form.value = { id: null, name: '', email: '', password: '', role: 'user', department_id: null };
  }
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const saveUser = async () => {
  isLoading.value = true;
  try {
    if (isEditing.value) {
      await api.put(`/users/${form.value.id}`, form.value);
      Swal.fire('Actualizado', 'Usuario actualizado correctamente', 'success');
    } else {
      await api.post('/users', form.value);
      Swal.fire('Creado', 'Usuario creado correctamente', 'success');
    }
    closeModal();
    fetchUsers();
  } catch (error) {
      const msg = error.response?.data?.message || 'Error al guardar usuario';
      Swal.fire('Error', msg, 'error');
  } finally {
    isLoading.value = false;
  }
};

const deleteUser = async (id) => {
  const result = await Swal.fire({
    title: '¿Estás seguro?',
    text: "Esta acción no se puede deshacer.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  });

  if (result.isConfirmed) {
    try {
      await api.delete(`/users/${id}`);
      Swal.fire('Eliminado', 'El usuario ha sido eliminado.', 'success');
      fetchUsers();
    } catch (error) {
       const msg = error.response?.data?.message || 'Error al eliminar usuario';
       Swal.fire('Error', msg, 'error');
    }
  }
};

onMounted(() => {
  fetchUsers();
  fetchDepartments(); // Cargar departamentos al iniciar
});
</script>

<style scoped>
.bg-primary { background-color: var(--primary-color); }
.bg-primary:hover { background-color: var(--primary-dark); }
.focus\:border-primary:focus { border-color: var(--primary-color); }
.grid { display: grid; }
.grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.gap-4 { gap: 1rem; }
</style>
