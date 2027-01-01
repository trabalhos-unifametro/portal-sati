import { type InjectionKey } from 'vue';
import axios, { type AxiosInstance } from 'axios';
import { baseUrl } from '@/settings';
import { session } from '@/stores/session';
import { useSyncStatus } from '@/stores/syncStatus';

export const apiSymbol: InjectionKey<AxiosInstance> = Symbol();

let apiInstance: AxiosInstance | null = null;

export function apis(): AxiosInstance {
  if (apiInstance) {
    return apiInstance;
  }

  const api = axios.create({
    baseURL: baseUrl,
    timeout: 65000, // Tolera cold start do Render Free
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/plain, */*',
    },
  });

  api.interceptors.request.use((config: any) => {
    const userSession: any = session();

    if (config.method?.toLowerCase() === 'get') {
      try {
        useSyncStatus().startRequest();
      } catch {
        // Store ainda não inicializada
      }
    }

    if (userSession.isLoggedIn && userSession.user?.token_api) {
      const token: string = userSession.user.token_api;
      config.headers = {
        ...config.headers,
        Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
      };
    }

    return config;
  });

  api.interceptors.response.use(
    (response: any) => {
      if (response.config?.method?.toLowerCase() === 'get') {
        try {
          useSyncStatus().finishSuccess();
        } catch {
          // ignore
        }
      }
      return Promise.resolve(response);
    },
    (error: any) => {
      if (error.config?.method?.toLowerCase() === 'get') {
        try {
          useSyncStatus().finishError();
        } catch {
          // ignore
        }
      }
      return Promise.reject(error);
    }
  );

  apiInstance = api;
  return apiInstance;
}
