import api from '@/api/axios';

type LoginPayload = {
    email: string;
    password: string;
};

export async function login(
    payload: LoginPayload
) {
    const response = await api.post(
        '/super-admin/login',
        payload
    );
    return response.data;
}

export async function logout() {
    const response =
        await api.post('/super-admin/logout');
    return response.data;
}

export async function getMe() {
    const response =
        await api.get('/users/me');
    return response.data;
}