import api from '@/api/axios';

export type Institution = {
    id: string;
    name: string;
    status: string;
    sections_count: number;
    created_at?: string;
};

export type InstitutionDetails = {
    id: string;
    name: string;
    status: string;
    description?: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
    sections_count: number;
    employees_count: number;
    manager_id?: string;
    manager_email?: string;
    co_manager_id?: string;
    co_manager_email?: string;
};

export async function listInstitutions(status?: string, page = 1, limit = 50) {
    const params: Record<string, string | number> = { page, limit };
    if (status) params.status = status;
    const response = await api.get('/super-admin/institutions', { params });
    return response.data;
}

export async function getInstitutionDetails(id: string) {
    const response = await api.get(`/super-admin/institutions/${id}`);
    return response.data;
}

export async function deleteInstitution(id: string) {
    const response = await api.delete(`/super-admin/institutions/${id}`);
    return response.data;
}

export async function changeManagerPassword(
    userId: string,
    newPassword: string,
    confirmPassword: string
) {
    const response = await api.patch(`/super-admin/users/${userId}/change-password`, {
        newPassword,
        confirmPassword,
    });
    return response.data;
}