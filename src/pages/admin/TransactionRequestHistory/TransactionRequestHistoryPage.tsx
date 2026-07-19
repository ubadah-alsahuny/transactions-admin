import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';

import styles from '@/styles/admin/transactionRequestHistory.module.css';

import Input from '@/components/ui/input/Input';
import { Button } from '@/components/ui/button/Button';
import { DataBlock } from '@/components/ui/dataBlock/DataBlock';
import { VerticalTimeline } from '@/components/ui/timeline/VerticalTimeline';

import {
    getTransactionRequestHistory,
    type TransactionRequestHistoryData,
} from '@/services/transactionRequestHistory.service';

import { getInstitutionDetails } from '@/services/institutions.service';

import {
    mapTransactionRequestStatus,
    mapTransactionStepStatus,
} from '@/utils/statusMapping';

function formatDate(value: string | null | undefined) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString('ar-SY');
}

export default function TransactionRequestHistoryPage() {
    const [requestId, setRequestId] = useState('');
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState<TransactionRequestHistoryData | null>(null);
    const [institutionName, setInstitutionName] = useState<string | null>(null);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        if (!requestId.trim()) {
            toast.error('يرجى إدخال معرف الطلب');
            return;
        }

        setLoading(true);
        try {
            const res = await getTransactionRequestHistory(requestId.trim());
            if (!res.success) {
                toast.error('فشل تحميل بيانات الطلب');
                setHistory(null);
                setInstitutionName(null);
                return;
            }
            setHistory(res.data);

            try {
                const institutionRes = await getInstitutionDetails(res.data.request.institutionId);
                setInstitutionName(institutionRes?.data?.name ?? null);
            } catch {
                setInstitutionName(null);
            }
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'حدث خطأ أثناء تحميل الطلب');
            setHistory(null);
            setInstitutionName(null);
        } finally {
            setLoading(false);
        }
    };

    const requestInfo = useMemo(() => {
        if (!history) return null;
        const { request, transaction, citizen } = history;
        return {
            'الحالة': mapTransactionRequestStatus(request.status),
            'الخطوة الحالية': request.currentStep,
            'المؤسسة': institutionName || '—',
            'المعاملة': transaction.name,
            'المواطن': citizen.name,
            'الرقم الوطني': citizen.nationalId,
            'تاريخ الإنشاء': formatDate(request.createdAt),
            'آخر تحديث': formatDate(request.updatedAt),
        };
    }, [history, institutionName]);

    function handleOpenVerificationPage() {
        if (!history?.request.id) return;
        window.open(
            `/admin/transaction-history/${history.request.id}/verification`,
            '_blank',
            'noopener,noreferrer'
        );
    }

    const timelineItems = useMemo(() => {
        if (!history) return [];
        return [...history.steps]
            .sort((a, b) => a.stepOrder - b.stepOrder)
            .map((step) => ({
                id: step.id,
                marker: step.stepOrder,
                header: (
                    <div className={styles.stepHeader}>
                        <div className={styles.stepTitles}>
                            <h4>
                                {step.sectionName}
                            </h4>
                            <p>
                                {step.institutionName}
                            </p>
                        </div>
                        <span
                            className={styles.badge}
                            data-status={step.status}
                        >
                            {mapTransactionStepStatus(step.status)}
                        </span>
                    </div>
                ),
                body: (
                    <div className={styles.stepBody}>
                        <DataBlock
                            title="بيانات الخطوة"
                            data={step.data}
                            emptyText="لا يوجد بيانات لهذه الخطوة"
                        />
                    </div>
                ),
                footer: (
                    <>
                        <span>
                            الموظف: {step.processor?.name || '—'}
                        </span>
                        <span>
                            البريد: {step.processor?.email || '—'}
                        </span>
                        <span>
                            الدور: {step.processor?.role || '—'}
                        </span>
                        <span>
                            التاريخ: {formatDate(step.processedAt)}
                        </span>
                    </>
                ),
            }));
    }, [history]);

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1>
                        سجل طلب المعاملة
                    </h1>
                    <p>
                        أدخل معرف الطلب لعرض تفاصيل الطلب والمراحل
                    </p>
                </div>

                {history ? (
                    <span
                        className={styles.badge}
                        data-status={history.request.status}
                    >
                        {mapTransactionRequestStatus(history.request.status)}
                    </span>
                ) : null}
            </div>

            <form className={styles.searchCard} onSubmit={handleSubmit}>
                <div className={styles.searchRow}>
                    <div className={styles.searchInput}>
                        <Input
                            label="معرف الطلب"
                            onChange={setRequestId}
                            required
                        />
                    </div>

                    <Button
                        type="submit"
                        variant="primary"
                        disabled={loading}
                    >
                        {loading ? 'جارٍ التحميل...' : 'بحث'}
                    </Button>
                </div>
            </form>

            {loading ? (
                <div className={styles.loading}>
                    جارٍ تحميل البيانات...
                </div>
            ) : null}

            {history ? (
                <div className={styles.content}>
                    <div className={styles.actionsRow}>
                        <Button
                            type="button"
                            variant="submit"
                            onClick={handleOpenVerificationPage}
                        >
                            التحقق من صحة الطلب على البلوكشين
                        </Button>
                    </div>

                    <DataBlock
                        title="ملخص الطلب"
                        data={requestInfo}
                    />

                    <DataBlock
                        title="البيانات التراكمية"
                        data={history.cumulativeData}
                        emptyText="لا يوجد بيانات تراكمية"
                    />

                    <div className={styles.timelineCard}>
                        <div className={styles.timelineHeader}>
                            <h3>
                                المراحل
                            </h3>
                        </div>
                        <VerticalTimeline items={timelineItems} />
                    </div>
                </div>
            ) : null}
        </div>
    );
}
