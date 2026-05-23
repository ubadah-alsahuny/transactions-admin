import { useState, useEffect } from 'react';
import styles from '@/styles/admin/institutionRequests.module.css';

import {
    MdCheckCircle,
    MdCancel,
    MdVisibility,
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { listRequests, approveRequest, rejectRequest } from '@/services/institutionRequests.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

export default function InstitutionRequests() {

    const navigate = useNavigate();

    const [requests, setRequests] = useState<
        { id: string; name: string; created_at: string }[]
    >([]);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => {
        let ignore = false;

        async function fetchRequests() {
            try {
                setLoading(true);
                const res = await listRequests();
                if (ignore) return;
                setRequests(res.data.items || []);
            } catch {
                if (!ignore) {
                    console.error('Failed to fetch requests');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchRequests();

        return () => {
            ignore = true;
        };
    }, []);

    async function handleApprove(id: string) {
        setActionLoading(id);
        try {
            await approveRequest(id);
            setRequests(prev => prev.filter(r => r.id !== id));
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل الموافقة على الطلب');
        } finally {
            setActionLoading(null);
        }
    }

    async function handleReject(id: string) {
        setActionLoading(id);
        try {
            await rejectRequest(id);
            setRequests(prev => prev.filter(r => r.id !== id));
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل رفض الطلب');
        } finally {
            setActionLoading(null);
        }
    }

    return (
        <div className={styles.page_container}>

            <div className={styles.page_header}>
                <div>
                    <h1>
                        طلبات المؤسسات
                    </h1>

                    <p>
                        مراجعة طلبات انضمام المؤسسات الحكومية
                    </p>
                </div>

                <div className={styles.header_icon}>
                    <MdCheckCircle size={34}/>
                </div>
            </div>

            <div className={styles.table_card}>

                <div className={styles.table_header}>
                    <input
                        type="text"
                        placeholder="ابحث عن مؤسسة..."
                        className={styles.search_input}
                    />
                </div>

                <div className={styles.table_wrapper}>
                    <table className={styles.table}>
                        <colgroup>
                            <col style={{ width: '30%' }} />
                            <col style={{ width: '20%' }} />
                            <col style={{ width: '20%' }} />
                            <col style={{ width: '30%' }} />
                        </colgroup>

                        <thead>
                        <tr>
                            <th>المؤسسة</th>
                            <th>تاريخ التقديم</th>
                            <th>الحالة</th>
                            <th>الإجراءات</th>
                        </tr>
                        </thead>

                        <tbody>

                        {loading ? (
                            <tr className={styles.empty_state}>
                                <td colSpan={4}>
                                    جاري التحميل...
                                </td>
                            </tr>
                        ) : requests.length === 0 ? (
                            <tr className={styles.empty_state}>
                                <td colSpan={4}>
                                    لا توجد طلبات حالياً
                                </td>
                            </tr>
                        ) : requests.map((request) => (
                            <tr key={request.id}>

                                <td>
                                    {request.name}
                                </td>

                                <td>
                                    {new Date(request.created_at).toLocaleDateString('ar-SY')}
                                </td>

                                <td>
                                    <span className={styles.status_badge}>
                                        {mapInstitutionStatus('not_active')}
                                    </span>
                                </td>

                                <td>
                                    <div className={styles.actions}>

                                        <button
                                            className={styles.view_btn}
                                            onClick={() =>
                                                navigate(`/admin/institution-requests/${request.id}`)
                                            }
                                        >
                                            <MdVisibility size={20}/>
                                        </button>

                                        <button
                                            className={styles.approve_btn}
                                            onClick={() => handleApprove(request.id)}
                                            disabled={actionLoading === request.id}
                                        >
                                            <MdCheckCircle size={20}/>
                                        </button>

                                        <button
                                            className={styles.reject_btn}
                                            onClick={() => handleReject(request.id)}
                                            disabled={actionLoading === request.id}
                                        >
                                            <MdCancel size={20}/>
                                        </button>

                                    </div>
                                </td>

                            </tr>
                        ))}

                        </tbody>

                    </table>
                </div>

            </div>

        </div>
    );
}