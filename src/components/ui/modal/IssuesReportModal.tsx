import styles from '@/styles/ui/issuesReportModal.module.css';

import type {
    BlockchainVerificationIssue,
    BlockchainVerificationIssueMeta,
} from '@/services/blockchainVerification.service';

type ComparisonSummary = {
    expectedLabel: string;
    expectedValue: string;
    actualLabel: string;
    actualValue: string;
};

type Props = {
    isOpen: boolean;
    issues: BlockchainVerificationIssue[];
    onClose: () => void;
};

function normalizeValue(value: unknown) {
    if (value === null || value === undefined || value === '') {
        return null;
    }
    if (typeof value === 'boolean') {
        return value ? 'true' : 'false';
    }
    return String(value);
}

function getComparison(meta: BlockchainVerificationIssueMeta | null): ComparisonSummary | null {
    if (!meta) return null;

    const comparisons: Array<{
        expectedKey: keyof BlockchainVerificationIssueMeta;
        expectedLabel: string;
        actualKey: keyof BlockchainVerificationIssueMeta;
        actualLabel: string;
    }> = [
        {
            expectedKey: 'expected',
            expectedLabel: 'Expected',
            actualKey: 'retrieved',
            actualLabel: 'Retrieved',
        },
        {
            expectedKey: 'expectedStatus',
            expectedLabel: 'Expected',
            actualKey: 'anchoredStatus',
            actualLabel: 'Retrieved',
        },
        {
            expectedKey: 'derivedStatus',
            expectedLabel: 'Expected',
            actualKey: 'databaseStatus',
            actualLabel: 'Retrieved',
        },
        {
            expectedKey: 'databaseHash',
            expectedLabel: 'Expected',
            actualKey: 'blockchainHash',
            actualLabel: 'Retrieved',
        },
    ];

    for (const item of comparisons) {
        const expectedValue = normalizeValue(meta[item.expectedKey]);
        const actualValue = normalizeValue(meta[item.actualKey]);

        if (expectedValue || actualValue) {
            return {
                expectedLabel: item.expectedLabel,
                expectedValue: expectedValue || 'N/A',
                actualLabel: item.actualLabel,
                actualValue: actualValue || 'N/A',
            };
        }
    }

    return null;
}

export function IssuesReportModal({
    isOpen,
    issues,
    onClose,
}: Props) {
    if (!isOpen || issues.length === 0) {
        return null;
    }

    return (
        <div
            className={styles.overlay}
            onClick={onClose}
        >
            <div
                className={styles.modal}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={styles.header}>
                    <div>
                        <h2>Verification Issues Report</h2>
                        <p>
                            Review detected verification issues before continuing through the page.
                        </p>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                    >
                        إغلاق
                    </button>
                </div>

                <div className={styles.body}>
                    {issues.map((issue, index) => {
                        const comparison = getComparison(issue.meta);
                        const stepOrder = issue.meta?.stepOrder;

                        return (
                            <article
                                key={`${issue.code}-${index}`}
                                className={styles.issueCard}
                            >
                                <div className={styles.issueHeader}>
                                    <div className={styles.titleWrap}>
                                        <h3>{issue.code}</h3>
                                        <span className={styles.severityBadge}>
                                            {issue.severity}
                                        </span>
                                        {typeof stepOrder === 'number' ? (
                                            <span className={styles.stepBadge}>
                                                Step {stepOrder}
                                            </span>
                                        ) : null}
                                    </div>
                                </div>

                                <p className={styles.message}>
                                    {issue.message}
                                </p>

                                {comparison ? (
                                    <div className={styles.comparisonRow}>
                                        <div className={styles.expectedBox}>
                                            <span className={styles.compareLabel}>
                                                {comparison.expectedLabel}
                                            </span>
                                            <strong>
                                                {comparison.expectedValue}
                                            </strong>
                                        </div>

                                        <div className={styles.actualBox}>
                                            <span className={styles.compareLabel}>
                                                {comparison.actualLabel}
                                            </span>
                                            <strong>
                                                {comparison.actualValue}
                                            </strong>
                                        </div>
                                    </div>
                                ) : null}
                            </article>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
