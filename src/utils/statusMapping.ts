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

const transactionRequestStatusMap: Record<string, string> = {
    'pending': 'قيد المراجعة',
    'in_progress': 'قيد المعالجة',
    'approved': 'مقبول',
    'rejected': 'مرفوض',
    'completed': 'مكتمل',
};

const transactionStepStatusMap: Record<string, string> = {
    'waiting': 'بانتظار المعالجة',
    'approved': 'مقبول',
    'rejected': 'مرفوض',
};

export function mapInstitutionStatus(status: string): string {
    return institutionStatusMap[status] || status;
}

export function mapRequestStatus(status: string): string {
    return requestStatusMap[status] || status;
}

export function mapTransactionRequestStatus(status: string): string {
    return transactionRequestStatusMap[status] || status;
}

export function mapTransactionStepStatus(status: string): string {
    return transactionStepStatusMap[status] || status;
}
