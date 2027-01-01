<script setup lang="ts">
import AccountCircle from "vue-material-design-icons/AccountCircle.vue";
import Logout from "vue-material-design-icons/Logout.vue";
import Key from "vue-material-design-icons/Key.vue";
import logoHorizontal from "@/assets/images/logo-horizontal.png";
import { session } from "@/stores/session";
import { useSyncStatus } from "@/stores/syncStatus";
import { useRouter } from 'vue-router';
import { getListNotifications, readNotifications } from "@/services/notification_service";
import { computed, onBeforeUnmount, onMounted, ref, type Ref, type UnwrapRef } from "vue";
import type { NotificationItem } from "@/interfaces";
import { formatDate } from "@/utils";
import { SelectedNotification } from "@/stores/notifications";

const emit = defineEmits(['toggle-mobile-menu']);
const s = session();
const syncStatus = useSyncStatus();
const router = useRouter();
const selectedNotification = SelectedNotification();
const notifications: Ref<UnwrapRef<NotificationItem[]>> = ref([]);
const wasNotRead: Ref<UnwrapRef<number>> = ref(0);
const intervalNotifications: Ref<UnwrapRef<number | undefined>> = ref(undefined);

const statusLabel = computed(() => {
  if (syncStatus.state === 'updating') return 'Atualizando';
  if (syncStatus.state === 'cached') return 'Cache';
  return 'Atualizado';
});

const statusTooltip = computed(() => {
  if (syncStatus.state === 'updating') {
    return 'Buscando dados atualizados da API...';
  }
  if (syncStatus.state === 'cached') {
    return 'Não foi possível atualizar agora. Exibindo últimos dados salvos em cache.';
  }
  return syncStatus.lastUpdatedAt
    ? `Dados sincronizados às ${syncStatus.lastUpdatedAt}`
    : 'Dados atualizados da API';
});

const listNotifications = async () => {
  if (s.user?.id !== undefined) {
    await getListNotifications(s.user?.id)
      .then((response) => {
        notifications.value = [];
        wasNotRead.value = 0;

        const list: NotificationItem[] = response.data ?? [];
        for (const item of list) {
          if (!item.read) wasNotRead.value++;

          notifications.value.push({
            id: item.id,
            title: item.title,
            message: item.message,
            read: item.read,
            type: item.type,
            created_at: formatDate(item.created_at),
            patient_id: item?.patient_id,
            unit_id: item?.unit_id,
          });
        }
      })
      .catch((err) => console.log(err));
  }
};

const redirectNotification = async (notification: NotificationItem) => {
  if (s.user?.id !== undefined) {
    await readNotifications(s.user.id, notification.id)
      .then(async () => {
        await listNotifications();
        if (notification.type.toUpperCase() === "PATIENT") {
          await router.push({ name: 'patients' });
          selectedNotification.setPatientID(notification?.patient_id);
        } else if (notification.type.toUpperCase() === "UNIT" && notification?.unit_id !== undefined) {
          await router.push({ name: 'unit', params: { id: notification?.unit_id } });
        } else if (notification.type.toUpperCase() === "UNIT" && notification?.unit_id === undefined) {
          await router.push({ name: 'units' });
        }
      })
      .catch((err) => console.log(err));
  }
};

const logOut = () => {
  s.logout();
  router.replace('/auth/login');
};

onMounted(async () => {
  if (intervalNotifications.value !== undefined) clearInterval(intervalNotifications.value);
  intervalNotifications.value = undefined;
  await listNotifications();
  intervalNotifications.value = window.setInterval(listNotifications, 30000);
});

onBeforeUnmount(() => {
  if (intervalNotifications.value !== undefined) {
    clearInterval(intervalNotifications.value);
  }
});
</script>

