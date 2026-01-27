<template>
  <div class="detail-container">
    <div v-if="loading" class="loading-state">
      <span>Cargando detalles...</span>
    </div>

    <div v-else-if="error" class="error-state">
      <span>{{ error }}</span>
    </div>

    <div v-else>
      <!-- Header -->
      <div class="header-section">
        <div class="header-info">
          <h1 class="page-title">{{ incident.title }}</h1>
          <p class="meta-info">ID: {{ incident.id }} | Fecha: {{ formatDate(incident.created_at) }}</p>
        </div>
        <router-link to="/incidents" class="btn btn-back">
          Volver
        </router-link>
      </div>

      <!-- Main Content Grid -->
      <div class="content-grid">
        
        <!-- Left Column: Details & Status -->
        <div class="left-column">
          <div class="card info-card">
            <h2 class="card-title">Información</h2>
            <div class="info-item">
              <span class="label">Descripción:</span>
              <p class="value">{{ incident.description }}</p>
            </div>
            <div class="grid grid-cols-2 gap-4">
                <div class="info-item">
                    <span class="label">Departamento:</span>
                    <p class="value font-medium">{{ incident.department_name || 'No especificado' }}</p>
                </div>
                <div class="info-item">
                    <span class="label">Categoría:</span>
                    <p class="value font-medium">{{ incident.category_name || 'General' }}</p>
                </div>
            </div>
            <div class="info-item">
              <span class="label">Prioridad:</span>
              <span :class="['tag', getPriorityClass(incident.priority)]">{{ incident.priority }}</span>
            </div>
            <div class="info-item">
               <span class="label">Estado Actual:</span>
               <span :class="['tag', getStatusClass(incident.status)]">{{ incident.status }}</span>
            </div>
          </div>

          <!-- Update Status Form -->
          <div v-if="userRole === 'admin' || userRole === 'superuser'" class="card status-card">
            <h2 class="card-title">Actualizar Estado</h2>
            <form @submit.prevent="updateStatus">
                <div class="form-group">
                    <label>Nuevo Estado</label>
                    <select v-model="form.status" class="form-control">
                        <option value="Reportada">Reportada</option>
                        <option value="En Atencion">En Atención</option>
                        <option value="Resuelta">Resuelta</option>
                        <option value="Cerrada">Cerrada</option>
                    </select>
                </div>
                <button type="submit" class="btn btn-primary btn-block">
                    Guardar Cambios
                </button>
            </form>
          </div>
        </div>

        <!-- Right Column: Observations Timeline -->
        <div class="right-column">
          <div class="card timeline-card">
            <h2 class="card-title">Seguimiento / Observaciones</h2>
            
            <!-- Observations List -->
            <div class="observations-list">
                <div v-if="observations.length === 0" class="empty-state">
                    No hay observaciones registradas.
                </div>
                <div v-for="obs in observations" :key="obs.id" 
                     class="observation-item"
                     :class="{'admin-note': obs.author_role === 'admin', 'user-note': obs.author_role !== 'admin'}">
                    <div class="obs-header">
                        <span class="obs-author">{{ obs.author_name || 'Usuario' }}</span>
                        <span class="obs-role-badge" v-if="obs.author_role === 'admin'">Admin</span>
                    </div>
                    <p class="obs-text">{{ obs.comment }}</p>
                    <div class="obs-meta">
                        <span>{{ formatDate(obs.created_at) }}</span>
                    </div>
                </div>
            </div>

            <!-- Add Observation Form -->
            <form @submit.prevent="addObservation" class="observation-form">
                <div class="form-group">
                    <label>Agregar Nota</label>
                    <textarea v-model="newObservation" rows="3" class="form-control" placeholder="Escriba aquí los detalles del seguimiento..."></textarea>
                </div>
                <button type="submit" :disabled="!newObservation" class="btn btn-secondary">
                    Agregar Nota
                </button>
            </form>

          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api'; // Use configured API instead of raw axios
import { getStatusClass, getPriorityClass } from '../utils/statusStyles';
import Swal from 'sweetalert2';

const route = useRoute();
const incidentId = route.params.id;

const incidents = ref({}); // Nota: la variable se llama 'incident' en singular en este archivo
const incident = ref({});
const observations = ref([]);
const loading = ref(true);
const error = ref(null);
const userRole = ref('');

const form = ref({
    status: 'Reportada'
});
const newObservation = ref('');

const fetchIncident = async () => {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        userRole.value = user?.role || 'user';

        const res = await api.get(`/incidents/${incidentId}`);
        incident.value = res.data;
        form.value.status = res.data.status;
    } catch (err) {
        error.value = "Error al cargar la incidencia.";
        console.error(err);
    }
};

const fetchObservations = async () => {
    try {
        const res = await api.get(`/incidents/${incidentId}/observations`);
        observations.value = res.data;
    } catch (err) {
        console.error("Error loading observations:", err);
    }
};

const updateStatus = async () => {
    try {
        await api.put(`/incidents/${incidentId}`, {
            status: form.value.status,
            priority: incident.value.priority 
        });
        await fetchIncident();
        Swal.fire({
            icon: 'success',
            title: 'Actualizado',
            text: 'Estado actualizado correctamente',
            confirmButtonColor: '#9D2449',
            timer: 2000,
            showConfirmButton: false
        })
    } catch (err) {
        console.error(err);
        const msg = err.response?.data?.message || err.message || 'Error desconocido';
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error al actualizar estado: ' + msg,
            confirmButtonColor: '#9D2449'
        })
    }
};

