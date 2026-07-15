import { useState, useEffect } from 'react';
import styles from '@/styles/admin/institutionRequests.module.css';
import { MdVisibility } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

import { listRequests } from '@/services/institutionRequests.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

export default function InstitutionRequests() {

    const navigate = useNavigate();

    const [requests, setRequests] = useState<
        { id: string; name: string; created_at: string }[]
    >([]);

    const [loading, setLoading] = useState(true);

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
                    <MdVisibility size={28}/>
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
                            <col style={{ width: '35%' }} />
                            <col style={{ width: '25%' }} />
                            <col style={{ width: '25%' }} />
                            <col style={{ width: '15%' }} />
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
                                            title="عرض التفاصيل"
                                        >
                                            <MdVisibility size={16}/>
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