<template>
  <header class="top-appbar">
    <div class="top-appbar-left">
      <button
        type="button"
        class="btn-mobile-menu"
        aria-label="Abrir menu"
        @click="emit('toggle-mobile-menu')"
      >
        <i class="bi-list"></i>
      </button>
      <img
        :src="logoHorizontal"
        alt="Portal S.A.T.I — Sistema de Análise de Tempo de Internação"
        class="top-appbar-logo"
      />
    </div>
    <div class="group-btns-header">
      <div
        class="sync-status-badge"
        :class="`sync-status-badge--${syncStatus.state}`"
        :title="statusTooltip"
      >
        <span class="sync-status-dot"></span>
        <span>{{ statusLabel }}</span>
      </div>

      <button type="button" class="btn-icon-header">
        <i class="bi-bell-fill text-white"></i>
        <div class="count-notifications" v-if="wasNotRead > 0">{{ wasNotRead }}</div>
        <div class="menu-notifications" v-if="notifications.length > 0">
          <div
            class="item-notification"
            v-for="(notification, index) in notifications"
            :key="`notification-${notification.id}-${index}`"
            :class="{ 'was-not-read': notification.read }"
            @click="redirectNotification(notification)"
          >
            <div class="item-notification-check"></div>
            <div class="item-notification-body">
              <div class="item-notification-message">
                <div v-html="notification.message"></div>
              </div>
              <div class="item-notification-footer">
                <span>{{ notification.read ? 'Lida' : 'Não lida' }}</span> <span>{{ notification.created_at }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="menu-notifications" v-else>
          <div class="item-notification">
            <div class="item-notification-body">
              <div class="item-notification-message">
                <div class="w-100 text-center">Não há notificações.</div>
              </div>
            </div>
          </div>
        </div>
      </button>
      <button type="button" class="btn-icon-header">
        <i class="bi-person-fill text-white"></i>
        <div class="menu-user">
          <div class="header-menu">
            <div class="header-menu-prefix">
              <div class="header-menu-icon">
                <i class="bi-person-fill text-white"></i>
              </div>
            </div>
            <div class="header-menu-suffix">
              <div class="font-size-14px text-white">{{ s?.user?.name }}</div>
              <div class="font-size-12px text-white">{{ s?.user?.role }}</div>
            </div>
          </div>
          <router-link :to="{ name: 'my-data' }" class="menu-item">
            <div class="menu-item-prefix">
              <account-circle size="30"></account-circle>
            </div>
            <div class="menu-item-suffix">
              <div class="font-size-14px">Meus dados</div>
              <div class="font-size-12px">Clique para visualizar seus dados</div>
            </div>
          </router-link>
          <router-link :to="{ name: 'redefine-password' }" class="menu-item">
            <div class="menu-item-prefix">
              <div style="transform: rotate(-45deg)">
                <key size="25"></key>
              </div>
            </div>
            <div class="menu-item-suffix">
              <div class="font-size-14px">Alterar senha</div>
              <div class="font-size-12px">Clique para redefinir sua senha</div>
            </div>
          </router-link>
          <button type="button" @click="logOut()" class="menu-item">
            <div class="menu-item-prefix">
              <logout size="25"></logout>
            </div>
            <div class="menu-item-suffix">
              <div class="font-size-16px">Sair</div>
            </div>
          </button>
        </div>
      </button>
    </div>
  </header>
</template>

<style scoped>
.sync-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(6px);
  transition: all 0.25s ease;
  user-select: none;
  flex-shrink: 0;
  white-space: nowrap;
}

@media screen and (max-width: 600px) {
  .sync-status-badge {
    padding: 4px 8px;
    font-size: 11px;
    gap: 5px;
  }
}

.sync-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.sync-status-badge--updated {
  background-color: rgba(16, 185, 129, 0.2);
  color: #d1fae5;
  border-color: rgba(52, 211, 153, 0.45);
}

.sync-status-badge--updated .sync-status-dot {
  background-color: #34d399;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.8);
}

.sync-status-badge--updating {
  background-color: rgba(59, 130, 246, 0.22);
  color: #dbeafe;
  border-color: rgba(96, 165, 250, 0.5);
}

.sync-status-badge--updating .sync-status-dot {
  background-color: #60a5fa;
  animation: syncPulse 1.1s infinite ease-in-out;
}

.sync-status-badge--cached {
  background-color: rgba(245, 158, 11, 0.22);
  color: #fef3c7;
  border-color: rgba(251, 191, 36, 0.55);
}

.sync-status-badge--cached .sync-status-dot {
  background-color: #fbbf24;
}

@keyframes syncPulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.35;
    transform: scale(0.78);
  }
}
</style>
