import styles from '@/styles/admin/institutions.module.css';

import {
    MdVisibility,
    MdDelete,
    MdBusiness,
} from 'react-icons/md';

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { ConfirmationModal } from '@/components/ui/modal/ConfirmationModal';

import { listInstitutions, deleteInstitution } from '@/services/institutions.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';

type InstitutionItem = {
    id: string;
    name: string;
    status: string;
    sections_count: number;
};

export default function Institutions() {

    const navigate = useNavigate();

    const [institutions, setInstitutions] = useState<InstitutionItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteTarget, setDeleteTarget] = useState<InstitutionItem | null>(null);

    useEffect(() => {
        let ignore = false;

        async function fetchInstitutions() {
            try {
                setLoading(true);
                const res = await listInstitutions();
                if (ignore) return;
                setInstitutions(res.data.items || []);
            } catch {
                if (!ignore) {
                    console.error('Failed to fetch institutions');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        fetchInstitutions();

        return () => {
            ignore = true;
        };
    }, []);

    async function handleDelete() {
        if (!deleteTarget) return;
        try {
            await deleteInstitution(deleteTarget.id);
            setInstitutions(prev => prev.filter(i => i.id !== deleteTarget.id));
            setDeleteTarget(null);
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل حذف المؤسسة');
            setDeleteTarget(null);
        }
    }

    const handleViewInstitution = (id: string) => {
        navigate(`/admin/institutions/${id}`);
    };

    return (
        <>
            <div className={styles.page_container}>

                <div className={styles.page_header}>
                    <div>
                        <h1>
                            إدارة المؤسسات
                        </h1>

                        <p>
                            متابعة وإدارة المؤسسات الحكومية المسجلة
                        </p>
                    </div>

                    <div className={styles.header_icon}>
                        <MdBusiness size={34}/>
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
                                <col style={{ width: '15%' }} />
                                <col style={{ width: '20%' }} />
                                <col style={{ width: '30%' }} />
                            </colgroup>

                            <thead>
                            <tr>
                                <th>المؤسسة</th>
                                <th>عدد الأقسام</th>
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
                            ) : institutions.length === 0 ? (
                                <tr className={styles.empty_state}>
                                    <td colSpan={4}>
                                        لا توجد مؤسسات مسجلة
                                    </td>
                                </tr>
                            ) : institutions.map((institution) => (
                                <tr key={institution.id}>

                                    <td>
                                        {institution.name}
                                    </td>

                                    <td>
                                        {institution.sections_count}
                                    </td>

                                    <td>
                                        <span
                                            className={
                                                institution.status === 'active'
                                                    ? styles.active_badge
                                                    : styles.pending_badge
                                            }
                                        >
                                            {mapInstitutionStatus(institution.status)}
                                        </span>
                                    </td>

                                    <td>
                                        <div className={styles.actions}>

                                            <button
                                                className={styles.view_btn}
                                                onClick={() =>
                                                    handleViewInstitution(institution.id)
                                                }
                                            >
                                                <MdVisibility size={20}/>
                                            </button>

                                            <button
                                                className={styles.delete_btn}
                                                onClick={() =>
                                                    setDeleteTarget(institution)
                                                }
                                            >
                                                <MdDelete size={20}/>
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

            {/* Delete Confirmation Modal */}
            <ConfirmationModal
                isOpen={!!deleteTarget}
                title="حذف المؤسسة"
                description={`هل أنت متأكد من حذف "${deleteTarget?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
                confirmText="حذف المؤسسة"
                cancelText="إلغاء"
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
            />
        </>
    );
}