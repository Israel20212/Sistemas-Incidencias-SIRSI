<template>
  <div class="dashboard">
    <h1 class="text-3xl font-bold text-primary mb-6">{{ dashboardTitle }}</h1>
    
    <div v-if="loading" class="text-center py-10">
        <p class="text-gray-500">Cargando información...</p>
    </div>
    
    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <!-- Stat Card 1 -->
      <div class="bg-white p-6 rounded shadow border-l-4 border-primary">
        <h3 class="text-gray-500 text-sm uppercase font-semibold">Incidencias Reportadas</h3>
        <p class="text-3xl font-bold mt-2">{{ reportedCount }}</p>
      </div>
      
      <!-- Stat Card 2 -->
      <div class="bg-white p-6 rounded shadow border-l-4 border-yellow-500">
        <h3 class="text-gray-500 text-sm uppercase font-semibold">En Atención</h3>
        <p class="text-3xl font-bold mt-2">{{ attentionCount }}</p>
      </div>
      
      <!-- Stat Card 3 -->
      <div class="bg-white p-6 rounded shadow border-l-4 border-green-500">
        <h3 class="text-gray-500 text-sm uppercase font-semibold">Resueltas</h3>
        <p class="text-3xl font-bold mt-2">{{ solvedCount }}</p>
      </div>
    </div>

    <!-- Charts Section -->
    <div v-if="!loading && ['admin', 'superuser'].includes(userRole)" class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div class="bg-white p-6 rounded shadow">
            <h2 class="text-lg font-bold mb-4 text-gray-700">Estatus de Tickets</h2>
            <IncidentsPieChart v-if="incidents.length > 0" :chartData="statusChartData" />
            <p v-else class="text-gray-400 text-center py-10">Sin datos para graficar</p>
        </div>
        <div class="bg-white p-6 rounded shadow">
            <h2 class="text-lg font-bold mb-4 text-gray-700">Tickets por Área</h2>
            <IncidentsBarChart v-if="incidents.length > 0" :chartData="departmentChartData" />
            <p v-else class="text-gray-400 text-center py-10">Sin datos para graficar</p>
        </div>
    </div>
    
    <div class="bg-white rounded shadow p-6">
      <h2 class="text-lg font-bold mb-4 text-gray-700">Actividad Reciente</h2>
      
      <div v-if="incidents.length > 0" class="overflow-x-auto">
        <table class="min-w-full">
            <thead class="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
                <tr>
                    <th class="py-2 text-left">Título</th>
                    <th class="py-2 text-left">Fecha</th>
                    <th class="py-2 text-left">Estado</th>
                    <th class="py-2 text-right">Acción</th>
                </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
                <tr v-for="incident in incidents.slice(0, 5)" :key="incident.id">
                    <td class="py-2 text-sm text-gray-800">{{ incident.title }}</td>
                    <td class="py-2 text-sm text-gray-500">{{ new Date(incident.created_at).toLocaleDateString() }}</td>
                    <td class="py-2">
                        <span :class="getStatusClass(incident.status)" class="text-xs px-2 py-1 rounded font-bold">
                            {{ incident.status }}
                        </span>
                    </td>
                    <td class="py-2 text-right">
                        <router-link 
                            :to="'/incidents/' + incident.id" 
                            title="Ver Detalle"
                            class="inline-block p-1 rounded hover:bg-gray-100 text-blue-600 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                        </router-link>
                    </td>
                </tr>
            </tbody>
        </table>
      </div>
      <p v-else class="text-gray-500 italic">No hay actividad reciente.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import api from '../services/api'
import { getStatusClass } from '../utils/statusStyles'
import IncidentsPieChart from '../components/IncidentsPieChart.vue'
import IncidentsBarChart from '../components/IncidentsBarChart.vue'

const incidents = ref([])
const userRole = ref('')
const loading = ref(true)

const fetchIncidents = async () => {
  loading.value = true;
  try {
    const user = JSON.parse(localStorage.getItem('user'))
    userRole.value = user?.role || 'user'
    
    const response = await api.get('/incidents')
    if (Array.isArray(response.data)) {
        incidents.value = response.data
    } else {
        incidents.value = [];
    }
  } catch (error) {
    console.error('Error fetching stats:', error)
    incidents.value = [];
  } finally {
    loading.value = false;
  }
}

