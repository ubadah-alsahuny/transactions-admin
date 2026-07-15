import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '@/styles/admin/dashboard.module.css';

import {
    MdBusiness,
    MdPendingActions,
    MdCheckCircle,
    MdGroups,
} from 'react-icons/md';

import { listInstitutions } from '@/services/institutions.service';
import { listRequests } from '@/services/institutionRequests.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

export default function Dashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState([
        { title: 'إجمالي المؤسسات', value: 0, icon: <MdBusiness size={26}/> },
        { title: 'طلبات التسجيل', value: 0, icon: <MdPendingActions size={26}/> },
        { title: 'المؤسسات الفعالة', value: 0, icon: <MdCheckCircle size={26}/> },
        { title: 'المستخدمون الإداريون', value: 0, icon: <MdGroups size={26}/> },
    ]);

    const [recentRequests, setRecentRequests] = useState<
        { id: string; name: string; created_at: string }[]
    >([]);

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let ignore = false;

        async function fetchData() {
            try {
                const [institutionsRes, requestsRes] = await Promise.all([
                    listInstitutions('active,suspended'),
                    listRequests(1, 5),
                ]);

                if (ignore) return;

                const totalInstitutions = institutionsRes.data.pagination.total;
                const pendingCount = requestsRes.data.pagination.total;

                setStats([
                    { title: 'إجمالي المؤسسات', value: totalInstitutions, icon: <MdBusiness size={26}/> },
                    { title: 'طلبات التسجيل', value: pendingCount, icon: <MdPendingActions size={26}/> },
                    { title: 'المؤسسات الفعالة', value: '—', icon: <MdCheckCircle size={26}/> },
                    { title: 'المستخدمون الإداريون', value: '—', icon: <MdGroups size={26}/> },
                ]);

                setRecentRequests(requestsRes.data.items || []);
            } catch {
                if (!ignore) {
                    console.error('Failed to fetch dashboard data');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }
        fetchData();

        return () => {
            ignore = true;
        };
    }, []);

    return (
        <div className={styles.dashboard_page}>

            <div className={styles.page_header}>
                <h1>
                    لوحة التحكم الرئيسية
                </h1>

                <p>
                    متابعة حالة المؤسسات والطلبات الحكومية
                </p>
            </div>

            <section className={styles.stats_grid}>

                {stats.map((stat, index) => (
                    <div
                        key={index}
                        className={styles.stat_card}
                    >
                        <div className={styles.stat_icon}>
                            {stat.icon}
                        </div>

                        <div>
                            <h3>
                                {loading ? '...' : stat.value}
                            </h3>

                            <p>
                                {stat.title}
                            </p>
                        </div>
                    </div>
                ))}

            </section>

            <section className={styles.content_grid}>

                <div className={styles.table_card}>
                    <div className={styles.card_header}>
                        <h2>
                            أحدث طلبات المؤسسات
                        </h2>
                    </div>

                    <table className={styles.table}>
                        <thead>
                        <tr>
                            <th>
                                المؤسسة
                            </th>

                            <th>
                                الحالة
                            </th>
                        </tr>
                        </thead>

                        <tbody>
                        {recentRequests.length === 0 && !loading && (
                            <tr>
                                <td colSpan={2} style={{ textAlign: 'center', padding: '1rem' }}>
                                    لا توجد طلبات حالياً
                                </td>
                            </tr>
                        )}
                        {recentRequests.map(request => (
                            <tr key={request.id}>
                                <td>
                                    {request.name}
                                </td>

                                <td>
                                    <span className={styles.badge}>
                                        {mapInstitutionStatus('not_active')}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className={styles.quick_actions}>
                    <h2>
                        إجراءات سريعة
                    </h2>

                    <button onClick={() => navigate('/admin/institutions')}>
                        عرض المؤسسات
                    </button>

                    <button onClick={() => navigate('/admin/institution-requests')}>
                        مراجعة الطلبات
                    </button>

                    <button onClick={() => navigate('/admin/account')}>
                        إدارة الحسابات
                    </button>
                </div>

            </section>

        </div>
    );
}
