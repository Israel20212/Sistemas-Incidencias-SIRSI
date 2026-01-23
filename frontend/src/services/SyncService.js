import axios from 'axios';
import Swal from 'sweetalert2';

const QUEUE_KEY = 'offline_queue';

class SyncService {

    // Save request to queue
    addToQueue(config) {
        const queue = this.getQueue();

        // Save only essential info to replay the request
        const requestData = {
            url: config.url,
            method: config.method,
            data: config.data,
            headers: config.headers, // Optional: might need specific headers
            timestamp: Date.now()
        };

        queue.push(requestData);
        localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
        console.log("💾 Petición guardada en cola offline:", requestData);

        // Notify user
        Swal.fire({
            icon: 'info',
            title: 'Sin conexión',
            text: 'Tu cambio se ha guardado en el dispositivo y se subirá cuando vuelva internet.',
            toast: true,
            position: 'bottom-end',
            timer: 4000,
            timerProgressBar: true,
            showConfirmButton: false
        });
    }

    // Get current queue
    getQueue() {
        return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    }

    // Process queue (Replay requests)
    async sync() {
        const queue = this.getQueue();
        if (queue.length === 0) return;

        console.log(`📡 Sincronizando ${queue.length} peticiones pendientes...`);

        // Create a temporary axios instance to avoid circular dependency loops with interceptors
        // or just use the base URL from config
        // NOTE: We rely on the absolute URLs stored or base URL if relative.
        // Assuming urls are relative to baseURL, we need an instance with baseURL.
        // Importing 'api' here might cause circular dep if api imports SyncService.
        // Better to create a fresh axios instance or use direct axios with full config.

        // Let's iterate and try to send
        // Strategy: Process one by one. If one fails, stop? Or try all?
        // Simple strategy: Try all, remove successful ones.

        const newQueue = [];
        let successCount = 0;

        for (const req of queue) {
            try {
                // We use the imported api instance? 
                // To avoid circular dep, we can pass the api instance or use raw axios if we know expectations.
                // But we need the Authorization header usually. 
                // Let's grab the token from localStorage manually if needed.
                const user = JSON.parse(localStorage.getItem('user'));
                const headers = req.headers || {};
                if (user && user.accessToken) {
                    headers['Authorization'] = 'Bearer ' + user.accessToken;
                }

                await axios({
                    url: req.url, // Ensure this is full URL or we have baseURL. 
                    // In api.js we have baseURL. The intercepted config.url usually has baseURL combined or relative.
                    // Safest is to use the config from capture.
                    method: req.method,
                    data: req.data,
                    headers: headers,
                    baseURL: 'https://sistemas-incidencias-sirsi.onrender.com/api' // Hardcoded for safety or import config
                });

                successCount++;
                console.log("✅ Petición sincronizada:", req.url);

            } catch (error) {
                console.error("❌ Fallo al sincronizar:", req.url, error);
                // If network error, keep it. If 400/500, maybe discard or move to dead-letter?
                // For now, keep in queue only if network error. 
                if (!error.response) {
                    newQueue.push(req); // Still offline?
                } else {
                    // Server rejected it (e.g. duplicate, validation). Discard and notify?
                    console.warn("⚠️ Descartando petición por error de servidor:", error.message);
                }
            }
        }

        // Update queue
        localStorage.setItem(QUEUE_KEY, JSON.stringify(newQueue));

        if (successCount > 0) {
            Swal.fire({
                icon: 'success',
                title: 'Sincronización Completada',
                text: `Se subieron ${successCount} cambios pendientes.`,
                toast: true,
                position: 'bottom-end',
                timer: 4000,
                showConfirmButton: false
            });
        }
    }
}

export default new SyncService();
