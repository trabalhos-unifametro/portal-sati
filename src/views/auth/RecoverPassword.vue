<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

onMounted(() => {
  router.replace('/auth/login');
});
</script>

<template>
  <div class="d-flex justify-content-center align-items-center w-100 h-100 p-4 text-center">
    <div>Redirecionando para a tela de login...</div>
  </div>
</template>
