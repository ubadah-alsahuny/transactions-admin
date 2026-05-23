const institutionStatusMap: Record<string, string> = {
    'active': 'نشطة',
    'not_active': 'قيد المراجعة',
    'suspended': 'معلقة',
};

const requestStatusMap: Record<string, string> = {
    'pending': 'قيد المراجعة',
    'in_progress': 'قيد المعالجة',
    'rejected': 'مرفوض',
    'completed': 'مكتمل',
    'approved': 'مقبول',
};

export function mapInstitutionStatus(status: string): string {
    return institutionStatusMap[status] || status;
}

export function mapRequestStatus(status: string): string {
    return requestStatusMap[status] || status;
}
