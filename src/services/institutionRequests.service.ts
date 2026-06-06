import api from '@/api/axios';

export type InstitutionRequest = {
    id: string;
    name: string;
    description?: string;
    status: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
};

// type Pagination = {
//     page: number;
//     limit: number;
//     total: number;
//     totalPages: number;
// };

export async function listRequests(page = 1, limit = 20) {
    const response = await api.get('/super-admin/institution-requests', {
        params: { page, limit },
    });
    return response.data;
}

export async function getRequestDetails(id: string) {
    const response = await api.get(`/super-admin/institution-requests/${id}`);
    return response.data;
}

export async function approveRequest(id: string) {
    const response = await api.post(`/super-admin/institutions/${id}/approve`);
    return response.data;
}

export async function rejectRequest(id: string, reason?: string) {
    const response = await api.post(`/super-admin/institutions/${id}/reject`, { reason });
    return response.data;
}
