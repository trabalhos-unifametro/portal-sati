<script setup lang="ts">
  import {Loading} from "@/stores/loading";

  const load = Loading()
  const year = new Date().getFullYear()
</script>

<template>
  <div class="footer" :class="{ 'loading': load.loading }">
    Copyright © {{ year }} S.A.T.I — Sistema de Análise de Tempo de Internação
  </div>
</template>

<style scoped>

</style>