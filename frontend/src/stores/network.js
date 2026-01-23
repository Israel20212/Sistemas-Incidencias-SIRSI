import { defineStore } from 'pinia';
import { ref } from 'vue';
import SyncService from '@/services/SyncService';

export const useNetworkStore = defineStore('network', () => {
    // Detect initial status
    const isOnline = ref(navigator.onLine);

    // Listeners for connectivity changes
    window.addEventListener('online', () => {
        isOnline.value = true;
        console.log("🟢 Conexión recuperada. Sincronizando...");
        SyncService.sync(); // Trigger sync when online
    });

    window.addEventListener('offline', () => {
        isOnline.value = false;
        console.log("🔴 Conexión perdida. Modo Offline activado.");
    });

    return { isOnline };
});
