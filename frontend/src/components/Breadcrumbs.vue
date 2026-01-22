<template>
  <nav class="text-gray-500 text-sm mb-4" aria-label="Breadcrumb">
    <ol class="list-none p-0 inline-flex">
      <li class="flex items-center">
        <router-link to="/dashboard" class="hover:text-primary transition-colors">Inicio</router-link>
        <svg style="width: 12px; height: 12px;" class="fill-current mx-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
      </li>
      <li v-for="(crumb, index) in crumbs" :key="index" class="flex items-center">
        <span v-if="index === crumbs.length - 1" class="text-gray-800 font-semibold" aria-current="page">{{ crumb.name }}</span>
        <template v-else>
            <router-link :to="crumb.path" class="hover:text-primary transition-colors">{{ crumb.name }}</router-link>
            <svg style="width: 12px; height: 12px;" class="fill-current mx-2 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
        </template>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const crumbs = computed(() => {
    // Definir mapa de rutas a nombres amigables
    const routeMap = {
        'dashboard': 'Tablero',
        'incidents': 'Incidencias',
        'create-incident': 'Nueva Incidencia',
        'incident-detail': 'Detalle de Incidencia',
        'departments': 'Catálogo de Áreas',
        'categories': 'Catálogo de Categorías',
        'users': 'Gestión de Usuarios',
        'maintenance': 'Mantenimiento'
    };

    const pathArray = route.path.split('/').filter(p => p);
    let breadcrumbs = [];

    // Lógica simple: construir migas basadas en segmentos de URL
    let currentPath = '';
    pathArray.forEach(segment => {
        currentPath += `/${segment}`;
        
        // Intentar buscar nombre por ruta completa o por nombre de segmento
        // (Nota: Esto es una simplificación, idealmente usaríamos route.matched)
        let name = 'Página'; // Default
        
        // Buscar por nombre de ruta (más preciso si coincidiera con segment)
        // Pero como segment es 'incidents' o '123', es mixto.
        
        if (routeMap[segment]) {
            name = routeMap[segment];
        } else if (!isNaN(segment)) {
            name = `Folio #${segment}`; // Si es numérico, asumir ID
        } else if (route.name && route.path === currentPath) {
             // Si la ruta actual coincide exactamente, usar el mapa del route.name
             name = routeMap[route.name] || segment;
        } else {
            name = segment.charAt(0).toUpperCase() + segment.slice(1);
        }

        breadcrumbs.push({
            name: name,
            path: currentPath
        });
    });
    
    return breadcrumbs;
});
</script>

<style scoped>
.text-primary { color: var(--primary-color); }
/* Force structural styles in case utility classes are missing */
ol {
    display: flex;
    flex-direction: row;
    align-items: center;
    list-style: none;
    padding: 0;
    margin: 0;
}
li {
    display: flex;
    align-items: center;
}
</style>
