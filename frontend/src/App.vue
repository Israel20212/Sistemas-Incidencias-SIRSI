<script setup>
import { RouterView } from 'vue-router'
import { useNetworkStore } from '@/stores/network';

const networkStore = useNetworkStore();
</script>

<template>
  <div v-if="!networkStore.isOnline" class="offline-banner">
    ⚠️ Estás trabajando sin conexión Internet
  </div>
  <RouterView />
</template>

<style>
/* ... */
.offline-banner {
  background: #ff9800; /* Naranja standard */
  color: white;
  text-align: center;
  padding: 8px;
  font-weight: bold;
  position: sticky;
  top: 0;
  z-index: 9999;
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);
}
</style>

<style>
/* Global resets or base styles if needed, though base.css handles most */
html, body {
  height: 100%;
  margin: 0;
  padding: 0;
}
</style>
