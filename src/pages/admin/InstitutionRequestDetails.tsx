import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import styles from '@/styles/admin/institutionRequestDetails.module.css';

import {
    MdBusiness,
    MdDescription,
    MdCalendarMonth,
    MdCheckCircle,
    MdCancel,
    MdBadge,
} from 'react-icons/md';

import { getRequestDetails, approveRequest, rejectRequest } from '@/services/institutionRequests.service';
import { mapInstitutionStatus } from '@/utils/statusMapping';
import { ConfirmationModal } from '@/components/ui/modal/ConfirmationModal';

type RequestData = {
    id: string;
    name: string;
    government_code?: string;
    description?: string;
    status: string;
    logo_svg?: string;
    paragraph_photos?: { photos: string[] };
    created_at: string;
};

export default function InstitutionRequestDetails() {

    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [request, setRequest] = useState<RequestData | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [confirmAction, setConfirmAction] = useState<'approve' | 'reject' | null>(null);

    useEffect(() => {
        let ignore = false;

        async function fetchDetails() {
            try {
                setLoading(true);
                const res = await getRequestDetails(id!);
                if (ignore) return;
                setRequest(res.data);
            } catch {
                if (!ignore) {
                    toast.error('فشل تحميل تفاصيل الطلب');
                    navigate('/admin/institution-requests');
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

    async function handleApprove() {
        if (!request) return;
        setActionLoading(true);
        try {
            await approveRequest(request.id);
            toast.success('تم قبول طلب المؤسسة بنجاح');
            navigate('/admin/institution-requests', { replace: true });
        } catch (err: any) {
            toast.error(err?.response?.data?.error || 'فشل قبول الطلب');
        } finally {
            setActionLoading(false);
            setConfirmAction(null);
        }
    }

    async function handleReject(reason?: string) {

        if (!request) return;

        if (!reason || !reason.trim()) {
            toast.error('يرجى إدخال سبب الرفض');
            return;
        }

        setActionLoading(true);

        try {

            await rejectRequest(
                request.id,
                reason.trim()
            );

            toast.error(
                'تم رفض طلب المؤسسة'
            );

            navigate(
                '/admin/institution-requests',
                {
                    replace: true
                }
            );

        }
        catch (err: any) {

            toast.error(
                err?.response?.data?.error
                ||
                'فشل رفض الطلب'
            );

        }
        finally {

            setActionLoading(false);

            setConfirmAction(null);

        }

    }

    if (loading) {
        return (
            <div className={styles.loading_container}>
                جاري التحميل...
            </div>
        );
    }

    if (!request) return null;

    return (
        <>
            <div className={styles.page_container}>

                {/* Header */}
                <div className={styles.page_header}>
                    <div>
                        <h1>
                            تفاصيل طلب المؤسسة
                        </h1>

                        <p>
                            مراجعة طلب الانضمام إلى منصة المعاملات الحكومية
                        </p>
                    </div>

                    <span className={styles.status_badge}>
                        {mapInstitutionStatus(request.status)}
                    </span>
                </div>

                <div className={styles.content_grid}>

                    {/* Details */}
                    <div className={styles.details_card}>

                        <div className={styles.card_header}>
                            <h2>
                                معلومات المؤسسة
                            </h2>
                        </div>

                        <div className={styles.info_grid}>

                            <div className={styles.info_item}>
                                <MdBusiness size={18}/>
                                <div>
                                    <p>اسم المؤسسة</p>
                                    <h4>{request.name}</h4>
                                </div>
                            </div>

                            {request.government_code && (
                                <div className={styles.info_item}>
                                    <MdBadge size={18}/>
                                    <div>
                                        <p>الرمز الحكومي</p>
                                        <h4>{request.government_code}</h4>
                                    </div>
                                </div>
                            )}

                            {request.description && (
                                <div className={styles.info_item}>
                                    <MdDescription size={18}/>
                                    <div>
                                        <p>الوصف</p>
                                        <h4>{request.description}</h4>
                                    </div>
                                </div>
                            )}

                            <div className={styles.info_item}>
                                <MdCalendarMonth size={18}/>
                                <div>
                                    <p>تاريخ تقديم الطلب</p>
                                    <h4>{new Date(request.created_at).toLocaleDateString('ar-SY')}</h4>
                                </div>
                            </div>

                        </div>

                        {request.logo_svg && (

                            <div className={styles.logo_section}>
                                <h3>شعار المؤسسة</h3>

                                <div className={styles.photo_grid}>
                                    <img
                                        className={styles.logo}
                                        src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/${request.logo_svg}`}
                                        alt="Institution Logo"
                                    />
                                </div>
                            </div>

                        )}

                        {/* Photos */}
                        {request.paragraph_photos?.photos && request.paragraph_photos.photos.length > 0 && (
                            <div className={styles.notes_section}>
                                <h3>الصور المرفقة</h3>
                                <div className={styles.photo_grid}>
                                    {request.paragraph_photos.photos.map((photo, idx) => (
                                        <img
                                            key={idx}
                                            src={`${import.meta.env.VITE_API_URL.replace('/api', '')}/${photo}`}
                                            alt={`صورة ${idx + 1}`}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>

                    {/* Actions */}
                    <div className={styles.actions_card}>

                        <h3>
                            إجراءات الطلب
                        </h3>

                        <button
                            className={styles.approve_btn}
                            onClick={() => setConfirmAction('approve')}
                            disabled={actionLoading}
                        >
                            <MdCheckCircle size={16}/>
                            قبول الطلب
                        </button>

                        <button
                            className={styles.reject_btn}
                            onClick={() => setConfirmAction('reject')}
                            disabled={actionLoading}
                        >
                            <MdCancel size={16}/>
                            رفض الطلب
                        </button>

                        {/* Timeline */}
                        <div className={styles.timeline}>

                            <h4>
                                سجل الطلب
                            </h4>

                            <div className={styles.timeline_item}>
                                <span></span>
                                <p>
                                    تم إنشاء الطلب بتاريخ {new Date(request.created_at).toLocaleDateString('ar-SY')}
                                </p>
                            </div>

                            <div className={styles.timeline_item}>
                                <span></span>
                                <p>
                                    الطلب بانتظار مراجعة الإدارة
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* مودال تأكيد القبول */}
            <ConfirmationModal
                isOpen={confirmAction === 'approve'}
                title="قبول طلب المؤسسة"
                description={`هل أنت متأكد من قبول طلب "${request.name}"؟ سيتم إنشاء المؤسسة وإرسال بيانات الدخول للمسؤولين.`}
                confirmText="قبول الطلب"
                cancelText="إلغاء"
                onClose={() => setConfirmAction(null)}
                onConfirm={handleApprove}
                loading={actionLoading}
            />

            {/* مودال تأكيد الرفض */}
            <ConfirmationModal
                isOpen={confirmAction === 'reject'}
                title="رفض طلب المؤسسة"
                description={`هل أنت متأكد من رفض طلب "${request.name}" ؟`}
                confirmText="رفض الطلب"
                cancelText="إلغاء"
                onClose={() => setConfirmAction(null)}
                onConfirm={handleReject}
                loading={actionLoading}
                variant="danger"
                showReasonInput={true}
            />
        </>
    );
}