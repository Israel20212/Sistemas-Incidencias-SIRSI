<template>
  <div class="incident-list">
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-3xl font-bold text-primary">{{ pageTitle }}</h1>
      <router-link to="/incidents/create" class="bg-primary hover:bg-primary-dark text-white font-bold py-2 px-4 rounded shadow transition">
        + Nueva Incidencia
      </router-link>
    </div>

    <!-- Export Buttons (Admin/SuperUser only) -->
    <div v-if="['admin', 'superuser'].includes(userRole)" class="flex justify-end gap-2 mb-4">
        <button @click="downloadCSV" class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded shadow transition flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Exportar Excel
        </button>
        <button @click="downloadPDF" class="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded shadow transition flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            Exportar PDF
        </button>
    </div>

    <!-- Filters -->
    <div class="bg-white p-4 rounded shadow mb-6 flex gap-4">
      <div class="flex-1">
        <label class="block text-gray-700 text-sm font-bold mb-2">Estado</label>
        <select v-model="filterStatus" class="shadow border rounded w-full py-2 px-3 text-gray-700 bg-white">
          <option value="">Todos</option>
          <option value="Reportada">Reportada</option>
          <option value="En Atencion">En Atención</option>
          <option value="Resuelta">Resuelta</option>
          <option value="Cerrada">Cerrada</option>
        </select>
      </div>
      <div class="flex-1">
        <label class="block text-gray-700 text-sm font-bold mb-2">Buscar</label>
        <input v-model="filterSearch" type="text" placeholder="Buscar por título, ID o usuario..." class="shadow border rounded w-full py-2 px-3 text-gray-700">
      </div>
    </div>

    <!-- Skeleton Loader (Shimmer Effect) -->
    <div v-if="isLoading" class="bg-white rounded-lg shadow p-4 animate-pulse">
        <div class="h-8 bg-gray-200 rounded w-full mb-4"></div> <!-- Header dummy -->
        <div class="space-y-3">
             <div class="h-12 bg-gray-100 rounded w-full"></div>
             <div class="h-12 bg-gray-100 rounded w-full"></div>
             <div class="h-12 bg-gray-100 rounded w-full"></div>
             <div class="h-12 bg-gray-100 rounded w-full"></div>
             <div class="h-12 bg-gray-100 rounded w-full"></div>
        </div>
        <div class="mt-4 flex justify-center">
            <span class="text-sm text-gray-400">Cargando datos...</span>
        </div>
    </div>
    
    <IncidentTable v-else :incidents="filteredIncidents" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'
import Swal from 'sweetalert2';
import IncidentTable from '../components/IncidentTable.vue'

const incidents = ref([])
const userRole = ref('')
const filterStatus = ref('')
const filterSearch = ref('')
const isLoading = ref(true)

const filteredIncidents = computed(() => {
  return incidents.value.filter(incident => {
    // Filter by Status
    const matchesStatus = filterStatus.value === '' || incident.status === filterStatus.value;
    
    // Filter by Search (Title, ID, or Author)
    const searchLower = filterSearch.value.toLowerCase();
    const titleMatch = incident.title?.toLowerCase().includes(searchLower);
    const idMatch = incident.id?.toString().includes(searchLower);
    const authorMatch = incident.author_name?.toLowerCase().includes(searchLower);
    
    const matchesSearch = !filterSearch.value || titleMatch || idMatch || authorMatch;

    return matchesStatus && matchesSearch;
  });
});

const fetchIncidents = async () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'))
    userRole.value = user?.role || 'user'

    const response = await api.get('/incidents')
    
    if (!Array.isArray(response.data)) {
        console.warn('Expected array, got:', response.data);
        incidents.value = [];
        return;
    }

    // Map backend fields to frontend expectations
    incidents.value = response.data.map(inc => ({
      id: inc.id,
      title: inc.title,
      author_name: inc.author_name,
      department_name: inc.department_name,
      category_name: inc.category_name,
    // user: 'Usuario ' + inc.user_id, // Replacing placeholder
      // Formatear fecha de manera robusta (soporta String y Date object)
      date: new Date(inc.created_at).toLocaleDateString('es-MX'),
      status: inc.status
    }))
  } catch (error) {
    console.error('Error fetching incidents:', error)
    incidents.value = [];
    
    // Show error to user to help debugging
    const msg = error.response?.data?.message || error.message || 'Error de conexión';
    Swal.fire({
        icon: 'error',
        title: 'Error de Carga',
        text: 'No se pudieron cargar las incidencias: ' + msg,
        footer: 'Revise la consola para más detalles.',
        confirmButtonColor: '#9D2449'
    });
  } finally {
    isLoading.value = false;
  }
}

const pageTitle = computed(() => {
    return ['admin', 'superuser'].includes(userRole.value) ? 'Mesa de Ayuda (Global)' : 'Mis Reportes';
})

const downloadCSV = async () => {
    try {
        const response = await api.get('/reports/excel', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'reporte_incidencias.xlsx');
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        console.error("Error downloading CSV", error);
        Swal.fire("Error", "No se pudo descargar el reporte.", "error");
    }
}

const downloadPDF = async () => {
    try {
        const response = await api.get('/reports/pdf', { responseType: 'blob' });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'reporte_incidencias.pdf');
        document.body.appendChild(link);
        link.click();
    } catch (error) {
        console.error("Error downloading PDF", error);
        Swal.fire("Error", "No se pudo descargar el reporte PDF.", "error");
    }
}

onMounted(() => {
  fetchIncidents()
})
</script>

<style scoped>
.text-primary { color: var(--primary-color); }
.bg-primary { background-color: var(--primary-color); }
.bg-primary-dark { background-color: var(--primary-dark); }
/* Reusing utilities */
.flex { display: flex; }
.justify-between { justify-content: space-between; }
.items-center { align-items: center; }
.mb-6 { margin-bottom: 1.5rem; }
.mb-2 { margin-bottom: 0.5rem; }
.gap-4 { gap: 1rem; }
.flex-1 { flex: 1 1 0%; }
.p-4 { padding: 1rem; }
.bg-white { background-color: white; }
.rounded { border-radius: 0.25rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.text-3xl { font-size: 1.875rem; }
.font-bold { font-weight: 700; }
.text-white { color: white; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.px-4 { padding-left: 1rem; padding-right: 1rem; }
.px-3 { padding-left: 0.75rem; padding-right: 0.75rem; }
.block { display: block; }
.w-full { width: 100%; }
.border { border-width: 1px; }
.transition { transition: background-color 0.2s; }
.text-gray-700 { color: #374151; }
.bg-green-600 { background-color: #16a34a; }
.hover\:bg-green-700:hover { background-color: #15803d; }
.bg-red-600 { background-color: #dc2626; }
.hover\:bg-red-700:hover { background-color: #b91c1c; }
.flex { display: flex; }
.items-center { align-items: center; }
.mr-2 { margin-right: 0.5rem; }
.gap-2 { gap: 0.5rem; }
.justify-end { justify-content: flex-end; }
</style>
