<script setup lang="ts">
import { useRouter } from 'vue-router';
import logoHorizontal from '@/assets/images/logo-horizontal.png';

const router = useRouter();

const goHome = () => {
  router.push('/');
};
</script>

<template>
  <main class="sati-not-found">
    <section class="sati-not-found-card" role="region" aria-labelledby="sati-404-title">
      <div class="sati-not-found-logo">
        <img :src="logoHorizontal" alt="S.A.T.I — Sistema de Análise de Tempo de Internação" />
      </div>

      <p class="sati-not-found-code" aria-hidden="true">404</p>
      <h1 id="sati-404-title" class="sati-not-found-title">Página não encontrada</h1>
      <p class="sati-not-found-text">
        O endereço que você tentou acessar não existe ou foi movido. Retorne para a tela inicial do Portal S.A.T.I.
      </p>

      <button type="button" class="sati-not-found-btn" @click="goHome">
        <i class="bi bi-house-door me-2" aria-hidden="true"></i>
        Voltar para o início
      </button>
    </section>

    <footer class="sati-not-found-footer">
      Copyright © S.A.T.I — Sistema de Análise de Tempo de Internação
    </footer>
  </main>
</template>

<style scoped>
.sati-not-found {
  min-height: 100vh;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  background: linear-gradient(150deg, #0f2a2e 0%, #1c6f77 58%, #259aa3 100%);
  color: #1f2937;
}

.sati-not-found-card {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border-radius: 18px;
  padding: 36px 28px;
  text-align: center;
  box-shadow: 0 22px 54px rgba(15, 42, 46, 0.32);
  border-top: 5px solid #32cdd6;
}

.sati-not-found-logo {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.sati-not-found-logo img {
  max-width: 220px;
  width: 100%;
  height: auto;
  object-fit: contain;
}

.sati-not-found-code {
  margin: 0;
  font-size: 3.75rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
  color: #1c6f77;
}

.sati-not-found-title {
  margin: 12px 0 8px;
  font-size: 1.4rem;
  font-weight: 700;
  color: #0f2a2e;
}

.sati-not-found-text {
  margin: 0 0 26px;
  font-size: 0.96rem;
  line-height: 1.55;
  color: #4b5563;
}

.sati-not-found-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  border: none;
  border-radius: 10px;
  padding: 13px 20px;
  font-size: 1rem;
  font-weight: 600;
  color: #ffffff;
  background-color: #1c6f77;
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.15s ease;
}

.sati-not-found-btn:hover {
  background-color: #155960;
}

.sati-not-found-btn:active {
  transform: translateY(1px);
}

.sati-not-found-footer {
  margin-top: 24px;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.85);
  text-align: center;
}
</style>
