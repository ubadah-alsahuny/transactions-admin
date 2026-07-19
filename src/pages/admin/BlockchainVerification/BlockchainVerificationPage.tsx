import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Button } from '@/components/ui/button/Button';
import { DataBlock } from '@/components/ui/dataBlock/DataBlock';
import { IssuesReportModal } from '@/components/ui/modal/IssuesReportModal';
import { VerticalTimeline } from '@/components/ui/timeline/VerticalTimeline';
import {
    verifyTransactionRequestOnBlockchain,
    type BlockchainProofTrailItem,
    type BlockchainVerificationData,
    type BlockchainVerificationStepHashMismatch,
} from '@/services/blockchainVerification.service';
import { mapTransactionRequestStatus } from '@/utils/statusMapping';
import styles from '@/styles/admin/blockchainVerification.module.css';

function formatDate(value: string | null | undefined) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return `${date.toLocaleDateString('ar-SY')} ${date.toLocaleTimeString('ar-SY')}`;
}

function mapVerificationStatus(status: string) {
    const map: Record<string, string> = {
        passed: 'ناجح',
        failed: 'فاشل',
        pending: 'قيد التحقق',
    };
    return map[status] || status;
}

function mapBoolean(value: boolean) {
    return value ? 'نعم' : 'لا';
}

function formatAction(action: string) {
    return action
        .split('_')
        .filter(Boolean)
        .join(' ');
}

function mapVerificationCheckLabel(key: string, fallbackLabel: string) {
    const labelMap: Record<string, string> = {
        chain_valid: 'سلامة سلسلة البلوكشين',
        request_creation_anchored: 'تثبيت إنشاء الطلب على السلسلة',
        request_payload_hash: 'تطابق بصمة بيانات الطلب مع قاعدة البيانات',
        processed_steps_alignment: 'تطابق الخطوات المعالجة مع مسار البلوكشين',
        step_payload_hashes: 'تطابق بصمات بيانات الخطوات مع قاعدة البيانات',
        finalization_fact: 'تطابق حالة الإنهاء مع حالة قاعدة البيانات',
        derived_status: 'تطابق الحالة المشتقة من البلوكشين مع قاعدة البيانات',
    };

    return labelMap[key] || fallbackLabel;
}

function compactObject(
    entries: Record<string, unknown>
) {
    return Object.fromEntries(
        Object.entries(entries).filter(([, value]) => {
            if (value === null || value === undefined) {
                return false;
            }

            if (typeof value === 'string') {
                return value.trim().length > 0;
            }

            return true;
        })
    );
}

function shortenHash(hash: string | null | undefined, visibleChars = 3) {
    if (!hash) return '—';
    if (hash.length <= visibleChars) return hash;
    return `${hash.slice(0, visibleChars)}...`;
}

function renderHashDiff(expected: string | null, actual: string | null) {
    if (!expected && !actual) {
        return null;
    }

    if (!expected) {
        return <span className={styles.hashEmpty}>لا توجد قيمة متوقعة</span>;
    }

    if (!actual) {
        return (
            <>
                {expected.split('').map((char, index) => (
                    <span key={`expected-${index}`} className={styles.hashDiffChar}>
                        {char}
                    </span>
                ))}
            </>
        );
    }

    const maxLength = Math.max(expected.length, actual.length);
    return Array.from({ length: maxLength }, (_, index) => {
        const expectedChar = expected[index] ?? '';
        const actualChar = actual[index] ?? '';
        const differs = expectedChar !== actualChar;

        return (
            <span
                key={`hash-char-${index}`}
                className={differs ? styles.hashDiffChar : undefined}
            >
                {actualChar || '·'}
            </span>
        );
    });
}

function buildProofFacts(item: BlockchainProofTrailItem) {
    return compactObject({
        'المعاملة': item.facts.transactionName,
        'المؤسسة': item.facts.institutionName,
        'القسم': item.facts.sectionName,
        'الخطوة المعالجة': item.facts.processedStep ?? item.facts.firstStepOrder,
        'النتيجة': item.facts.result,
        'نوع الهدف': item.targetType,
    });
}

