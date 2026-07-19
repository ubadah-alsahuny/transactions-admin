import api from '@/api/axios';

import type { TransactionRequestStatus } from '@/services/transactionRequestHistory.service';

export type BlockchainVerificationRequest = {
    id: string;
    transactionId: string;
    transactionName: string;
    institutionId: string;
    institutionName: string;
    citizenId: string;
    citizenName: string;
    status: TransactionRequestStatus;
    currentStep: number;
    createdAt: string;
    updatedAt: string;
};

export type BlockchainVerificationChain = {
    isValid: boolean;
    proofEventsCount: number;
};

export type BlockchainVerificationVerdict = {
    allChecksPassed: boolean;
    derivedStatus: string;
    databaseStatus: string;
    finalizationExpected: boolean;
};

export type BlockchainVerificationCounts = {
    proofEvents: number;
    processedStepsInDatabase: number;
    processedStepsOnChain: number;
    missingProcessedSteps: number;
    unexpectedProcessedSteps: number;
    mismatchedStepDataHashes: number;
};

export type BlockchainVerificationCheck = {
    key: string;
    label: string;
    passed: boolean;
    severity: string;
    value: string;
    details: Record<string, unknown> | null;
};

export type BlockchainVerificationIssueMeta = {
    stepOrder?: number;
    expected?: string | number | boolean | null;
    retrieved?: string | number | boolean | null;
    expectedStatus?: string | null;
    anchoredStatus?: string | null;
    derivedStatus?: string | null;
    databaseStatus?: string | null;
    databaseHash?: string | null;
    blockchainHash?: string | null;
    anchored?: boolean | null;
    [key: string]: unknown;
};

export type BlockchainVerificationIssue = {
    code: string;
    message: string;
    severity: string;
    meta: BlockchainVerificationIssueMeta | null;
};

export type BlockchainVerificationStepHashMismatch = {
    stepOrder: number;
    databaseHash: string | null;
    blockchainHash: string | null;
};

export type BlockchainVerificationSummary = {
    status: string;
    verdict: BlockchainVerificationVerdict;
    counts: BlockchainVerificationCounts;
    checks: BlockchainVerificationCheck[];
    issues: BlockchainVerificationIssue[];
    requestCreationAnchored: boolean;
    requestPayloadHashAnchored: boolean;
    requestPayloadHashMatchesDatabase: boolean;
    processedStepsInDatabase: number;
    processedStepsOnChain: number;
    missingProcessedSteps: number[];
    unexpectedProcessedSteps: number[];
    mismatchedStepDataHashes: BlockchainVerificationStepHashMismatch[];
    finalizationAnchored: boolean;
    finalizationMatchesDatabase: boolean;
    derivedStatus: string;
    derivedStatusMatchesDatabase: boolean;
    allChecksPassed: boolean;
};

export type BlockchainProofTrailActor = {
    userId: string;
    role: string;
    identityHash: string;
};

export type BlockchainProofTrailItem = {
    txId: string;
    blockHash: string;
    blockIndex: number;
    blockTimestamp: string;
    timestamp: string;
    action: string;
    targetType: string;
    targetId: string;
    actor: BlockchainProofTrailActor;
    facts: Record<string, unknown>;
    publicKey: string;
    signature: string;
};

export type BlockchainVerificationData = {
    request: BlockchainVerificationRequest;
    chain: BlockchainVerificationChain;
    verification: BlockchainVerificationSummary;
    proofTrail: BlockchainProofTrailItem[];
};

export type BlockchainVerificationResponse = {
    success: boolean;
    data: BlockchainVerificationData;
};

export async function verifyTransactionRequestOnBlockchain(requestId: string) {
    const response = await api.get<BlockchainVerificationResponse>(
        `/blockchain/requests/${requestId}/verify`
    );
    return response.data;
}
