import axios from 'axios';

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

// --- GET request caching (dedup + short TTL) ---
const cache = new Map<string, { promise: ReturnType<typeof api.get>; timestamp: number }>();
const CACHE_TTL = 5000;

const originalGet = api.get.bind(api);

api.get = function cachedGet(url: string, config?: any) {
    const fullUrl = axios.getUri(config ? { ...config, url } : { url });

    const existing = cache.get(fullUrl);
    if (existing && Date.now() - existing.timestamp < CACHE_TTL) {
        return existing.promise;
    }

    const promise = originalGet(url, config);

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