const addObservation = async () => {
    if (!newObservation.value.trim()) return;

    try {
        await api.post(`/incidents/${incidentId}/observations`, {
            comment: newObservation.value
            // user_id is now handled by backend from token
        });
        newObservation.value = '';
        await fetchObservations();
        // Optional: Toast notification instead of alert for chat-like experience
        const Toast = Swal.mixin({
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true
        })
        Toast.fire({
            icon: 'success',
            title: 'Nota agregada'
        })
    } catch (err) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error al guardar observación',
            confirmButtonColor: '#9D2449'
        })
    }
};

const formatDate = (dateValue) => {
    if (!dateValue) return '';
    
    // Si es un objeto Date o una cadena
    let dateObj = new Date(dateValue);
    
    // Si era una cadena tipo "2024-01-01 10:00:00" sin zona horaria, 
    // y queremos tratarla como UTC, tendríamos que ajustarlo.
    // Pero si 'mysql2' ya devuelve un objeto Date, este ya representa el momento correcto en el tiempo.
    // Solo si es un string sin 'Z' y queremos forzar UTC:
    if (typeof dateValue === 'string' && !dateValue.endsWith('Z')) {
         dateObj = new Date(dateValue + 'Z');
    }

    return dateObj.toLocaleString('es-MX', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
};

onMounted(async () => {
    loading.value = true;
    await Promise.all([fetchIncident(), fetchObservations()]);
    loading.value = false;
});
</script>

<style scoped>
/* Layout Containers */
.detail-container {
    padding: 2rem;
    max-width: 1200px;
    margin: 0 auto;
}

.header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
}

.page-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin: 0;
}

.meta-info {
    color: #6b7280;
    margin-top: 0.5rem;
}

.content-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
}

@media (min-width: 1024px) {
    .content-grid {
        grid-template-columns: 1fr 2fr;
    }
}

.left-column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

/* Cards */
.card {
    background: white;
    border-radius: 0.5rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    padding: 1.5rem;
}

.card-title {
    font-size: 1.25rem;
    font-weight: 700;
    color: #374151;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 0.75rem;
    margin-bottom: 1rem;
}

/* Typography & Info */
.info-item {
    margin-bottom: 1rem;
}

.label {
    display: block;
    font-size: 0.875rem;
    font-weight: 700;
    color: #4b5563;
    margin-bottom: 0.25rem;
}

.value {
    color: #1f2937;
}

/* Forms */
.form-group {
    margin-bottom: 1rem;
}

.form-group label {
    display: block;
    color: #374151;
    font-size: 0.875rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.form-control {
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 1px solid #d1d5db;
    border-radius: 0.375rem;
    font-size: 1rem;
}

textarea.form-control {
    resize: vertical;
}

/* Buttons */
.btn {
    display: inline-block;
    padding: 0.5rem 1rem;
    border-radius: 0.375rem;
    font-weight: 600;
    text-align: center;
    cursor: pointer;
    transition: background-color 0.2s;
    border: none;
    text-decoration: none;
}

.btn-back {
    background-color: #6b7280;
    color: white;
}
.btn-back:hover { background-color: #4b5563; }

.btn-primary {
    background-color: var(--primary-color, #9D2449);
    color: white;
}
.btn-primary:hover { opacity: 0.9; }

.btn-secondary {
    background-color: var(--secondary-color, #B38E5D);
    color: white;
}
.btn-secondary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.btn-block {
    display: block;
    width: 100%;
}

/* Observations */
.observations-list {
    max-height: 400px;
    overflow-y: auto;
    margin-bottom: 1.5rem;
    padding-right: 0.5rem;
    display: flex; /* Flex container for column alignment */
    flex-direction: column;
}

.observation-item {
    padding: 1rem;
    margin-bottom: 1rem;
    border-radius: 0.5rem;
    max-width: 85%; /* Make them look like chat bubbles */
}

/* User Note Styles (Left aligned) */
.user-note {
    align-self: flex-start;
    background-color: #f3f4f6; /* Gray-100 */
    border-left: 4px solid #9ca3af; /* Gray-400 */
    border-radius: 0 0.5rem 0.5rem 0.5rem;
}

/* Admin Note Styles (Right aligned) */
.admin-note {
    align-self: flex-end;
    background-color: #fdf2f8; /* Pink-50 (faint branding color) */
    border-right: 4px solid var(--primary-color, #9D2449);
    border-left: none; /* Reset inherited border if any */
    border-radius: 0.5rem 0 0.5rem 0.5rem;
    text-align: right;
}

.obs-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
    font-size: 0.75rem;
}

.admin-note .obs-header {
    justify-content: flex-end;
}

.obs-author {
    font-weight: 700;
    color: #374151;
}

.obs-role-badge {
    background-color: var(--primary-color, #9D2449);
    color: white;
    padding: 0.1rem 0.3rem;
    border-radius: 0.25rem;
    font-size: 0.65rem;
    text-transform: uppercase;
}

.obs-text {
    color: #1f2937;
    margin-bottom: 0.5rem;
    white-space: pre-wrap; /* Preserve line breaks */
}

.obs-meta {
    font-size: 0.7rem;
    color: #9ca3af;
}

.empty-state {
    text-align: center;
    color: #9ca3af;
    font-style: italic;
    padding: 2rem 0;
}

/* Status Tags Styles now in global base.css */
.tag {
    display: inline-block;
    padding: 0.25rem 0.5rem;
    border-radius: 0.25rem;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
}
</style>
