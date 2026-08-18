import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import styles from '@/styles/admin/institutionDetails.module.css';

import {
    MdBusiness,
    MdGroups,
    MdCalendarMonth,
    MdDelete,
    MdDescription,
    MdEmail,
    MdLock,
    MdBadge,
} from 'react-icons/md';

import { getInstitutionDetails, deleteInstitution, changeManagerPassword } from '@/services/institutions.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';
import { ConfirmationModal } from '@/components/ui/modal/ConfirmationModal';
import { PasswordModal } from '@/components/ui/modal/PasswordModal';

type InstitutionData = {
    id: string;
    name: string;
    status: string;
    description?: string;
    government_code?: string;
    logo_svg?: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
    sections_count: number;
    employees_count: number;
    manager_id?: string;
    manager_email?: string;
    co_manager_id?: string;
    co_manager_email?: string;
};

export default function InstitutionDetails() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [institution, setInstitution] = useState<InstitutionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState<'manager' | 'co_manager' | null>(null);
    const [passwordLoading, setPasswordLoading] = useState(false);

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
                    toast.error('فشل تحميل تفاصيل المؤسسة');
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
            toast.success('تم حذف المؤسسة بنجاح');
            navigate('/admin/institutions');
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'فشل حذف المؤسسة');
            setShowDeleteModal(false);
        }
    }

    async function handleChangePassword(password: string, passwordConfirmation: string) {
        if (!institution || !showPasswordModal) return;

        const userId = showPasswordModal === 'manager'
            ? institution.manager_id
            : institution.co_manager_id;

        if (!userId) {
            toast.error('معرف المستخدم غير متوفر');
            return;
        }

        try {
            setPasswordLoading(true);
            await changeManagerPassword(userId, password, passwordConfirmation);
            
            const userType = showPasswordModal === 'manager' ? 'المدير' : 'المدير المساعد';
            toast.success(`تم تغيير كلمة مرور ${userType} بنجاح`);
            
            setShowPasswordModal(null);
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'فشل تغيير كلمة المرور');
        } finally {
            setPasswordLoading(false);
        }
    }

    if (loading) {
        return (
            <div className={styles.loading_container}>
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

    <div className={styles.institution_header} style={{ flexDirection: 'column', textAlign: 'center' }}>

        <div className={styles.icon_box}   style={{ marginTop: '16px' }}>
            <img
                src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/${institution.logo_svg}`}
                alt={institution.name}

                    onError={(e) => {
            (e.target as HTMLImageElement).src = `${import.meta.env.VITE_API_URL.replace('/api', '')}/api/services/syria-logo.svg`;
        }}

                  style={{
            width: '90px',
            height: '90px',
            objectFit: 'contain',
        }}
                className={styles.logo}
            />
        </div>

        <div>
            <h2>{institution.name}</h2>

            <span className={styles.status_badge}>
                {mapInstitutionStatus(institution.status)}
            </span>
        </div>

    </div>

    <div className={styles.info_grid}>
        
                            {institution.government_code && (
                                <div className={styles.info_item}>
                                    <MdBadge size={18}/>
                                    <div>
                                        <p>الرمز الحكومي</p>
                                        <h4>{institution.government_code}</h4>
                                    </div>
                                </div>
                            )}

                            {institution.description && (
                                <div className={styles.info_item}>
                                        <MdDescription size={18}/>
                                    <div>
                                        <p>الوصف</p>
                                        <h4>{institution.description}</h4>
                                    </div>
                                </div>
                            )}

                            <div className={styles.info_item}>
                                <MdGroups size={18}/>
                                <div>
                                    <p>عدد الموظفين</p>
                                    <h4>{institution.employees_count}</h4>
                                </div>
                            </div>

                            <div className={styles.info_item}>
                                <MdBusiness size={18}/>
                                <div>
                                    <p>عدد الأقسام</p>
                                    <h4>{institution.sections_count}</h4>
                                </div>
                            </div>

                            <div className={styles.info_item}>
                                <MdCalendarMonth size={18}/>
                                <div>
                                    <p>تاريخ الإنشاء</p>
                                    <h4>{new Date(institution.created_at).toLocaleDateString('ar-SY')}</h4>
                                </div>
                            </div>

                            {institution.manager_email && (
                                <div className={styles.info_item}>
                                    <MdEmail size={18}/>
                                    <div>
                                        <p>حساب المدير</p>
                                        <h4>{institution.manager_email}</h4>
                                    </div>
                                </div>
                            )}

                            {institution.co_manager_email && (
                                <div className={styles.info_item}>
                                    <MdEmail size={18}/>
                                    <div>
                                        <p>حساب المدير المساعد</p>
                                        <h4>{institution.co_manager_email}</h4>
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

                        {institution.manager_id && (
                            <button
                                className={styles.change_password_btn}
                                onClick={() => setShowPasswordModal('manager')}
                            >
                                <MdLock size={16}/>
                                تغيير كلمة سر المدير
                            </button>
                        )}

                        {institution.co_manager_id && (
                            <button
                                className={styles.change_password_btn}
                                onClick={() => setShowPasswordModal('co_manager')}
                            >
                                <MdLock size={16}/>
                                تغيير كلمة سر المدير المساعد
                            </button>
                        )}

                        <button
                            className={styles.delete_btn}
                            onClick={() => setShowDeleteModal(true)}
                        >
                            <MdDelete size={16}/>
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

            <PasswordModal
                isOpen={showPasswordModal !== null}
                title={showPasswordModal === 'manager' ? 'تغيير كلمة سر المدير' : 'تغيير كلمة سر المدير المساعد'}
                onClose={() => setShowPasswordModal(null)}
                onConfirm={handleChangePassword}
                loading={passwordLoading}
            />
        </>
    );
}