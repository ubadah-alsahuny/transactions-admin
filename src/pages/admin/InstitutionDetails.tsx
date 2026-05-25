import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from '@/styles/admin/institutionDetails.module.css';

import {
    MdBusiness,
    MdGroups,
    MdCalendarMonth,
    MdDelete,
    MdDescription,
     MdEmail,
} from 'react-icons/md';

import { getInstitutionDetails, deleteInstitution } from '@/services/institutions.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';
import { ConfirmationModal } from '@/components/ui/modal/ConfirmationModal';

type InstitutionData = {
    id: string;
    name: string;
    status: string;
    description?: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
    sections_count: number;
    employees_count: number;
    manager_email?: string;
    co_manager_email?: string;
};

export default function InstitutionDetails() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [institution, setInstitution] = useState<InstitutionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    useEffect(() => {
        let ignore = false;

        async function fetchDetails() {
            try {
                setLoading(true);
                const res = await getInstitutionDetails(id!);
                if (ignore) return;
                setInstitution(res.data);
            } catch {
                if (!ignore) {
                    alert('فشل تحميل تفاصيل المؤسسة');
                    navigate('/admin/institutions');
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        if (id) fetchDetails();

        return () => {
            ignore = true;
        };
    }, [id]);

    async function handleDelete() {
        if (!institution) return;
        try {
            await deleteInstitution(institution.id);
            alert('تم حذف المؤسسة بنجاح');
            navigate('admin/institutions');
        } catch (err: any) {
            alert(err?.response?.data?.error || 'فشل حذف المؤسسة');
            setShowDeleteModal(false);
        }
    }

    if (loading) {
        return (
            <div className={styles.page_container} style={{ textAlign: 'center', padding: '3rem' }}>
                جاري التحميل...
            </div>
        );
    }

    if (!institution) return null;

    return (
        <>
            <div className={styles.page_container}>

                <div className={styles.page_header}>
                    <div>
                        <h1>
                            تفاصيل المؤسسة
                        </h1>

                        <p>
                            عرض كامل لمعلومات المؤسسة الحكومية
                        </p>
                    </div>
                </div>

                <div className={styles.content_grid}>

                    {/* Main Info */}
                    <div className={styles.info_card}>

                        <div className={styles.institution_header}>
                            <div className={styles.icon_box}>
                                <MdBusiness size={34}/>
                            </div>

                            <div>
                                <h2>
                                    {institution.name}
                                </h2>

                                <span className={styles.status_badge}>
                                    {mapInstitutionStatus(institution.status)}
                                </span>
                            </div>
                        </div>

                        <div className={styles.info_grid}>

                            {institution.description && (
                                <div className={styles.info_item}>
                                    <MdDescription size={22}/>
                                    <div>
                                        <p>الوصف</p>
                                        <h4>{institution.description}</h4>
                                    </div>
                                </div>
                            )}

                            <div className={styles.info_item}>
                                <MdGroups size={22}/>
                                <div>
                                    <p>عدد الموظفين</p>
                                    <h4>{institution.employees_count}</h4>
                                </div>
                            </div>

                            <div className={styles.info_item}>
                                <MdBusiness size={22}/>
                                <div>
                                    <p>عدد الأقسام</p>
                                    <h4>{institution.sections_count}</h4>
                                </div>
                            </div>

                            <div className={styles.info_item}>
                                <MdCalendarMonth size={22}/>
                                <div>
                                    <p>تاريخ الإنشاء</p>
                                    <h4>{new Date(institution.created_at).toLocaleDateString('ar-SY')}</h4>
                                </div>
                            </div>

                            {institution.manager_email && (
    <div className={styles.info_item}>
        <MdEmail size={22}/>
        <div>
            <p>حساب المدير</p>
            <h4>
                {institution.manager_email}
            </h4>
        </div>
    </div>
)}

{institution.co_manager_email && (
    <div className={styles.info_item}>
        <MdEmail size={22}/>
        <div>
            <p>حساب المدير المساعد</p>
            <h4>
                {institution.co_manager_email}
            </h4>
        </div>
    </div>
)}

                        </div>

                    </div>

                    {/* Actions */}
                    <div className={styles.actions_card}>
                        <h3>
                            إجراءات الإدارة
                        </h3>

                        <button
                            className={styles.delete_btn}
                            onClick={() => setShowDeleteModal(true)}
                        >
                            <MdDelete size={20}/>
                            حذف المؤسسة
                        </button>
                    </div>

                </div>

            </div>

            <ConfirmationModal
                isOpen={showDeleteModal}
                title="حذف المؤسسة"
                description={`هل أنت متأكد من حذف "${institution.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
                confirmText="حذف المؤسسة"
                cancelText="إلغاء"
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
            />
        </>
    );
}