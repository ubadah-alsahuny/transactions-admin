import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {

    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization =
            `Bearer ${token}`;
    }

    return config;
});

// --- Response interceptor للتحقق من انتهاء التوكن ---
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// --- GET request caching (dedup + short TTL) ---
const cache = new Map<string, { promise: ReturnType<typeof api.get>; timestamp: number }>();
const CACHE_TTL = 5000;

const originalGet = api.get.bind(api) as <T = any, R = AxiosResponse<T, any>, D = any>(
    url: string,
    config?: AxiosRequestConfig<D>
) => Promise<R>;

api.get = function cachedGet<T = any, R = AxiosResponse<T, any>, D = any>(
    url: string,
    config?: AxiosRequestConfig<D>
) {
    const fullUrl = axios.getUri(config ? { ...config, url } : { url });

    const existing = cache.get(fullUrl);
    if (existing && Date.now() - existing.timestamp < CACHE_TTL) {
        return existing.promise as Promise<R>;
    }

    const promise = originalGet<T, R, D>(url, config);

    cache.set(fullUrl, { promise, timestamp: Date.now() });

    promise.catch(() => {
        cache.delete(fullUrl);
    });

    promise.finally(() => {
        setTimeout(() => {
            if (cache.get(fullUrl)?.promise === promise) {
                cache.delete(fullUrl);
            }
        }, CACHE_TTL);
    });

    return promise;
};

export default api;