export default function BlockchainVerificationPage() {
    const { requestId } = useParams<{ requestId: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<BlockchainVerificationData | null>(null);
    const [issuesOpen, setIssuesOpen] = useState(false);

    useEffect(() => {
        let ignore = false;

        async function load() {
            if (!requestId) {
                navigate('/admin/transaction-history');
                return;
            }

            try {
                setLoading(true);
                const response = await verifyTransactionRequestOnBlockchain(requestId);
                if (ignore) return;

                if (!response.success) {
                    toast.error('فشل التحقق من الطلب على البلوكشين');
                    navigate('/admin/transaction-history');
                    return;
                }

                setData(response.data);
            } catch (err: any) {
                if (!ignore) {
                    toast.error(err?.response?.data?.error || 'حدث خطأ أثناء التحقق من البلوكشين');
                    navigate('/admin/transaction-history');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        void load();

        return () => {
            ignore = true;
        };
    }, [navigate, requestId]);

    useEffect(() => {
        if (data && data.verification.issues.length > 0) {
            setIssuesOpen(true);
        }
    }, [data]);

    const requestSummary = useMemo(() => {
        if (!data) return null;
        const request = data.request;
        return {
            'اسم المعاملة': request.transactionName,
            'المؤسسة': request.institutionName,
            'المواطن': request.citizenName,
            'الحالة': mapTransactionRequestStatus(request.status),
            'الخطوة الحالية': request.currentStep,
            'تاريخ الإنشاء': formatDate(request.createdAt),
            'آخر تحديث': formatDate(request.updatedAt),
        };
    }, [data]);

    const verificationSummary = useMemo(() => {
        if (!data) return null;
        const verification = data.verification;
        return {
            'حالة التحقق': mapVerificationStatus(verification.status),
            'جميع الفحوص ناجحة': mapBoolean(verification.allChecksPassed),
            'سلسلة البلوكشين سليمة': mapBoolean(data.chain.isValid),
            'عدد أحداث الإثبات': data.chain.proofEventsCount,
            'الحالة المشتقة': mapTransactionRequestStatus(verification.derivedStatus),
            'حالة قاعدة البيانات': mapTransactionRequestStatus(verification.verdict.databaseStatus),
            'التثبيت النهائي متوقع': mapBoolean(verification.verdict.finalizationExpected),
        };
    }, [data]);

    const countsSummary = useMemo(() => {
        if (!data) return null;
        const counts = data.verification.counts;
        return {
            'أحداث الإثبات': counts.proofEvents,
            'الخطوات المعالجة في قاعدة البيانات': counts.processedStepsInDatabase,
            'الخطوات المعالجة على السلسلة': counts.processedStepsOnChain,
            'الخطوات المفقودة': counts.missingProcessedSteps,
            'الخطوات غير المتوقعة': counts.unexpectedProcessedSteps,
            'عدم تطابق بصمات الخطوات': counts.mismatchedStepDataHashes,
        };
    }, [data]);

    const proofTrailItems = useMemo(() => {
        if (!data) return [];
        const trailState: 'normal' | 'broken' = data.chain.isValid
            ? 'normal'
            : 'broken';
        return data.proofTrail.map((item, index) => ({
            id: item.txId,
            marker: index + 1,
            lineState: trailState,
            markerState: trailState,
            header: (
                <div className={styles.trailHeader}>
                    <div className={styles.trailTitles}>
                        <h4>{formatAction(item.action)}</h4>
                        <p>{formatDate(item.timestamp)}</p>
                    </div>
                    <div className={styles.trailBadges}>
                        <span className={styles.smallBadge}>
                            Block #{item.blockIndex}
                        </span>
                        <span className={styles.smallBadge}>
                            TX {shortenHash(item.txId)}
                        </span>
                    </div>
                </div>
            ),
            body: (
                <div className={styles.trailBody}>
                    <DataBlock
                        title="تفاصيل الحدث"
                        data={buildProofFacts(item)}
                    />
                </div>
            ),
            footer: (
                <>
                    <span>الدور: {item.actor.role}</span>
                    <span>بصمة الكتلة: {shortenHash(item.blockHash)}</span>
                    <span>حدث السلسلة: {shortenHash(item.txId)}</span>
                </>
            ),
        }));
    }, [data]);

    const mismatchExamples = useMemo(() => {
        if (!data) return [];
        return data.verification.mismatchedStepDataHashes;
    }, [data]);

    const hasIssues = Boolean(data?.verification.issues.length);

    function renderMismatchExample(example: BlockchainVerificationStepHashMismatch) {
        return (
            <div className={styles.mismatchExample}>
                <div className={styles.mismatchHeader}>
                    <h4>الخطوة {example.stepOrder}</h4>
                    <span className={styles.smallBadge}>عدم تطابق</span>
                </div>

                <div className={styles.hashCompare}>
                    <div className={styles.hashPanel}>
                        <span className={styles.hashLabel}>القيمة المتوقعة</span>
                        <code className={styles.hashCode}>
                            {example.databaseHash || 'غير متوفر'}
                        </code>
                    </div>

                    <div className={styles.hashPanel}>
                        <span className={styles.hashLabel}>القيمة الموجودة على السلسلة</span>
                        <code className={styles.hashCode}>
                            {example.blockchainHash ? (
                                renderHashDiff(example.databaseHash, example.blockchainHash)
                            ) : (
                                <span className={styles.hashEmpty}>غير موجودة على السلسلة</span>
                            )}
                        </code>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className={styles.loading}>
                جاري التحقق من بيانات البلوكشين...
            </div>
        );
    }

    if (!data) {
        return null;
    }

    return (
        <>
            <IssuesReportModal
                isOpen={issuesOpen}
                issues={data.verification.issues}
                onClose={() => setIssuesOpen(false)}
            />

            <div className={styles.page}>
                <div className={styles.hero}>
                    <div>
                        <h1>التحقق من صحة الطلب على البلوكشين</h1>
                        <p>
                            عرض منظم لسلامة السلسلة، نتائج الفحوص، والمشكلات المكتشفة
                        </p>
                    </div>

                    <div className={styles.heroBadges}>
                        <span
                            className={styles.statusBadge}
                            data-state={data.verification.allChecksPassed ? 'success' : 'failed'}
                        >
                            {data.verification.allChecksPassed ? 'الطلب سليم' : 'تم اكتشاف مشكلات'}
                        </span>
                        <span
                            className={styles.statusBadge}
                            data-state={data.chain.isValid ? 'success' : 'failed'}
                        >
                            {data.chain.isValid ? 'السلسلة سليمة' : 'السلسلة غير سليمة'}
                        </span>
                    </div>
                </div>

                {hasIssues ? (
                    <div className={styles.issueActionRow}>
                        <Button
                            type="button"
                            variant="danger"
                            onClick={() => setIssuesOpen(true)}
                        >
                            عرض تقرير المشكلات
                        </Button>
                    </div>
                ) : null}

                <div className={styles.summaryGrid}>
                    <DataBlock title="ملخص الطلب" data={requestSummary} />
                    <DataBlock title="ملخص التحقق" data={verificationSummary} />
                </div>

                <DataBlock title="إحصائيات الفحص" data={countsSummary} />

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h3>نتائج الفحوص</h3>
                    </div>

                    <div className={styles.tableCard}>
                        <table className={styles.checksTable}>
                            <thead>
                                <tr>
                                    <th>خطوة التحقق</th>
                                    <th>النتيجة</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.verification.checks.map((check) => (
                                    <tr key={check.key}>
                                        <td>
                                            {mapVerificationCheckLabel(
                                                check.key,
                                                check.label
                                            )}
                                        </td>
                                        <td>
                                            <span
                                                className={styles.tableStatus}
                                                data-state={check.passed ? 'passed' : 'failed'}
                                            >
                                                {check.passed ? 'نجح' : 'فشل'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h3>مثال على اختلاف البصمات</h3>
                    </div>

                    {mismatchExamples.length === 0 ? (
                        <div className={styles.emptyState}>
                            لا توجد أمثلة على اختلاف البصمات.
                        </div>
                    ) : (
                        <div className={styles.tableCard}>
                            {renderMismatchExample(mismatchExamples[0])}

                            {mismatchExamples.length > 1 ? (
                                <details className={styles.moreExamples}>
                                    <summary>
                                        عرض أمثلة إضافية ({mismatchExamples.length - 1})
                                    </summary>
                                    <div className={styles.moreExamplesContent}>
                                        {mismatchExamples.slice(1).map((example) => (
                                            <div key={example.stepOrder}>
                                                {renderMismatchExample(example)}
                                            </div>
                                        ))}
                                    </div>
                                </details>
                            ) : null}
                        </div>
                    )}
                </section>

                <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                        <h3>سجل الإثبات على البلوكشين</h3>
                    </div>

                    <div className={styles.timelineCard}>
                        <VerticalTimeline items={proofTrailItems} />
                    </div>
                </section>
            </div>
        </>
    );
}
