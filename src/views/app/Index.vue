<script lang="ts">
import { defineComponent } from 'vue';
import { Tooltip } from 'bootstrap';
import LeftSidebar from "@/components/base/LeftSidebar.vue";
import TopBar from "@/components/base/TopBar.vue";
import FooterTemplate from "@/components/base/Footer.vue";
import { Loading } from "@/stores/loading";
import Card from "@/components/Card.vue";

export default defineComponent({
  components: {
    // eslint-disable-next-line vue/no-unused-components
    Card,
    LeftSidebar,
    TopBar,
    FooterTemplate,
  },
  data: () => ({
    closeLeftSidebar: false,
    mobileDrawerOpen: false,
    load: Loading(),
  }),
  mounted() {
    new Tooltip(document.body, {
      selector: "[data-bs-toggle='tooltip']",
    });
  },
});
</script>

<template>
  <div
    class="layout-app"
    :class="{
      'closed-left-sidebar': closeLeftSidebar,
      'mobile-drawer-open': mobileDrawerOpen,
    }"
  >
    <div
      v-if="mobileDrawerOpen"
      class="sidebar-backdrop"
      @click="mobileDrawerOpen = false"
    ></div>
    <LeftSidebar
      v-model="closeLeftSidebar"
      :mobile-open="mobileDrawerOpen"
      @close-mobile="mobileDrawerOpen = false"
    />
    <TopBar @toggle-mobile-menu="mobileDrawerOpen = !mobileDrawerOpen" />
    <div class="app">
      <div class="content-app" :class="{ 'loading': load.loading }">
        <div class="loading-full-screen sati-loading-overlay" v-if="load.loading">
          <div class="sati-loading-card">
            <div class="sati-loading-ring"></div>
            <div class="sati-loading-title">Carregando dados...</div>
            <div class="sati-loading-subtitle">
              Conectando ao servidor do Portal S.A.T.I. Na primeira carga, pode levar alguns segundos enquanto o servidor desperta.
            </div>
          </div>
        </div>
        <RouterView />
      </div>
      <FooterTemplate />
    </div>
  </div>
</template>

<style lang="scss">
@import url('../../assets/stylesheets/layout-app.scss');

.sati-loading-overlay {
  backdrop-filter: blur(6px);
  background: rgba(15, 42, 46, 0.58) !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.sati-loading-card {
  background: #ffffff;
  color: #1f2937;
  max-width: 380px;
  width: 100%;
  border-radius: 16px;
  padding: 28px 24px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
  border-top: 4px solid #1c6f77;
}

.sati-loading-ring {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 4px solid rgba(28, 111, 119, 0.18);
  border-top-color: #1c6f77;
  border-right-color: #32cdd6;
  margin: 0 auto 16px;
  animation: satiSpin 0.85s linear infinite;
}

.sati-loading-title {
  font-size: 16px;
  font-weight: 700;
  color: #1c6f77;
  margin-bottom: 8px;
}

.sati-loading-subtitle {
  font-size: 13px;
  line-height: 1.5;
  color: #4b5563;
}

@keyframes satiSpin {
  to {
    transform: rotate(360deg);
  }
}
</style>