const dashboardTitle = computed(() => {
    return ['admin', 'superuser'].includes(userRole.value) ? 'Mesa de Ayuda (Global)' : 'Mis Incidencias';
})

const reportedCount = computed(() => incidents.value.filter(i => i.status === 'Reportada').length)
const attentionCount = computed(() => incidents.value.filter(i => i.status === 'En Atencion').length)
const solvedCount = computed(() => incidents.value.filter(i => i.status === 'Resuelta').length)

// --- Chart Data Logic ---

const statusChartData = computed(() => {
    const counts = {
        'Reportada': 0,
        'En Atencion': 0,
        'Resuelta': 0,
        'Cerrada': 0
    };
    
    incidents.value.forEach(inc => {
        // Normalize status check
        const status = inc.status === 'En Atención' ? 'En Atencion' : inc.status;
        if (counts[status] !== undefined) {
            counts[status]++;
        }
    });

    return {
        labels: ['Reportada', 'En Atención', 'Resuelta', 'Cerrada'],
        datasets: [
            {
                backgroundColor: ['#E4002B', '#EAB308', '#22C55E', '#1F2937'],
                data: [counts['Reportada'], counts['En Atencion'], counts['Resuelta'], counts['Cerrada']]
            }
        ]
    }
})

const departmentChartData = computed(() => {
    const deptCounts = {};
    
    incidents.value.forEach(inc => {
        const deptName = inc.department_name || 'Sin Asignar';
        deptCounts[deptName] = (deptCounts[deptName] || 0) + 1;
    });

    const labels = Object.keys(deptCounts);
    const data = Object.values(deptCounts);

    return {
        labels: labels,
        datasets: [
            {
                label: 'Incidencias',
                backgroundColor: '#9D2449',
                data: data
            }
        ]
    }
})

onMounted(() => {
  fetchIncidents()
})
</script>

<style scoped>
.text-primary { color: var(--primary-color); }
.border-primary { border-color: var(--primary-color); }
/* Minimal utilities */
.grid { display: grid; }
.gap-6 { gap: 1.5rem; }
.bg-white { background-color: white; }
.p-6 { padding: 1.5rem; }
.rounded { border-radius: 0.25rem; }
.shadow { box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); }
.border-l-4 { border-left-width: 4px; }
.text-gray-500 { color: #6b7280; }
.text-sm { font-size: 0.875rem; }
.uppercase { text-transform: uppercase; }
.font-semibold { font-weight: 600; }
.text-3xl { font-size: 1.875rem; }
.mt-2 { margin-top: 0.5rem; }
.border-yellow-500 { border-color: #eab308; }
.border-green-500 { border-color: #22c55e; }
.mb-6 { margin-bottom: 1.5rem; }
.mb-8 { margin-bottom: 2rem; }
.mb-4 { margin-bottom: 1rem; }
@media (min-width: 768px) {
  .md\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

/* Table utils */
.overflow-x-auto { overflow-x: auto; }
.min-w-full { min-width: 100%; }
.bg-gray-50 { background-color: #f9fafb; }
.text-gray-600 { color: #4b5563; }
.text-xs { font-size: 0.75rem; }
.text-left { text-align: left; }
.text-right { text-align: right; }
.text-gray-800 { color: #1f2937; }
.divide-y > * + * { border-top-width: 1px; border-color: #f3f4f6; }
.py-2 { padding-top: 0.5rem; padding-bottom: 0.5rem; }
.hover\:underline:hover { text-decoration: underline; }
.text-blue-600 { color: #2563eb; }
.border-b { border-bottom-width: 1px; }
.pb-2 { padding-bottom: 0.5rem; }

/* Icon Utilities */
.h-5 { height: 1.25rem; width: 1.25rem; }
.w-5 { width: 1.25rem; }
.inline-block { display: inline-block; }
.p-1 { padding: 0.25rem; }
.hover\:bg-gray-100:hover { background-color: #f3f4f6; }
.transition-colors { transition: color 0.15s, background-color 0.15s; }
</style>
