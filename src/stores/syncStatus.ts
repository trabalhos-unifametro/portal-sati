import { defineStore } from 'pinia';
import { ref } from 'vue';

export type SyncState = 'updated' | 'updating' | 'cached';

export const useSyncStatus = defineStore('syncStatus', () => {
  const state = ref<SyncState>('updated');
  const activeRequests = ref<number>(0);
  const lastUpdatedAt = ref<string | null>(null);

  const startRequest = () => {
    activeRequests.value += 1;
    state.value = 'updating';
  };

  const finishSuccess = () => {
    activeRequests.value = Math.max(0, activeRequests.value - 1);
    lastUpdatedAt.value = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
    if (activeRequests.value === 0) {
      state.value = 'updated';
    }
  };

  const finishError = () => {
    activeRequests.value = Math.max(0, activeRequests.value - 1);
    if (activeRequests.value === 0) {
      state.value = 'cached';
    }
  };

  const setCached = () => {
    state.value = 'cached';
  };

  const setUpdated = () => {
    state.value = 'updated';
    lastUpdatedAt.value = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return {
    state,
    activeRequests,
    lastUpdatedAt,
    startRequest,
    finishSuccess,
    finishError,
    setCached,
    setUpdated,
  };
});
