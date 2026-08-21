import api from '@/api/axios';

export type UnemployedEmployee = {
    user_id: string;
    institution_id: string | null;
    full_name: string;
    hired_at: string | null;
    is_active: boolean;
    last_institution_id: string | null;
    email: string;
    role: string | null;
    last_institution_name: string | null;
    last_institution_status: string | null;
};

export type Pagination = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

export type ReassignInvalidation = {
    code: string;
    employeeId: string;
    fullName: string | null;
    role: string | null;
    reason: string;
    currentInstitutionId: string | null;
    currentInstitutionName: string | null;
};

export type ReassignEmployeeResult = {
    user_id: string;
    institution_id: string;
    full_name: string;
    is_active: boolean;
};

export async function listUnemployedEmployees(page = 1, limit = 30) {
    const response = await api.get('/super-admin/employees/unemployed', {
        params: { page, limit },
    });
    return response.data;
}

export async function reassignEmployees(institutionId: string, employeeIds: string[]) {
    const response = await api.post('/super-admin/employees/reassign', {
        institutionId,
        employeeIds,
    });
    return response.data;
}