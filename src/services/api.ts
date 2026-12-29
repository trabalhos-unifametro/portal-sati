import { type InjectionKey } from 'vue';
import axios, { type AxiosInstance } from 'axios';
import { baseUrl } from '@/settings';
import { session } from '@/stores/session';

export const apiSymbol: InjectionKey<AxiosInstance> = Symbol();

let apiInstance: AxiosInstance | null = null;

export function apis(): AxiosInstance {
  if (apiInstance) {
    return apiInstance;
  }

  const api = axios.create({
    baseURL: baseUrl,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/plain, */*',
    },
  });

  api.interceptors.request.use((config: any) => {
    const userSession: any = session();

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
    (response: any) => Promise.resolve(response),
    (error: any) => Promise.reject(error)
  );

  apiInstance = api;
  return apiInstance;
}
