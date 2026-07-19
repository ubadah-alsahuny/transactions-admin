import api from '@/api/axios';

export type TransactionRequestStatus =
    | 'pending'
    | 'in_progress'
    | 'approved'
    | 'rejected'
    | 'completed';

export type TransactionStepStatus =
    | 'approved'
    | 'rejected'
    | 'waiting';

export type TransactionRequestHistoryRequest = {
    id: string;
    status: TransactionRequestStatus;
    currentStep: number;
    createdAt: string;
    updatedAt: string;
    institutionId: string;
};

export type TransactionRequestHistoryTransaction = {
    name: string;
};

export type TransactionRequestHistoryCitizen = {
    name: string;
    nationalId: string;
};

export type TransactionRequestHashes = {
    initialDataHash: string;
    initialDataHashMatchesDatabase: boolean;
    lastBlockHash: string;
    previousBlockHash: string;
};

export type TransactionRequestHistoryStepProcessor = {
    name: string;
    email: string;
    role: string;
};

export type TransactionStepData = Record<string, string>;

export type TransactionRequestHistoryStep = {
    id: string;
    stepOrder: number;
    sectionName: string;
    institutionName: string;
    status: TransactionStepStatus;
    processedAt: string | null;
    processor: TransactionRequestHistoryStepProcessor | null;
    data: TransactionStepData;
};

export type TransactionRequestHistoryData = {
    request: TransactionRequestHistoryRequest;
    transaction: TransactionRequestHistoryTransaction;
    citizen: TransactionRequestHistoryCitizen;
    transactionHashes: TransactionRequestHashes;
    steps: TransactionRequestHistoryStep[];
    cumulativeData: TransactionStepData;
};

export type TransactionRequestHistoryResponse = {
    success: boolean;
    data: TransactionRequestHistoryData;
};

export async function getTransactionRequestHistory(requestId: string) {
    const response = await api.get<TransactionRequestHistoryResponse>(
        `/super-admin/requests/history/${requestId}`
    );
    return response.data;
}
